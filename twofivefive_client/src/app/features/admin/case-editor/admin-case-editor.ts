import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import {
  type AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  type ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { type ServiceCategoryId } from '@content/services';
import { CATEGORY_LABELS, type CaseStudy } from '@features/portfolio/models/case-study';
import { of } from 'rxjs';
import { AdminCasesApi, type CaseStudyDraft } from '../data-access/admin-cases-api';
import { injectAuthErrorHandler } from '../data-access/handle-auth-error';

type TextField =
  'title' | 'slug' | 'client' | 'domain' | 'summary' | 'challenge' | 'solution' | 'result';

interface TextFieldConfig {
  readonly name: TextField;
  readonly label: string;
  readonly hint?: string;
  readonly rows?: number;
  readonly maxLength: number;
}

const MAX_STACK_ITEMS = 12;
const MAX_STACK_ITEM_LENGTH = 40;
const MAX_COVER_BYTES = 5 * 1024 * 1024;
const COVER_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function splitStack(value: string): string[] {
  return [
    ...new Set(
      value
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ];
}

function stackValidator(control: AbstractControl<string>): ValidationErrors | null {
  const items = splitStack(control.value);
  const tooLong = items.some((item) => item.length > MAX_STACK_ITEM_LENGTH);
  return items.length > MAX_STACK_ITEMS || tooLong ? { stack: true } : null;
}

function errorMessage(errors: ValidationErrors): string {
  if (errors['required']) {
    return 'Este campo es obligatorio.';
  }
  if (errors['maxlength']) {
    return `Usa ${errors['maxlength'].requiredLength} caracteres o menos.`;
  }
  if (errors['pattern']) {
    return 'Usa solo minúsculas, números y guiones, por ejemplo mi-proyecto.';
  }
  if (errors['min'] || errors['max']) {
    return 'Escribe un año entre 2000 y 2100.';
  }
  if (errors['stack']) {
    return `Hasta ${MAX_STACK_ITEMS} tecnologías de ${MAX_STACK_ITEM_LENGTH} caracteres o menos.`;
  }
  return 'Revisa este campo.';
}

@Component({
  selector: 'app-admin-case-editor',
  imports: [ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-case-editor.html',
  host: { class: 'block' },
})
export class AdminCaseEditor {
  private readonly api = inject(AdminCasesApi);
  private readonly router = inject(Router);
  private readonly handleAuthError = injectAuthErrorHandler();

  readonly slug = input<string>();

  protected readonly isNew = computed(() => !this.slug());
  protected readonly categories = Object.entries(CATEGORY_LABELS) as [ServiceCategoryId, string][];
  protected readonly fields: readonly TextFieldConfig[] = [
    { name: 'title', label: 'Título', maxLength: 120 },
    {
      name: 'slug',
      label: 'Slug (opcional)',
      hint: 'Parte final de la URL. Si lo dejas vacío se genera a partir del título.',
      maxLength: 80,
    },
    { name: 'client', label: 'Cliente', maxLength: 120 },
    { name: 'domain', label: 'Dominio (opcional)', hint: 'Por ejemplo kasea.es.', maxLength: 120 },
    {
      name: 'summary',
      label: 'Resumen',
      hint: 'Una o dos frases para la tarjeta.',
      rows: 2,
      maxLength: 300,
    },
    { name: 'challenge', label: 'El reto', rows: 4, maxLength: 2000 },
    { name: 'solution', label: 'La solución', rows: 4, maxLength: 2000 },
    { name: 'result', label: 'El resultado', rows: 3, maxLength: 2000 },
  ];

  protected readonly study = rxResource({
    params: () => this.slug(),
    stream: ({ params }) => (params ? this.api.get(params) : of(null)),
  });

  protected readonly saving = signal(false);
  protected readonly notice = signal<string | null>(
    (this.router.currentNavigation()?.extras.state?.['notice'] as string | undefined) ?? null,
  );
  protected readonly error = signal<string | null>(null);
  protected readonly cover = signal<string | null>(null);
  protected readonly coverBusy = signal(false);
  protected readonly coverError = signal<string | null>(null);

  protected readonly form = inject(NonNullableFormBuilder).group({
    title: ['', [Validators.required, Validators.maxLength(120)]],
    slug: ['', [Validators.maxLength(80), Validators.pattern(SLUG_PATTERN)]],
    client: ['', [Validators.required, Validators.maxLength(120)]],
    year: [
      new Date().getFullYear(),
      [Validators.required, Validators.min(2000), Validators.max(2100)],
    ],
    category: ['desarrollo' as ServiceCategoryId, [Validators.required]],
    domain: ['', [Validators.maxLength(120)]],
    summary: ['', [Validators.required, Validators.maxLength(300)]],
    challenge: ['', [Validators.required, Validators.maxLength(2000)]],
    solution: ['', [Validators.required, Validators.maxLength(2000)]],
    result: ['', [Validators.required, Validators.maxLength(2000)]],
    stack: ['', [stackValidator]],
    featured: [false],
  });

  constructor() {
    effect(() => {
      const study = this.study.value();
      if (study) {
        untracked(() => this.load(study));
      }
    });
  }

  protected fieldError(name: TextField | 'year' | 'stack'): string | null {
    const control = this.form.controls[name];
    return control.touched && control.errors ? errorMessage(control.errors) : null;
  }

  protected save(): void {
    if (this.saving()) {
      return;
    }
    this.notice.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Revisa los campos marcados antes de guardar.');
      return;
    }
    this.error.set(null);
    this.saving.set(true);
    const current = this.slug();
    const request = current
      ? this.api.update(current, this.toDraft())
      : this.api.create(this.toDraft());

    request.subscribe({
      next: (saved) => {
        this.saving.set(false);
        if (saved.slug !== current) {
          const notice = current
            ? 'Cambios guardados.'
            : 'Caso creado. Ya puedes subir su portada.';
          void this.router.navigate(['/admin/casos', saved.slug], {
            replaceUrl: true,
            state: { notice },
          });
          return;
        }
        this.load(saved);
        this.notice.set('Cambios guardados.');
      },
      error: (error: unknown) => {
        this.saving.set(false);
        if (!this.handleAuthError(error)) {
          this.error.set(this.saveErrorMessage(error));
        }
      },
    });
  }

  protected uploadCover(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    const slug = this.slug();
    if (!file || !slug) {
      return;
    }
    if (!COVER_TYPES.includes(file.type) || file.size > MAX_COVER_BYTES) {
      this.coverError.set('Usa una imagen PNG, JPG o WebP de 5 MB o menos.');
      return;
    }
    this.coverError.set(null);
    this.coverBusy.set(true);
    this.api.uploadCover(slug, file).subscribe({
      next: (saved) => {
        this.coverBusy.set(false);
        this.cover.set(saved.cover);
      },
      error: (error: unknown) => {
        this.coverBusy.set(false);
        if (!this.handleAuthError(error)) {
          this.coverError.set('No pudimos subir la imagen. Revisa el formato y el tamaño.');
        }
      },
    });
  }

  protected removeCover(): void {
    const slug = this.slug();
    if (!slug || this.coverBusy()) {
      return;
    }
    this.coverBusy.set(true);
    this.api.removeCover(slug).subscribe({
      next: () => {
        this.coverBusy.set(false);
        this.cover.set(null);
      },
      error: (error: unknown) => {
        this.coverBusy.set(false);
        if (!this.handleAuthError(error)) {
          this.coverError.set('No pudimos quitar la portada. Vuelve a intentarlo.');
        }
      },
    });
  }

  private load(study: CaseStudy): void {
    this.cover.set(study.cover);
    this.form.reset({
      title: study.title,
      slug: study.slug,
      client: study.client,
      year: study.year,
      category: study.category,
      domain: study.domain ?? '',
      summary: study.summary,
      challenge: study.challenge,
      solution: study.solution,
      result: study.result,
      stack: study.stack.join(', '),
      featured: study.featured,
    });
  }

  private toDraft(): CaseStudyDraft {
    const value = this.form.getRawValue();
    return {
      slug: value.slug.trim() || null,
      title: value.title.trim(),
      client: value.client.trim(),
      year: value.year,
      category: value.category,
      domain: value.domain.trim() || null,
      summary: value.summary.trim(),
      challenge: value.challenge.trim(),
      solution: value.solution.trim(),
      result: value.result.trim(),
      stack: splitStack(value.stack),
      featured: value.featured,
    };
  }

  private saveErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === HttpStatusCode.Conflict) {
        return 'Ya existe un caso con ese slug. Elige otro.';
      }
      if (error.status === HttpStatusCode.BadRequest) {
        return 'El servidor rechazó algunos campos. Revísalos y vuelve a intentarlo.';
      }
    }
    return 'No pudimos guardar el caso. Vuelve a intentarlo en unos minutos.';
  }
}
