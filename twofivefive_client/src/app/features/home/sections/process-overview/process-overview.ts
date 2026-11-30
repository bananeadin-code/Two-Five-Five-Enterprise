import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PROCESS_STEPS } from '@content/process';
import { RevealOnce } from '@shared/ui/reveal-once.directive';

@Component({
  selector: 'app-process-overview',
  imports: [RouterLink, RevealOnce],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section aria-labelledby="como-trabajamos-home" class="on-dark bg-ink-900 text-white">
      <div class="shell py-24 lg:py-32">
        <div class="flex flex-wrap items-end justify-between gap-8">
          <div>
            <h2 id="como-trabajamos-home" class="text-4xl font-bold tracking-[-0.03em] sm:text-5xl">
              Cómo trabajamos
            </h2>
            <p class="mt-4 max-w-xl text-ink-300">
              Cuatro etapas claras, con avances que puedes revisar en cada una.
            </p>
          </div>
          <a
            routerLink="/proceso"
            class="btn border border-white/25 text-white hover:border-white/50 hover:bg-white/10"
          >
            Conoce el proceso
          </a>
        </div>

        <div appRevealOnce class="group relative mt-16">
          <span
            aria-hidden="true"
            class="absolute top-0 left-0 hidden h-px w-full origin-left scale-x-0 bg-sky-400/50 transition-transform duration-[1400ms] ease-[cubic-bezier(0.19,1,0.22,1)] group-[.is-revealed]:scale-x-100 motion-reduce:scale-x-100 lg:block"
          ></span>
          <ol class="grid gap-12 md:grid-cols-2 lg:grid-cols-4 lg:gap-10">
            @for (step of steps; track step.number) {
              <li class="relative border-t border-white/10 pt-8 lg:border-0">
                <span
                  aria-hidden="true"
                  class="absolute -top-[0.3125rem] left-0 size-2.5 rotate-45 bg-sky-400"
                ></span>
                <p class="font-mono text-sm text-sky-300">{{ step.number }}</p>
                <h3 class="mt-2 text-2xl font-semibold tracking-tight">{{ step.title }}</h3>
                <p class="mt-3 text-sm leading-relaxed text-ink-300">{{ step.summary }}</p>
              </li>
            }
          </ol>
        </div>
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
