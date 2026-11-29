import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SERVICE_CATEGORIES } from '@content/services';

@Component({
  selector: 'app-services-overview',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section aria-labelledby="lo-que-hacemos" class="shell py-20 lg:py-28">
      <div class="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h2 id="lo-que-hacemos" class="text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
            Lo que hacemos
          </h2>
          <p class="mt-3 max-w-xl text-ink-600">
            Del código a la nube: construimos tu software y lo mantenemos funcionando en producción.
          </p>
        </div>
        <a routerLink="/servicios" class="btn btn-secondary">Ver servicios</a>
      </div>

      <div class="mt-12 grid gap-6 lg:grid-cols-2">
        @for (category of categories; track category.id) {
          <article class="rounded-2xl border border-line bg-surface p-7 shadow-soft sm:p-9">
            <h3 class="text-2xl font-semibold tracking-tight">{{ category.label }}</h3>
            <p class="mt-3 max-w-lg leading-relaxed text-ink-600">{{ category.summary }}</p>
            <ul class="mt-8 divide-y divide-line border-t border-line">
              @for (service of category.services; track service.id) {
                <li class="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4">
                  <span class="font-medium">{{ service.title }}</span>
                  <span class="flex flex-wrap gap-1.5">
                    @for (tech of service.stack.slice(0, 3); track tech) {
                      <span
                        class="rounded-md border border-line bg-canvas px-2 py-0.5 font-mono text-[0.6875rem] text-ink-600"
                      >
                        {{ tech }}
                      </span>
                    }
                  </span>
                </li>
              }
            </ul>
          </article>
        }
      </div>
    </section>
  `,
  host: { class: 'block' },
})
export class ServicesOverview {
  protected readonly categories = SERVICE_CATEGORIES;
}
