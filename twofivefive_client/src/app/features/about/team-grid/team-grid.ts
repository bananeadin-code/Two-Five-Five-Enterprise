import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TEAM } from '@content/about';

@Component({
  selector: 'app-team-grid',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul class="border-t-2 border-ink-900">
      @for (member of team; track $index) {
        <li class="grid gap-3 border-b border-line py-7 md:grid-cols-12 md:items-baseline md:gap-8">
          <h3 class="text-2xl font-semibold tracking-tight text-ink-900 sm:text-3xl md:col-span-5">
            {{ member.name }}
          </h3>
          <p class="font-medium text-brand-700 md:col-span-3">{{ member.role }}</p>
          <ul class="flex flex-wrap gap-1.5 md:col-span-4 md:justify-end" aria-label="Áreas">
            @for (area of member.focus; track area) {
              <li
                class="rounded-md border border-line bg-surface px-2 py-0.5 font-mono text-[0.6875rem] text-ink-600"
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
