import { TestBed } from '@angular/core/testing';
import {
  type ActivatedRouteSnapshot,
  provideRouter,
  type RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { firstValueFrom, isObservable, type Observable, of } from 'rxjs';
import { adminGuard } from './admin.guard';
import { AdminSession } from './data-access/admin-session';

async function run(authenticated: boolean): Promise<boolean | UrlTree> {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: AdminSession, useValue: { refresh: () => of(authenticated) } },
    ],
  });
  const result = TestBed.runInInjectionContext(() =>
    adminGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
  );
  if (!isObservable(result)) {
    throw new Error('Expected an observable');
  }
  return firstValueFrom(result as Observable<boolean | UrlTree>);
}

describe('adminGuard', () => {
  it('lets an authenticated admin through', async () => {
    expect(await run(true)).toBe(true);
  });

  it('sends everyone else to the login page', async () => {
    const result = await run(false);

    expect(result).toBeInstanceOf(UrlTree);
    expect(result.toString()).toBe('/admin/login');
  });
});
