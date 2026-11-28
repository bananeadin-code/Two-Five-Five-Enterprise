import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { type Service } from '@content/services';
import { CheckList } from '@shared/ui/check-list/check-list';

@Component({
  selector: 'app-service-card',
  imports: [RouterLink, CheckList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article
      class="flex h-full flex-col rounded-xl border border-line bg-surface p-6 shadow-soft lg:p-7"
    >
      <ul class="flex flex-wrap gap-1.5" aria-label="Tecnologías">
        @for (tech of service().stack; track tech) {
          <li
            class="rounded-md border border-line bg-canvas px-2 py-0.5 font-mono text-[0.6875rem] text-ink-600"
          >
            {{ tech }}
          </li>
        }
      </ul>

      <h3 class="mt-6 text-lg font-semibold tracking-tight">{{ service().title }}</h3>
      <p class="mt-2 text-sm leading-relaxed text-ink-600">{{ service().summary }}</p>

      <app-check-list class="mt-6" [items]="service().includes" />

      <div class="mt-auto pt-8">
        <a routerLink="/contacto" class="btn btn-secondary w-full">
          Cotizar <span class="sr-only">{{ service().title }}</span>
        </a>
      </div>
    </article>
  `,
  host: { class: 'block h-full' },
})
export class ServiceCard {
  readonly service = input.required<Service>();
}
