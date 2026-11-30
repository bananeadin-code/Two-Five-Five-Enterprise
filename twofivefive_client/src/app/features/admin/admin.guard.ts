import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AdminSession } from './data-access/admin-session';

export const adminGuard: CanActivateFn = () => {
  const router = inject(Router);
  return inject(AdminSession)
    .refresh()
    .pipe(map((authenticated) => authenticated || router.createUrlTree(['/admin/login'])));
};
