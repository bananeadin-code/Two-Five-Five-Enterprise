import { TestBed } from '@angular/core/testing';
import { PRIVACY_META, PRIVACY_SECTIONS } from '@content/privacy';
import { PrivacyPage } from './privacy-page';

async function setup() {
  await TestBed.configureTestingModule({ imports: [PrivacyPage] }).compileComponents();
  const fixture = TestBed.createComponent(PrivacyPage);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('PrivacyPage', () => {
  it('renders the title and the last update date', async () => {
    const element = await setup();
    expect(element.querySelector('h1')?.textContent?.trim()).toBe(PRIVACY_META.title);
    expect(element.querySelector('time')?.textContent?.trim()).toBe(PRIVACY_META.updatedAt);
  });

  it('renders every section as a numbered, labelled heading', async () => {
    const element = await setup();
    const headings = Array.from(element.querySelectorAll('article h2'));

    expect(headings).toHaveLength(PRIVACY_SECTIONS.length);
    headings.forEach((heading, index) => {
      expect(heading.textContent).toContain(`${index + 1}.`);
      expect(heading.textContent).toContain(PRIVACY_SECTIONS[index]?.title);
    });
  });

  it('covers the minimum contents required by the law', async () => {
    const element = await setup();
    const text = element.textContent ?? '';

    expect(text).toContain('Identidad y domicilio del responsable');
    expect(text).toContain('Datos personales que tratamos');
    expect(text).toContain('Finalidades del tratamiento');
    expect(text).toContain('limitar el uso');
    expect(text).toContain('ARCO');
    expect(text).toContain('Cambios a este aviso');
  });
});
