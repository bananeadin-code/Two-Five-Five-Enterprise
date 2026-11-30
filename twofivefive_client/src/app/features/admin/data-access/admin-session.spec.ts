import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { AdminSession } from './admin-session';

function setup() {
  TestBed.configureTestingModule({
    providers: [provideHttpClient(), provideHttpClientTesting()],
  });
  return { session: TestBed.inject(AdminSession), http: TestBed.inject(HttpTestingController) };
}

describe('AdminSession', () => {
  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('reads the current session from the API', async () => {
    const { session, http } = setup();
    const result = firstValueFrom(session.refresh());

    http.expectOne('/api/auth/session').flush({ authenticated: true, username: 'admin' });

    expect(await result).toBe(true);
    expect(session.isAuthenticated()).toBe(true);
    expect(session.username()).toBe('admin');
  });

  it('treats a failing session check as signed out', async () => {
    const { session, http } = setup();
    const result = firstValueFrom(session.refresh());

    http.expectOne('/api/auth/session').error(new ProgressEvent('error'));

    expect(await result).toBe(false);
    expect(session.isAuthenticated()).toBe(false);
  });

  it('sends the credentials form-encoded', async () => {
    const { session, http } = setup();
    const result = firstValueFrom(session.login('admin', 'a&b=c+d'), { defaultValue: undefined });

    const request = http.expectOne('/api/auth/login');
    expect(request.request.method).toBe('POST');
    expect(request.request.body.toString()).toBe('username=admin&password=a%26b%3Dc%2Bd');
    request.flush({ authenticated: true, username: 'admin' });

    await result;
    expect(session.username()).toBe('admin');
  });

  it('signs out locally even when the logout request fails', async () => {
    const { session, http } = setup();
    session.login('admin', 'x').subscribe();
    http.expectOne('/api/auth/login').flush({ authenticated: true, username: 'admin' });

    const result = firstValueFrom(session.logout(), { defaultValue: undefined });
    http.expectOne('/api/auth/logout').flush(null, { status: 500, statusText: 'Error' });

    await result;
    expect(session.isAuthenticated()).toBe(false);
  });
});
