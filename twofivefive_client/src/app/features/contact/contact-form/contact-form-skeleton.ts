import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Skeleton } from '@shared/ui/skeleton/skeleton';

@Component({
  selector: 'app-contact-form-skeleton',
  imports: [Skeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="rounded-2xl border border-line bg-surface p-6 sm:p-10">
      <app-skeleton class="h-4 w-36" />
      <div class="mt-3 flex flex-wrap gap-2">
        @for (chip of chips; track chip) {
          <app-skeleton class="h-11 rounded-lg" [class]="chip" />
        }
      </div>
      <app-skeleton class="mt-8 h-4 w-44" />
      <div class="mt-3 flex flex-wrap gap-2">
        <app-skeleton class="h-11 w-40 rounded-lg" />
        <app-skeleton class="h-11 w-44 rounded-lg" />
        <app-skeleton class="h-11 w-32 rounded-lg" />
      </div>
      <div class="mt-8 grid gap-6 sm:grid-cols-2">
        <app-skeleton class="h-[4.5rem] w-full" />
        <app-skeleton class="h-[4.5rem] w-full" />
      </div>
      <app-skeleton class="mt-6 h-[4.5rem] w-full" />
      <app-skeleton class="mt-6 h-36 w-full" />
      <app-skeleton class="mt-8 h-12 w-full rounded-lg" />
    </div>
  `,
  host: { class: 'block', role: 'status', 'aria-label': 'Cargando formulario' },
})
export class ContactFormSkeleton {
  protected readonly chips = ['w-44', 'w-36', 'w-32', 'w-48', 'w-40', 'w-20'];
}
