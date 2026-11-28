import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PAGES } from '@content/pages';
import { CtaBand } from '@shared/ui/cta-band/cta-band';
import { PageHeader } from '@shared/ui/page-header/page-header';
import { ProcessTimeline } from './process-timeline/process-timeline';
import { ProcessTimelineSkeleton } from './process-timeline/process-timeline-skeleton';

@Component({
  selector: 'app-process-page',
  imports: [PageHeader, CtaBand, ProcessTimeline, ProcessTimelineSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header [title]="page.title" [intro]="page.intro" />

    <div class="shell pb-24 lg:pb-32">
      @defer (on idle) {
        <app-process-timeline class="motion-safe:animate-fade-in" />
      } @placeholder (minimum 300ms) {
        <app-process-timeline-skeleton />
      }
    </div>

    <app-cta-band
      heading="¿Empezamos con la primera llamada?"
      text="Cuéntanos qué necesitas y te respondemos con una propuesta inicial."
      actionLabel="Cuéntanos tu proyecto"
      actionPath="/contacto"
    />
  `,
})
export class ProcessPage {
  protected readonly page = PAGES.proceso;
}
