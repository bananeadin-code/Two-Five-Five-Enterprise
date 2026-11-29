import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PROCESS_STEPS } from '@content/process';

@Component({
  selector: 'app-process-overview',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section aria-labelledby="como-trabajamos-home" class="border-y border-line bg-surface">
      <div class="shell py-20 lg:py-28">
        <div class="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2
              id="como-trabajamos-home"
              class="text-3xl font-semibold tracking-[-0.02em] sm:text-4xl"
            >
              Cómo trabajamos
            </h2>
            <p class="mt-3 max-w-xl text-ink-600">
              Cuatro etapas claras, con avances que puedes revisar en cada una.
            </p>
          </div>
          <a routerLink="/proceso" class="btn btn-secondary">Conoce el proceso</a>
        </div>

        <ol class="mt-14 grid gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          @for (step of steps; track step.number; let last = $last) {
            <li class="relative pt-8">
              <span
                aria-hidden="true"
                class="absolute top-0 left-0 h-px bg-brand-200"
                [class.right-0]="!last"
                [class.w-4]="last"
              ></span>
              <span
                aria-hidden="true"
                class="absolute -top-[0.3125rem] left-0 size-2.5 rotate-45 bg-brand-600"
              ></span>
              <p class="font-mono text-sm text-brand-700">{{ step.number }}</p>
              <h3 class="mt-2 text-xl font-semibold tracking-tight">{{ step.title }}</h3>
              <p class="mt-3 text-sm leading-relaxed text-ink-600">{{ step.summary }}</p>
            </li>
          }
        </ol>
      </div>
    </section>
  `,
  host: { class: 'block' },
})
export class ProcessOverview {
  protected readonly steps = PROCESS_STEPS.map((step, index) => ({
    ...step,
    number: String(index + 1).padStart(2, '0'),
  }));
}
