import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
} from '@angular/core';

@Component({
  selector: 'app-typewriter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="sr-only">{{ text() }}</span>
    <span aria-hidden="true" class="grid">
      <span class="invisible col-start-1 row-start-1">{{ text() }}</span>
      <span class="col-start-1 row-start-1">
        {{ typed()
        }}<span
          class="ml-[0.04em] inline-block h-[0.85em] w-[0.06em] translate-y-[0.08em] bg-brand-600 transition-opacity duration-500 motion-safe:animate-caret"
          [class.opacity-0]="done()"
        ></span>
      </span>
    </span>
  `,
  host: { class: 'block' },
})
export class Typewriter {
  readonly text = input.required<string>();
  readonly speed = input(38);
  readonly delay = input(0);

  private readonly count = signal(0);

  protected readonly typed = computed(() => this.text().slice(0, this.count()));
  protected readonly done = computed(() => this.count() >= this.text().length);

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    let interval: ReturnType<typeof setInterval> | undefined;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    let observer: IntersectionObserver | undefined;

    const finish = () => this.count.set(this.text().length);
    const type = () => {
      interval = setInterval(() => {
        this.count.update((value) => value + 1);
        if (this.done()) {
          clearInterval(interval);
        }
      }, this.speed());
    };
    const start = () => {
      timeout = setTimeout(type, this.delay());
    };

    afterNextRender(() => {
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
      if (reduced || typeof IntersectionObserver === 'undefined') {
        finish();
        return;
      }
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            observer?.disconnect();
            start();
          }
        },
        { threshold: 0.4 },
      );
      observer.observe(element);
    });

    destroyRef.onDestroy(() => {
      observer?.disconnect();
      clearTimeout(timeout);
      clearInterval(interval);
    });
  }
}
