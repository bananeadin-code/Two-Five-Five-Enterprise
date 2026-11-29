import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SERVICE_OPTIONS } from '@content/contact';
import { type Observable, of, throwError } from 'rxjs';
import { ContactGateway, type ContactRequest } from '../data-access/contact-gateway';
import { ContactForm } from './contact-form';

class FakeContactGateway extends ContactGateway {
  readonly sent: ContactRequest[] = [];
  fail = false;

  send(request: ContactRequest): Observable<void> {
    this.sent.push(request);
    return this.fail ? throwError(() => new Error('network')) : of(undefined);
  }
}

async function setup() {
  const gateway = new FakeContactGateway();
  await TestBed.configureTestingModule({
    imports: [ContactForm],
    providers: [provideRouter([]), { provide: ContactGateway, useValue: gateway }],
  }).compileComponents();

  const fixture = TestBed.createComponent(ContactForm);
  await fixture.whenStable();
  const element = fixture.nativeElement as HTMLElement;

  const type = (id: string, value: string) => {
    const field = element.querySelector<HTMLInputElement | HTMLTextAreaElement>(`#${id}`);
    if (!field) {
      throw new Error(`Missing field #${id}`);
    }
    field.value = value;
    field.dispatchEvent(new Event('input'));
  };

  const submit = async () => {
    element.querySelector<HTMLButtonElement>('button[type="submit"]')?.click();
    await fixture.whenStable();
  };

  const fillValid = () => {
    type('contacto-name', 'Ana López');
    type('contacto-email', 'ana@empresa.com');
    type('contacto-message', 'Necesitamos un sistema de inventario para nuestras tiendas.');
  };

  return { fixture, element, gateway, type, submit, fillValid };
}

describe('ContactForm', () => {
  it('shows an error summary and marks the invalid fields when submitted empty', async () => {
    const { element, gateway, submit } = await setup();

    await submit();

    expect(element.querySelector('[role="alert"]')?.textContent).toContain('Revisa estos campos');
    expect(element.querySelector('#contacto-name')?.getAttribute('aria-invalid')).toBe('true');
    expect(element.querySelector('#contacto-email')?.getAttribute('aria-describedby')).toBe(
      'contacto-email-error',
    );
    expect(gateway.sent).toHaveLength(0);
  });

  it('sends a trimmed request and confirms it', async () => {
    const { element, gateway, type, submit, fillValid } = await setup();
    fillValid();
    type('contacto-company', '  ');
    element.querySelector<HTMLInputElement>('input[type="checkbox"]')?.click();

    await submit();

    expect(gateway.sent).toHaveLength(1);
    expect(gateway.sent[0]).toMatchObject({
      name: 'Ana López',
      email: 'ana@empresa.com',
      company: null,
      budget: null,
      budgetLabel: null,
      services: [SERVICE_OPTIONS[0]?.id],
      serviceLabels: [SERVICE_OPTIONS[0]?.label],
    });
    expect(element.querySelector('h2')?.textContent?.trim()).toBe('Mensaje enviado');
  });

  it('silently drops submissions that fill the honeypot', async () => {
    const { element, gateway, type, submit, fillValid } = await setup();
    fillValid();
    type('contacto-website', 'https://spam.example');

    await submit();

    expect(gateway.sent).toHaveLength(0);
    expect(element.querySelector('h2')?.textContent?.trim()).toBe('Mensaje enviado');
  });

  it('keeps the data and explains the fallback when sending fails', async () => {
    const { element, gateway, submit, fillValid } = await setup();
    gateway.fail = true;
    fillValid();

    await submit();

    expect(element.querySelector('[role="alert"]')?.textContent).toContain(
      'No pudimos enviar tu mensaje',
    );
    expect(element.querySelector<HTMLInputElement>('#contacto-name')?.value).toBe('Ana López');
  });
});
