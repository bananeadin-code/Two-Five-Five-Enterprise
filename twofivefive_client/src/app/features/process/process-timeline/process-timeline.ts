import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PROCESS_STEPS } from '@content/process';
import { CheckList } from '@shared/ui/check-list/check-list';

@Component({
  selector: 'app-process-timeline',
  imports: [CheckList],
  templateUrl: './process-timeline.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class ProcessTimeline {
  protected readonly steps = PROCESS_STEPS.map((step, index) => ({
    ...step,
    number: String(index + 1).padStart(2, '0'),
  }));
}
