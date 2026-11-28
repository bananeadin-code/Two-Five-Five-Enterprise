import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Skeleton } from '@shared/ui/skeleton/skeleton';

@Component({
  selector: 'app-process-timeline-skeleton',
  imports: [Skeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (step of steps; track step) {
      <div class="relative pb-16 pl-7 sm:pl-10 lg:pb-20">
        <span class="absolute top-3 bottom-0 left-0 w-px bg-brand-100"></span>
        <div class="grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div class="lg:col-span-5">
            <app-skeleton class="h-4 w-8" />
            <app-skeleton class="mt-3 h-8 w-48" />
            <app-skeleton class="mt-4 h-4 w-full max-w-md" />
            <app-skeleton class="mt-2 h-4 w-3/4 max-w-sm" />
          </div>
          <app-skeleton class="h-40 w-full rounded-xl lg:col-span-6 lg:col-start-7" />
        </div>
      </div>
    }
  `,
  host: { class: 'block', role: 'status', 'aria-label': 'Cargando proceso' },
})
export class ProcessTimelineSkeleton {
  protected readonly steps = [1, 2];
}
