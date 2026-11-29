import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CtaBand } from '@shared/ui/cta-band/cta-band';
import { Faq } from './sections/faq/faq';
import { FeaturedProjects } from './sections/featured-projects/featured-projects';
import { FeaturedProjectsSkeleton } from './sections/featured-projects/featured-projects-skeleton';
import { Hero } from './sections/hero/hero';
import { ProcessOverview } from './sections/process-overview/process-overview';
import { ServicesOverview } from './sections/services-overview/services-overview';

@Component({
  selector: 'app-home',
  imports: [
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

    @defer (on viewport; prefetch on idle) {
      <app-featured-projects class="motion-safe:animate-fade-in" />
    } @placeholder (minimum 300ms) {
      <div class="shell py-20 lg:py-28">
        <app-featured-projects-skeleton class="mt-24" />
      </div>
    }

    <app-services-overview />
    <app-process-overview />
    <app-faq />

    <app-cta-band
      heading="¿Tienes un proyecto en mente?"
      text="Cuéntanos qué necesitas y te respondemos con una propuesta inicial."
      actionLabel="Cuéntanos tu proyecto"
      actionPath="/contacto"
    />
  `,
})
export class Home {}
