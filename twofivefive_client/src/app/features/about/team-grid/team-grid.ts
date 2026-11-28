import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TEAM } from '@content/about';

@Component({
  selector: 'app-team-grid',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul class="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      @for (member of team; track $index) {
        <li class="rounded-xl border border-line bg-surface p-6 shadow-soft lg:p-7">
          <h3 class="text-lg font-semibold tracking-tight">{{ member.name }}</h3>
          <p class="mt-1 text-sm font-medium text-brand-700">{{ member.role }}</p>
          <ul class="mt-5 flex flex-wrap gap-1.5" aria-label="Áreas">
            @for (area of member.focus; track area) {
              <li
                class="rounded-md border border-line bg-canvas px-2 py-0.5 font-mono text-[0.6875rem] text-ink-600"
              >
                {{ area }}
              </li>
            }
          </ul>
        </li>
      }
    </ul>
  `,
  host: { class: 'block' },
})
export class TeamGrid {
  protected readonly team = TEAM;
}
