import {
  afterNextRender,
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';

interface CaretBox {
  readonly x: number;
  readonly y: number;
  readonly height: number;
}

@Component({
  selector: 'app-typewriter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="sr-only">{{ text() }}</span>
    <!--
      Un solo flujo de texto: lo escrito visible y el resto invisible. Así el navegador reparte
      las líneas con el texto completo desde el inicio y nada se mueve mientras se escribe.
      El cursor queda fuera del flujo: se coloca en posición absoluta sobre la última letra.
    -->
    <span #flow aria-hidden="true" class="relative block"
      >{{ typed() }}<span class="invisible">{{ pending() }}</span
      ><span
        class="pointer-events-none absolute top-0 left-0 w-[0.06em] bg-brand-600 transition-opacity duration-500 motion-safe:animate-caret"
        [class.opacity-0]="done() || !caret()"
        [style.transform]="caretTransform()"
        [style.height.px]="caret()?.height ?? 0"
      ></span
    ></span>
  `,
  host: { class: 'block' },
})
export class Typewriter {
  readonly text = input.required<string>();
  readonly speed = input(38);
  readonly delay = input(0);

  private readonly flow = viewChild.required<ElementRef<HTMLElement>>('flow');
  private readonly count = signal(0);
  private readonly layoutVersion = signal(0);

  protected readonly typed = computed(() => this.text().slice(0, this.count()));
  protected readonly pending = computed(() => this.text().slice(this.count()));
  protected readonly done = computed(() => this.count() >= this.text().length);
  protected readonly caret = signal<CaretBox | null>(null);
  protected readonly caretTransform = computed(() => {
    const box = this.caret();
    return box ? `translate(${box.x}px, ${box.y}px)` : null;
  });

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    let interval: ReturnType<typeof setInterval> | undefined;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    let observer: IntersectionObserver | undefined;
    let resizeObserver: ResizeObserver | undefined;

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

    // Mide la última letra escrita (o la primera pendiente) y coloca el cursor a su derecha.
    afterRenderEffect({
      read: () => {
        this.layoutVersion();
        this.caret.set(measureCaret(this.flow().nativeElement, this.count()));
      },
    });

    afterNextRender(() => {
      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(() => this.layoutVersion.update((value) => value + 1));
        resizeObserver.observe(this.flow().nativeElement);
      }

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
      resizeObserver?.disconnect();
      clearTimeout(timeout);
      clearInterval(interval);
    });
  }
}

function measureCaret(flow: HTMLElement, count: number): CaretBox | null {
  const typedNode = Array.from(flow.childNodes).find(
    (node): node is Text => node.nodeType === Node.TEXT_NODE && (node.textContent?.length ?? 0) > 0,
  );
  const pendingNode = flow.querySelector('.invisible')?.firstChild;
  const range = document.createRange();
  if (typeof range.getClientRects !== 'function') {
    return null;
  }

  let atStart = false;
  if (count > 0 && typedNode) {
    const length = typedNode.textContent?.length ?? 0;
    range.setStart(typedNode, length - 1);
    range.setEnd(typedNode, length);
  } else if (pendingNode && (pendingNode.textContent?.length ?? 0) > 0) {
    range.setStart(pendingNode, 0);
    range.setEnd(pendingNode, 1);
    atStart = true;
  } else {
    return null;
  }

  const rects = range.getClientRects();
  const rect = rects[rects.length - 1];
  if (!rect) {
    return null;
  }
  const base = flow.getBoundingClientRect();
  const height = rect.height * 0.78;
  return {
    x: (atStart ? rect.left : rect.right) - base.left + rect.height * 0.03,
    y: rect.top - base.top + (rect.height - height) / 2,
    height,
  };
}
