import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PRIVACY_CONTROLLER, PRIVACY_META, PRIVACY_SECTIONS } from '@content/privacy';
import { PageHeader } from '@shared/ui/page-header/page-header';

@Component({
  selector: 'app-privacy-page',
  imports: [PageHeader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header [title]="meta.title" [intro]="meta.intro">
      <p class="mt-6 text-sm text-ink-500">
        Última actualización: <time>{{ meta.updatedAt }}</time>
      </p>
    </app-page-header>

    <article class="shell pb-24 lg:pb-32">
      <div class="max-w-3xl space-y-12">
        @for (section of sections; track section.title; let i = $index) {
          <section [attr.aria-labelledby]="'privacidad-' + (i + 1)">
            <h2
              [id]="'privacidad-' + (i + 1)"
              class="flex gap-3 text-xl font-semibold tracking-tight"
            >
              <span class="font-mono text-base text-brand-700">{{ i + 1 }}.</span>
              {{ section.title }}
            </h2>
            <div class="mt-4 space-y-4 leading-relaxed text-ink-600">
              @for (paragraph of section.paragraphs; track $index) {
                <p>{{ paragraph }}</p>
              }
              @if (section.items; as items) {
                <ul class="list-disc space-y-2 pl-5 marker:text-brand-600">
                  @for (item of items; track item) {
                    <li>{{ item }}</li>
                  }
                </ul>
              }
            </div>
          </section>
        }

        <p class="border-t border-line pt-8 text-ink-600">
          ¿Dudas sobre este aviso? Escríbenos a
          <a
            [href]="'mailto:' + controller.email"
            class="font-medium text-brand-700 underline underline-offset-2"
          >
            {{ controller.email }}</a>.
        </p>
      </div>
    </article>
  `,
})
export class PrivacyPage {
  protected readonly meta = PRIVACY_META;
  protected readonly sections = PRIVACY_SECTIONS;
  protected readonly controller = PRIVACY_CONTROLLER;
}
