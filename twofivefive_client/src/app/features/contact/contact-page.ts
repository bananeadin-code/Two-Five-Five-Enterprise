import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CONTACT_COPY } from '@content/contact';
import { PAGES } from '@content/pages';
import { SITE } from '@content/site';
import { PageHeader } from '@shared/ui/page-header/page-header';
import { ContactForm } from './contact-form/contact-form';
import { ContactFormSkeleton } from './contact-form/contact-form-skeleton';

@Component({
  selector: 'app-contact-page',
  imports: [PageHeader, ContactForm, ContactFormSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header [title]="page.title" [intro]="page.intro" />

    <div class="shell grid gap-12 pb-24 lg:grid-cols-12 lg:gap-16 lg:pb-32">
      <div class="lg:col-span-8">
        @defer (on idle) {
          <app-contact-form class="motion-safe:animate-fade-in" />
        } @placeholder (minimum 300ms) {
          <app-contact-form-skeleton />
        }
      </div>

      <aside class="lg:col-span-4" aria-labelledby="contacto-directo">
        <h2 id="contacto-directo" class="text-lg font-semibold tracking-tight">
          ¿Prefieres escribirnos directo?
        </h2>
        <dl class="mt-5 divide-y divide-line border-y border-line text-sm">
          <div class="py-4">
            <dt class="text-ink-500">Correo</dt>
            <dd class="mt-1">
              <a
                [href]="'mailto:' + site.email"
                class="font-medium text-brand-700 underline-offset-2 hover:underline"
              >
                {{ site.email }}
              </a>
            </dd>
          </div>
          @if (site.city) {
            <div class="py-4">
              <dt class="text-ink-500">Ubicación</dt>
              <dd class="mt-1 font-medium">{{ site.city }}, México</dd>
            </div>
          }
          <div class="py-4">
            <dt class="text-ink-500">Tiempo de respuesta</dt>
            <dd class="mt-1 font-medium">Menos de {{ copy.responseTime }}</dd>
          </div>
        </dl>
      </aside>
    </div>
  `,
})
export class ContactPage {
  protected readonly page = PAGES.contacto;
  protected readonly site = SITE;
  protected readonly copy = CONTACT_COPY;
}
