import { afterNextRender, DestroyRef, Directive, ElementRef, inject } from '@angular/core';

const REVEALED_CLASS = 'is-revealed';

@Directive({ selector: '[appRevealOnce]' })
export class RevealOnce {
  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined') {
        element.classList.add(REVEALED_CLASS);
        return;
      }
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            element.classList.add(REVEALED_CLASS);
            observer.disconnect();
          }
        },
        { threshold: 0.35 },
      );
      observer.observe(element);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
