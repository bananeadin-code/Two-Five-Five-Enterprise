import { TestBed } from '@angular/core/testing';
import { THEME_COLOR, THEME_STORAGE_KEY, ThemeService } from './theme';

type MediaMatches = Partial<Record<string, boolean>>;

function mockMedia(matches: MediaMatches): void {
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query: string) =>
      ({
        matches: matches[query] ?? false,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }) as unknown as MediaQueryList,
  );
}

function themeColor(): string | null {
  return document.querySelector('meta[name="theme-color"]')?.getAttribute('content') ?? null;
}

function createService(): ThemeService {
  return TestBed.inject(ThemeService);
}

describe('ThemeService', () => {
  const root = document.documentElement;

  beforeEach(() => {
    if (!window.matchMedia) {
      Object.defineProperty(window, 'matchMedia', {
        value: () => null,
        configurable: true,
        writable: true,
      });
    }
    mockMedia({});
    localStorage.clear();
    root.removeAttribute('data-theme');
    root.classList.remove('theme-reveal');
    const meta = document.createElement('meta');
    meta.name = 'theme-color';
    meta.content = THEME_COLOR.light;
    document.head.append(meta);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    document.head.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.remove());
    Reflect.deleteProperty(document, 'startViewTransition');
  });

  it('starts from the stored preference', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');

    const service = createService();

    expect(service.theme()).toBe('dark');
    expect(root.getAttribute('data-theme')).toBe('dark');
    expect(themeColor()).toBe(THEME_COLOR.dark);
  });

  it('falls back to the system preference when nothing is stored', () => {
    mockMedia({ '(prefers-color-scheme: dark)': true });

    expect(createService().theme()).toBe('dark');
  });

  it('ignores invalid stored values', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'sepia');

    expect(createService().theme()).toBe('light');
  });

  it('survives a storage that throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });

    const service = createService();
    service.set('dark');

    expect(service.theme()).toBe('dark');
    expect(root.getAttribute('data-theme')).toBe('dark');
  });

  it('persists the choice and updates the document', () => {
    const service = createService();

    service.toggle();

    expect(service.theme()).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(root.getAttribute('data-theme')).toBe('dark');
    expect(themeColor()).toBe(THEME_COLOR.dark);
  });

  it('reveals the new theme from the origin with a view transition', () => {
    const startViewTransition = vi.fn((update: () => void) => {
      update();
      return {
        ready: new Promise<void>(() => undefined),
        finished: new Promise<void>(() => undefined),
      };
    });
    Object.defineProperty(document, 'startViewTransition', {
      value: startViewTransition,
      configurable: true,
    });

    createService().set('dark', { x: 10, y: 20 });

    expect(startViewTransition).toHaveBeenCalledOnce();
    expect(root.classList.contains('theme-reveal')).toBe(true);
    expect(root.getAttribute('data-theme')).toBe('dark');
  });

  it('switches instantly when the user prefers reduced motion', () => {
    mockMedia({ '(prefers-reduced-motion: reduce)': true });
    const startViewTransition = vi.fn();
    Object.defineProperty(document, 'startViewTransition', {
      value: startViewTransition,
      configurable: true,
    });

    createService().set('dark', { x: 10, y: 20 });

    expect(startViewTransition).not.toHaveBeenCalled();
    expect(root.getAttribute('data-theme')).toBe('dark');
  });
});
