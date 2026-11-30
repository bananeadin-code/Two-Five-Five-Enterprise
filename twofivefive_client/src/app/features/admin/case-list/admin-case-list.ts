import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { CATEGORY_LABELS, type CaseStudy } from '@features/portfolio/models/case-study';
import { AdminCasesApi } from '../data-access/admin-cases-api';
import { injectAuthErrorHandler } from '../data-access/handle-auth-error';

@Component({
  selector: 'app-admin-case-list',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-case-list.html',
  host: { class: 'block' },
})
export class AdminCaseList {
  private readonly api = inject(AdminCasesApi);
  private readonly handleAuthError = injectAuthErrorHandler();

  protected readonly labels = CATEGORY_LABELS;
  protected readonly cases = rxResource({ stream: () => this.api.list() });
  protected readonly notice = signal<string | null>(null);
  protected readonly deleting = signal<string | null>(null);

  protected remove(study: CaseStudy): void {
    if (
      this.deleting() ||
      !confirm(`¿Eliminar «${study.title}»? Esta acción no se puede deshacer.`)
    ) {
      return;
    }
    this.deleting.set(study.slug);
    this.api.remove(study.slug).subscribe({
      next: () => {
        this.deleting.set(null);
        this.notice.set(`Se eliminó «${study.title}».`);
        this.cases.reload();
      },
      error: (error: unknown) => {
        this.deleting.set(null);
        if (!this.handleAuthError(error)) {
          this.notice.set('No pudimos eliminar el caso. Vuelve a intentarlo.');
        }
      },
    });
  }
}
