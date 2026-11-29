import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  type ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  type AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BUDGET_OPTIONS, type ChoiceOption, CONTACT_COPY, SERVICE_OPTIONS } from '@content/contact';
import { PRIVACY_SUMMARY } from '@content/privacy';
import { SITE } from '@content/site';
import { ContactGateway, type ContactRequest } from '../data-access/contact-gateway';

type SubmitStatus = 'idle' | 'sending' | 'sent' | 'error';
type TextField = 'name' | 'email' | 'company' | 'message';

function labelFor(options: readonly ChoiceOption[], id: string): string {
  return options.find((option) => option.id === id)?.label ?? id;
}

const FIELD_LABELS: Readonly<Record<TextField, string>> = {
  name: 'Nombre',
  email: 'Correo',
  company: 'Empresa',
  message: 'Mensaje',
};

const ERROR_MESSAGES: Readonly<Record<TextField, Readonly<Record<string, string>>>> = {
  name: {
    required: 'Escribe tu nombre.',
    maxlength: 'Usa 100 caracteres o menos.',
  },
  email: {
    required: 'Escribe tu correo.',
    email: 'Revisa el correo, por ejemplo nombre@empresa.com.',
    maxlength: 'Usa 254 caracteres o menos.',
  },
  company: {
    maxlength: 'Usa 120 caracteres o menos.',
  },
  message: {
    required: 'Cuéntanos sobre tu proyecto.',
    minlength: 'Escribe al menos 20 caracteres para entender lo que necesitas.',
    maxlength: 'Usa 2,000 caracteres o menos.',
  },
};

@Component({
  selector: 'app-contact-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './contact-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class ContactForm {
  private readonly gateway = inject(ContactGateway);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly summary = viewChild<ElementRef<HTMLElement>>('summary');

  protected readonly serviceOptions = SERVICE_OPTIONS;
  protected readonly budgetOptions = BUDGET_OPTIONS;
  protected readonly copy = CONTACT_COPY;
  protected readonly privacy = PRIVACY_SUMMARY;
  protected readonly email = SITE.email;
  protected readonly textFields = Object.keys(FIELD_LABELS) as TextField[];

  protected readonly status = signal<SubmitStatus>('idle');
  protected readonly showSummary = signal(false);
  protected readonly sentTo = signal('');

  protected readonly form = inject(NonNullableFormBuilder).group({
    services: [[] as string[]],
    budget: [''],
    name: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    company: ['', [Validators.maxLength(120)]],
    message: ['', [Validators.required, Validators.minLength(20), Validators.maxLength(2000)]],
    website: [''],
  });

  protected isServiceSelected(id: string): boolean {
    return this.form.controls.services.value.includes(id);
  }

  protected toggleService(id: string, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    const current = this.form.controls.services.value;
    this.form.controls.services.setValue(
      checked ? [...current, id] : current.filter((service) => service !== id),
    );
  }

  protected label(field: TextField): string {
    return FIELD_LABELS[field];
  }

  protected errorFor(field: TextField): string | null {
    const control: AbstractControl = this.form.controls[field];
    if (!control.touched || !control.errors) {
      return null;
    }
    const [key] = Object.keys(control.errors);
    return key ? (ERROR_MESSAGES[field][key] ?? null) : null;
  }

  protected invalidFields(): TextField[] {
    return this.textFields.filter((field) => this.errorFor(field) !== null);
  }

  protected focusField(field: TextField): void {
    document.getElementById(`contacto-${field}`)?.focus();
  }

  protected submit(): void {
    if (this.status() === 'sending') {
      return;
    }
    if (this.form.controls.website.value) {
      this.finish(this.form.controls.email.value);
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.showSummary.set(true);
      afterNextRender(() => this.summary()?.nativeElement.focus(), { injector: this.injector });
      return;
    }

    this.showSummary.set(false);
    this.status.set('sending');
    const request = this.toRequest();

    this.gateway
      .send(request)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.finish(request.email),
        error: () => this.status.set('error'),
      });
  }

  protected startOver(): void {
    this.status.set('idle');
  }

  private finish(email: string): void {
    this.sentTo.set(email);
    this.form.reset();
    this.status.set('sent');
  }

  private toRequest(): ContactRequest {
    const value = this.form.getRawValue();
    const budget = value.budget || null;
    return {
      services: value.services,
      serviceLabels: value.services.map((id) => labelFor(this.serviceOptions, id)),
      budget,
      budgetLabel: budget ? labelFor(this.budgetOptions, budget) : null,
      name: value.name.trim(),
      email: value.email.trim(),
      company: value.company.trim() || null,
      message: value.message.trim(),
    };
  }
}
