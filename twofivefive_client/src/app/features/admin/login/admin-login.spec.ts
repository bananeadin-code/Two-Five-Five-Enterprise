import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { type Observable, of, throwError } from 'rxjs';
import { AdminSession } from '../data-access/admin-session';
import { AdminLogin } from './admin-login';

class FakeSession {
  response: Observable<void> = of(undefined);
  readonly attempts: [string, string][] = [];

  refresh(): Observable<boolean> {
    return of(false);
  }

  login(username: string, password: string): Observable<void> {
    this.attempts.push([username, password]);
    return this.response;
  }
}

async function setup() {
  const session = new FakeSession();
  await TestBed.configureTestingModule({
    imports: [AdminLogin],
    providers: [provideRouter([]), { provide: AdminSession, useValue: session }],
  }).compileComponents();

  const fixture = TestBed.createComponent(AdminLogin);
  await fixture.whenStable();
  const element = fixture.nativeElement as HTMLElement;

  const fill = (id: string, value: string) => {
    const input = element.querySelector<HTMLInputElement>(`#${id}`);
    if (!input) {
      throw new Error(`Missing #${id}`);
    }
    input.value = value;
    input.dispatchEvent(new Event('input'));
  };

  const submit = async () => {
    fill('admin-username', ' admin ');
    fill('admin-password', 'secreto');
    element.querySelector<HTMLButtonElement>('button[type="submit"]')?.click();
    await fixture.whenStable();
  };

  return { session, element, submit };
}

describe('AdminLogin', () => {
  it('logs in with the trimmed username and opens the panel', async () => {
    const { session, submit } = await setup();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);

    await submit();

    expect(session.attempts).toEqual([['admin', 'secreto']]);
    expect(navigate).toHaveBeenCalledWith('/admin');
  });

  it('explains wrong credentials and clears the password', async () => {
    const { session, element, submit } = await setup();
    session.response = throwError(() => new HttpErrorResponse({ status: 401 }));

    await submit();

    expect(element.querySelector('[role="alert"]')?.textContent).toContain('incorrectos');
    expect(element.querySelector<HTMLInputElement>('#admin-password')?.value).toBe('');
  });

  it('explains when too many attempts locked the login', async () => {
    const { session, element, submit } = await setup();
    session.response = throwError(() => new HttpErrorResponse({ status: 429 }));

    await submit();

    expect(element.querySelector('[role="alert"]')?.textContent).toContain('Demasiados intentos');
  });
});
