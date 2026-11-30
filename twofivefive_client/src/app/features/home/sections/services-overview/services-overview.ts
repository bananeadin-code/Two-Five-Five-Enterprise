import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SERVICE_CATEGORIES } from '@content/services';

@Component({
  selector: 'app-services-overview',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section aria-labelledby="lo-que-hacemos" class="shell py-24 lg:py-32">
      <div class="grid gap-14 lg:grid-cols-12 lg:gap-12">
        <div class="lg:col-span-4">
          <h2
            id="lo-que-hacemos"
            class="text-4xl font-bold tracking-[-0.03em] text-ink-900 sm:text-5xl"
          >
            Lo que hacemos
          </h2>
          <p class="mt-4 max-w-sm leading-relaxed text-ink-600">
            Del código a la nube: construimos tu software y lo mantenemos funcionando en producción.
          </p>
          <a routerLink="/servicios" class="btn btn-secondary mt-8">Ver servicios</a>
        </div>

        <div class="grid gap-14 sm:grid-cols-2 lg:col-span-8 lg:gap-10">
          @for (category of categories; track category.id) {
            <article>
              <h3 class="text-sm font-semibold text-brand-700">{{ category.label }}</h3>
              <ul class="mt-4 border-t-2 border-ink-900">
                @for (service of category.services; track service.id) {
                  <li class="border-b border-line py-5">
                    <p class="text-xl font-semibold tracking-tight text-ink-900 sm:text-2xl">
                      {{ service.title }}
                    </p>
                    <p class="mt-1.5 font-mono text-xs text-ink-500">
                      {{ service.stack.join(' / ') }}
                    </p>
                  </li>
                }
              </ul>
            </article>
          }
        </div>
      </div>
    </section>
  `,
  host: { class: 'block' },
})
export class ServicesOverview {
  protected readonly categories = SERVICE_CATEGORIES;
}
