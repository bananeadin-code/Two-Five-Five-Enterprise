import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Skeleton } from '@shared/ui/skeleton/skeleton';

@Component({
  selector: 'app-team-grid-skeleton',
  imports: [Skeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="border-t-2 border-ink-900">
      @for (row of rows; track row) {
        <div class="grid gap-3 border-b border-line py-7 md:grid-cols-12 md:items-center md:gap-8">
          <app-skeleton class="h-8 w-3/4 md:col-span-5" />
          <app-skeleton class="h-5 w-1/2 md:col-span-3" />
          <div class="flex gap-1.5 md:col-span-4 md:justify-end">
            <app-skeleton class="h-5 w-16" />
            <app-skeleton class="h-5 w-14" />
            <app-skeleton class="h-5 w-16" />
          </div>
        </div>
      }
    </div>
  `,
  host: { class: 'block', role: 'status', 'aria-label': 'Cargando equipo' },
})
export class TeamGridSkeleton {
  protected readonly rows = [1, 2, 3];
}
