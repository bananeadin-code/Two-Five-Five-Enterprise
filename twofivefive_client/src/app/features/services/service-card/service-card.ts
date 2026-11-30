import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { type Service } from '@content/services';
import { CheckList } from '@shared/ui/check-list/check-list';

@Component({
  selector: 'app-service-card',
  imports: [RouterLink, CheckList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="grid gap-8 py-10 md:grid-cols-12 md:gap-10 lg:py-12">
      <div class="md:col-span-5">
        <h3 class="text-2xl font-semibold tracking-tight text-ink-900 sm:text-3xl">
          {{ service().title }}
        </h3>
        <p class="mt-3 max-w-md leading-relaxed text-ink-600">{{ service().summary }}</p>
      </div>

      <app-check-list class="md:col-span-4" [items]="service().includes" />

      <div class="flex flex-col items-start gap-5 md:col-span-3 md:items-end">
        <ul class="flex flex-wrap gap-1.5 md:justify-end" aria-label="Tecnologías">
          @for (tech of service().stack; track tech) {
            <li
              class="rounded-md border border-line bg-surface px-2 py-0.5 font-mono text-[0.6875rem] text-ink-600"
            >
              {{ tech }}
            </li>
          }
        </ul>
        <a routerLink="/contacto" class="btn btn-secondary">
          Cotizar <span class="sr-only">{{ service().title }}</span>
        </a>
      </div>
    </article>
  `,
  host: { class: 'block' },
})
export class ServiceCard {
  readonly service = input.required<Service>();
}
