import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-check-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul class="space-y-3 text-sm">
      @for (item of items(); track item) {
        <li class="flex items-start gap-3">
          <span
            aria-hidden="true"
            class="mt-px grid size-4.5 shrink-0 place-items-center rounded-[0.25rem] bg-brand-100 text-brand-700"
          >
            <svg
              viewBox="0 0 16 16"
              class="size-3"
              fill="none"
              stroke="currentColor"
              stroke-width="2.25"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M3.5 8.5l3 3L12.5 5" />
            </svg>
          </span>
          {{ item }}
        </li>
      }
    </ul>
  `,
  host: { class: 'block' },
})
export class CheckList {
  readonly items = input.required<readonly string[]>();
}
