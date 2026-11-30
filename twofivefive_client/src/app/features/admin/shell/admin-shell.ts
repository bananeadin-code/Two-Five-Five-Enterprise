import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AdminSession } from '../data-access/admin-session';
import { hideFromSearchEngines } from '../no-index';

@Component({
  selector: 'app-admin-shell',
  imports: [RouterLink, RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="border-b border-line bg-surface">
      <div class="shell flex flex-wrap items-center justify-between gap-4 py-4">
        <div class="flex items-center gap-3">
          <span aria-hidden="true" class="size-2 rotate-45 bg-brand-600"></span>
          <a routerLink="/admin" class="font-semibold tracking-tight">Panel de casos</a>
        </div>
        <div class="flex items-center gap-3 text-sm">
          @if (session.username(); as username) {
            <span class="font-mono text-xs text-ink-500">{{ username }}</span>
          }
          <a routerLink="/casos" class="btn btn-secondary h-9 px-3">Ver sitio</a>
          <button type="button" class="btn btn-dark h-9 px-3" (click)="logout()">
            Cerrar sesión
          </button>
        </div>
      </div>
    </div>
    <router-outlet />
  `,
  host: { class: 'block min-h-[70vh]' },
})
export class AdminShell {
  protected readonly session = inject(AdminSession);
  private readonly router = inject(Router);

  constructor() {
    hideFromSearchEngines();
  }

  protected logout(): void {
    this.session.logout().subscribe(() => void this.router.navigateByUrl('/admin/login'));
  }
}
