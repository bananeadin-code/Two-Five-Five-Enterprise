import { type Routes } from '@angular/router';
import { adminGuard } from './admin.guard';

export const ADMIN_ROUTES: Routes = [
  {
    path: 'login',
    title: 'Acceso al panel',
    loadComponent: () => import('./login/admin-login').then((m) => m.AdminLogin),
  },
  {
    path: '',
    canActivate: [adminGuard],
    loadComponent: () => import('./shell/admin-shell').then((m) => m.AdminShell),
    children: [
      {
        path: '',
        title: 'Panel · Casos',
        loadComponent: () => import('./case-list/admin-case-list').then((m) => m.AdminCaseList),
      },
      {
        path: 'casos/nuevo',
        title: 'Panel · Nuevo caso',
        loadComponent: () =>
          import('./case-editor/admin-case-editor').then((m) => m.AdminCaseEditor),
      },
      {
        path: 'casos/:slug',
        title: 'Panel · Editar caso',
        loadComponent: () =>
          import('./case-editor/admin-case-editor').then((m) => m.AdminCaseEditor),
      },
    ],
  },
];
