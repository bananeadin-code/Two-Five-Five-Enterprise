import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-cta-band',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="shell pb-24 lg:pb-32" [attr.aria-label]="heading()">
      <div
        class="on-dark flex flex-col gap-8 rounded-2xl bg-ink-900 px-8 py-12 text-white sm:px-12 lg:flex-row lg:items-center lg:justify-between"
      >
        <div>
          <h2 class="text-2xl font-semibold tracking-tight sm:text-3xl">{{ heading() }}</h2>
          <p class="mt-3 max-w-xl text-ink-300">{{ text() }}</p>
        </div>
        <a [routerLink]="actionPath()" class="btn btn-primary h-12 shrink-0 px-6">
          {{ actionLabel() }}
        </a>
      </div>
    </section>
  `,
  host: { class: 'block' },
})
export class CtaBand {
  readonly heading = input.required<string>();
  readonly text = input.required<string>();
  readonly actionLabel = input.required<string>();
  readonly actionPath = input.required<string>();
}
