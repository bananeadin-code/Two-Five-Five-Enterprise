import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export interface PageFact {
  readonly label: string;
  readonly value: string;
}

@Component({
  selector: 'app-page-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="shell grid gap-10 pt-12 pb-14 lg:grid-cols-12 lg:items-end lg:pt-20 lg:pb-20">
      <div class="relative pl-7 sm:pl-10 lg:col-span-8">
        <span
          aria-hidden="true"
          class="absolute top-2 bottom-0 left-0 w-px origin-top bg-linear-to-b from-brand-400 via-brand-200 to-transparent motion-safe:animate-grow-y"
        ></span>
        <span
          aria-hidden="true"
          class="absolute top-[1.05rem] left-0 size-2 -translate-x-1/2 rotate-45 bg-brand-600 lg:top-[1.9rem]"
        ></span>
        <h1
          class="text-5xl leading-[0.98] font-bold tracking-[-0.04em] text-balance text-ink-900 sm:text-6xl lg:text-7xl"
        >
          {{ title() }}
        </h1>
        <p class="mt-6 max-w-2xl text-lg leading-relaxed text-pretty text-ink-600">
          {{ intro() }}
        </p>
        <ng-content />
      </div>

      @if (facts().length > 0) {
        <dl class="divide-y divide-line border-y border-line lg:col-span-3 lg:col-start-10">
          @for (fact of facts(); track fact.label) {
            <div class="flex items-baseline justify-between gap-6 py-4">
              <dt class="text-sm text-ink-500">{{ fact.label }}</dt>
              <dd class="text-right text-sm font-semibold text-ink-900">{{ fact.value }}</dd>
            </div>
          }
        </dl>
      }
    </div>
  `,
  host: { class: 'block' },
})
export class PageHeader {
  readonly title = input.required<string>();
  readonly intro = input.required<string>();
  readonly facts = input<readonly PageFact[]>([]);
}
