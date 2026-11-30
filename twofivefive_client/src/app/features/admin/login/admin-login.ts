import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AdminSession } from '../data-access/admin-session';
import { hideFromSearchEngines } from '../no-index';

type LoginStatus = 'idle' | 'sending' | 'invalid' | 'locked' | 'error';

const MESSAGES: Readonly<Record<Exclude<LoginStatus, 'idle' | 'sending'>, string>> = {
  invalid: 'Usuario o contraseña incorrectos.',
  locked: 'Demasiados intentos fallidos. Espera unos minutos antes de volver a intentarlo.',
  error: 'No pudimos iniciar sesión. Vuelve a intentarlo en unos minutos.',
};

@Component({
  selector: 'app-admin-login',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="shell flex min-h-[70vh] items-center justify-center py-20">
      <form
        novalidate
        [formGroup]="form"
        [attr.aria-busy]="status() === 'sending'"
        class="w-full max-w-md rounded-2xl border border-line bg-surface p-8 shadow-soft sm:p-10"
        (ngSubmit)="submit()"
      >
        <p class="eyebrow text-brand-700">Panel interno</p>
        <h1 class="mt-2 text-3xl font-semibold tracking-tight">Inicia sesión</h1>
        <p class="mt-2 text-sm text-ink-600">Acceso solo para el equipo de Two Five Five.</p>

        <label for="admin-username" class="mt-8 block text-sm font-semibold">Usuario</label>
        <input
          id="admin-username"
          type="text"
          formControlName="username"
          autocomplete="username"
          autocapitalize="none"
          spellcheck="false"
          maxlength="100"
          class="mt-2 h-12 w-full rounded-lg border border-line bg-canvas px-4 text-base transition-colors focus:border-brand-600 focus:bg-surface focus:outline-none"
        />

        <label for="admin-password" class="mt-6 block text-sm font-semibold">Contraseña</label>
        <input
          id="admin-password"
          type="password"
          formControlName="password"
          autocomplete="current-password"
          maxlength="200"
          class="mt-2 h-12 w-full rounded-lg border border-line bg-canvas px-4 text-base transition-colors focus:border-brand-600 focus:bg-surface focus:outline-none"
        />

        @if (message(); as text) {
          <p role="alert" class="mt-6 rounded-lg border border-ink-900 bg-surface p-4 text-sm">
            {{ text }}
          </p>
        }

        <button
          type="submit"
          class="btn btn-primary mt-8 h-12 w-full text-base"
          [disabled]="status() === 'sending'"
        >
          {{ status() === 'sending' ? 'Entrando…' : 'Entrar' }}
        </button>
      </form>
    </section>
  `,
})
export class AdminLogin {
  private readonly session = inject(AdminSession);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly status = signal<LoginStatus>('idle');
  protected readonly form = inject(NonNullableFormBuilder).group({
    username: ['', [Validators.required, Validators.maxLength(100)]],
    password: ['', [Validators.required, Validators.maxLength(200)]],
  });

  constructor() {
    hideFromSearchEngines();
    this.session
      .refresh()
      .pipe(takeUntilDestroyed())
      .subscribe((authenticated) => {
        if (authenticated) {
          void this.router.navigateByUrl('/admin');
        }
      });
  }

  protected message(): string | null {
    const status = this.status();
    return status === 'idle' || status === 'sending' ? null : MESSAGES[status];
  }

  protected submit(): void {
    if (this.status() === 'sending') {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.status.set('invalid');
      return;
    }
    const { username, password } = this.form.getRawValue();
    this.status.set('sending');
    this.session
      .login(username.trim(), password)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => void this.router.navigateByUrl('/admin'),
        error: (error: unknown) => {
          this.form.controls.password.reset();
          this.status.set(statusFor(error));
        },
      });
  }
}

function statusFor(error: unknown): LoginStatus {
  if (!(error instanceof HttpErrorResponse)) {
    return 'error';
  }
  if (error.status === HttpStatusCode.Unauthorized) {
    return 'invalid';
  }
  return error.status === HttpStatusCode.TooManyRequests ? 'locked' : 'error';
}
