import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AdminSession } from './admin-session';

export function injectAuthErrorHandler(): (error: unknown) => boolean {
  const session = inject(AdminSession);
  const router = inject(Router);
  return (error) => {
    if (error instanceof HttpErrorResponse && error.status === HttpStatusCode.Unauthorized) {
      session.expire();
      void router.navigateByUrl('/admin/login');
      return true;
    }
    return false;
  };
}
