import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HERO, HERO_STACK } from '@content/hero';
import { Typewriter } from '@shared/ui/typewriter/typewriter';
import { DeployPreview } from './deploy-preview/deploy-preview';

@Component({
  selector: 'app-hero',
  imports: [RouterLink, DeployPreview, Typewriter],
  templateUrl: './hero.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .hero-stage {
      background:
        radial-gradient(120% 70% at 50% 120%, #7f9cf0 0%, transparent 60%),
        radial-gradient(60% 50% at 12% 90%, #b8a8f0 0%, transparent 70%),
        radial-gradient(55% 45% at 92% 85%, #8cc2ff 0%, transparent 70%),
        radial-gradient(80% 60% at 50% -10%, #eef3ff 0%, transparent 70%),
        linear-gradient(180deg, #dbe5ff 0%, #b4c6f6 55%, #9a9fe8 100%);
    }

    :host-context([data-theme='dark']) .hero-stage {
      background:
        radial-gradient(120% 70% at 50% 120%, #1a3a8f 0%, transparent 60%),
        radial-gradient(60% 50% at 12% 90%, #4b3aa3 0%, transparent 70%),
        radial-gradient(55% 45% at 92% 85%, #2f6fd8 0%, transparent 70%),
        radial-gradient(80% 60% at 50% -10%, #6f8fd8 0%, transparent 70%),
        linear-gradient(180deg, #3e5aa8 0%, #1d2f6e 55%, #0b1230 100%);
    }

    .hero-stage::after {
      content: '';
      position: absolute;
      inset: 0;
      background-image: radial-gradient(rgb(255 255 255 / 0.08) 1px, transparent 1px);
      background-size: 3px 3px;
      mix-blend-mode: overlay;
      pointer-events: none;
    }

    .stack-cell {
      border-color: var(--color-line);
    }

    .stack-cell:not(:nth-child(3n + 1)) {
      border-left-width: 1px;
    }

    .stack-cell:nth-child(n + 4) {
      border-top-width: 1px;
    }

    @media (width >= 40rem) {
      .stack-cell:nth-child(n) {
        border-left-width: 1px;
        border-top-width: 0;
      }

      .stack-cell:first-child {
        border-left-width: 0;
      }
    }
  `,
  host: { class: 'block' },
})
export class Hero {
  protected readonly content = HERO;
  protected readonly stack = HERO_STACK;
}
