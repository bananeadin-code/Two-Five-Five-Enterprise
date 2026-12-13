import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MANIFESTO } from '@content/hero';
import { CtaBand } from '@shared/ui/cta-band/cta-band';
import { Faq } from './sections/faq/faq';
import { FeaturedProjects } from './sections/featured-projects/featured-projects';
import { FeaturedProjectsSkeleton } from './sections/featured-projects/featured-projects-skeleton';
import { Typewriter } from '@shared/ui/typewriter/typewriter';
import { Hero } from './sections/hero/hero';
import { ProcessOverview } from './sections/process-overview/process-overview';
import { ServicesOverview } from './sections/services-overview/services-overview';

@Component({
  selector: 'app-home',
  imports: [
    Typewriter,
    Hero,
    FeaturedProjects,
    FeaturedProjectsSkeleton,
    ServicesOverview,
    ProcessOverview,
    Faq,
    CtaBand,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-hero />

    <section aria-label="Nuestra forma de trabajar" class="shell py-20 lg:py-28">
      <p
        class="max-w-5xl font-display text-4xl leading-[1.08] font-medium tracking-[-0.035em] text-balance text-ink-900 sm:text-5xl lg:text-6xl"
      >
        <app-typewriter [text]="manifesto" [speed]="24" />
      </p>
    </section>

    @defer (on viewport; prefetch on idle) {
      <app-featured-projects class="motion-safe:animate-fade-in" />
    } @placeholder (minimum 300ms) {
      <div class="shell py-20 lg:py-28">
        <app-featured-projects-skeleton class="mt-24" />
      </div>
    }

    @defer (on viewport) {
      <app-services-overview class="motion-safe:animate-fade-in" />
    } @placeholder {
      <div class="min-h-[44rem]"></div>
    }

    @defer (on viewport) {
      <app-process-overview class="motion-safe:animate-fade-in" />
    } @placeholder {
      <div class="on-dark min-h-[40rem] bg-ink-900"></div>
    }

    @defer (on viewport) {
      <app-faq class="motion-safe:animate-fade-in" />
    } @placeholder {
      <div class="min-h-[36rem]"></div>
    }

    <app-cta-band
      heading="¿Tienes un proyecto en mente?"
      text="Cuéntanos qué necesitas y te respondemos con una propuesta inicial."
      actionLabel="Cuéntanos tu proyecto"
      actionPath="/contacto"
    />
  `,
})
export class Home {
  protected readonly manifesto = MANIFESTO;
}
