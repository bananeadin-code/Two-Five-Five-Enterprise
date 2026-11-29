import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FAQ_ITEMS } from '@content/faq';

@Component({
  selector: 'app-faq',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section aria-labelledby="preguntas" class="shell grid gap-10 py-20 lg:grid-cols-12 lg:py-28">
      <div class="lg:col-span-4">
        <h2 id="preguntas" class="text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
          Preguntas frecuentes
        </h2>
        <p class="mt-3 max-w-sm text-ink-600">Lo que más nos preguntan antes de empezar.</p>
      </div>

      <div class="divide-y divide-line border-y border-line lg:col-span-7 lg:col-start-6">
        @for (item of items; track item.question) {
          <details class="group">
            <summary
              class="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-medium [&::-webkit-details-marker]:hidden"
            >
              {{ item.question }}
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                class="size-4 shrink-0 text-brand-700 transition-transform duration-200 group-open:rotate-45"
                fill="none"
                stroke="currentColor"
                stroke-width="1.75"
                stroke-linecap="round"
              >
                <path d="M8 2.5v11M2.5 8h11" />
              </svg>
            </summary>
            <p class="max-w-2xl pb-6 leading-relaxed text-ink-600">{{ item.answer }}</p>
          </details>
        }
      </div>
    </section>
  `,
  host: { class: 'block' },
})
export class Faq {
  protected readonly items = FAQ_ITEMS;
}
