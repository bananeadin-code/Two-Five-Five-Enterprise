import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ABOUT_STORY, PRINCIPLES, STACK, TEAM } from '@content/about';
import { PAGES } from '@content/pages';
import { SITE } from '@content/site';
import { CtaBand } from '@shared/ui/cta-band/cta-band';
import { type PageFact, PageHeader } from '@shared/ui/page-header/page-header';
import { TeamGrid } from './team-grid/team-grid';
import { TeamGridSkeleton } from './team-grid/team-grid-skeleton';

@Component({
  selector: 'app-about-page',
  imports: [PageHeader, CtaBand, TeamGrid, TeamGridSkeleton],
  templateUrl: './about-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutPage {
  protected readonly page = PAGES.nosotros;
  protected readonly facts: readonly PageFact[] = [
    { label: 'Equipo', value: `${TEAM.length} personas` },
    { label: 'Base', value: SITE.city ?? 'México' },
    { label: 'Modalidad', value: 'Freelance' },
  ];
  protected readonly story = ABOUT_STORY;
  protected readonly principles = PRINCIPLES;
  protected readonly stack = STACK;
}
