import { DOCUMENT } from '@angular/common';
import { DestroyRef, inject, Injectable, signal } from '@angular/core';

export type Theme = 'light' | 'dark';

export interface RevealOrigin {
  readonly x: number;
  readonly y: number;
}

export const THEME_STORAGE_KEY = 'tff-theme';

export const THEME_COLOR: Record<Theme, string> = {
  light: '#f5f8fe',
  dark: '#070e1d',
};

const REVEAL_DURATION_MS = 560;
const REVEAL_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';
const DARK_QUERY = '(prefers-color-scheme: dark)';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark';
}

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly root = this.document.documentElement;
  private readonly view = this.document.defaultView;

  private readonly current = signal<Theme>(this.initialTheme());
  readonly theme = this.current.asReadonly();

  constructor() {
    this.paint(this.current());
    this.followSystem();
  }

  set(theme: Theme, origin?: RevealOrigin): void {
    this.store(theme);
    this.apply(theme, origin);
  }

  toggle(origin?: RevealOrigin): void {
    this.set(this.current() === 'dark' ? 'light' : 'dark', origin);
  }

  private apply(theme: Theme, origin?: RevealOrigin): void {
    if (theme === this.current()) {
      return;
    }
    this.current.set(theme);
    if (!origin || this.prefersReducedMotion() || !this.document.startViewTransition) {
      this.switchInstantly(theme);
      return;
    }
    this.reveal(theme, origin);
  }

  private reveal(theme: Theme, { x, y }: RevealOrigin): void {
    const view = this.view;
    if (!view) {
      this.switchInstantly(theme);
      return;
    }
    const radius = Math.hypot(Math.max(x, view.innerWidth - x), Math.max(y, view.innerHeight - y));
    this.root.classList.add('theme-reveal');
    const transition = this.document.startViewTransition(() => this.switchInstantly(theme));
    transition.ready
      .then(() =>
        this.root.animate(
          {
            clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`],
          },
          {
            duration: REVEAL_DURATION_MS,
            easing: REVEAL_EASING,
            pseudoElement: '::view-transition-new(root)',
          },
        ),
      )
      .catch(() => undefined);
    transition.finished
      .catch(() => undefined)
      .finally(() => this.root.classList.remove('theme-reveal'));
  }

  private switchInstantly(theme: Theme): void {
    this.root.setAttribute('data-theme-switching', '');
    this.paint(theme);
    void this.root.offsetHeight;
    const release = () => this.root.removeAttribute('data-theme-switching');
    if (this.view?.requestAnimationFrame) {
      this.view.requestAnimationFrame(release);
    } else {
      release();
    }
  }

  private paint(theme: Theme): void {
    this.root.setAttribute('data-theme', theme);
    this.document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', THEME_COLOR[theme]);
  }

  private initialTheme(): Theme {
    const stored = this.stored();
    if (stored) {
      return stored;
    }
    const attribute = this.root.getAttribute('data-theme');
    if (isTheme(attribute)) {
      return attribute;
    }
    return this.media(DARK_QUERY)?.matches ? 'dark' : 'light';
  }

  private followSystem(): void {
    const query = this.media(DARK_QUERY);
    if (!query) {
      return;
    }
    const onChange = (event: MediaQueryListEvent) => {
      if (!this.stored()) {
        this.apply(event.matches ? 'dark' : 'light');
      }
    };
    query.addEventListener('change', onChange);
    inject(DestroyRef).onDestroy(() => query.removeEventListener('change', onChange));
  }

  private prefersReducedMotion(): boolean {
    return this.media(REDUCED_MOTION_QUERY)?.matches ?? false;
  }

  private media(query: string): MediaQueryList | null {
    return typeof this.view?.matchMedia === 'function' ? this.view.matchMedia(query) : null;
  }

  private stored(): Theme | null {
    try {
      const value = this.view?.localStorage.getItem(THEME_STORAGE_KEY);
      return isTheme(value) ? value : null;
    } catch {
      return null;
    }
  }

  private store(theme: Theme): void {
    try {
      this.view?.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      return;
    }
  }
}
