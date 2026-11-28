import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Skeleton } from '@shared/ui/skeleton/skeleton';

@Component({
  selector: 'app-team-grid-skeleton',
  imports: [Skeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      @for (card of cards; track card) {
        <div class="rounded-xl border border-line bg-surface p-6 lg:p-7">
          <app-skeleton class="h-6 w-1/2" />
          <app-skeleton class="mt-2 h-4 w-1/3" />
          <div class="mt-5 flex gap-1.5">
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
  protected readonly cards = [1, 2, 3];
}
