import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { type Theme, ThemeService } from '@core/theme/theme';

interface ThemeOption {
  readonly value: Theme;
  readonly label: string;
}

const OPTIONS: readonly ThemeOption[] = [
  { value: 'light', label: 'Tema claro' },
  { value: 'dark', label: 'Tema oscuro' },
];

let nextId = 0;

@Component({
  selector: 'app-theme-toggle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fieldset
      class="relative grid grid-cols-2 rounded-full border border-line bg-canvas p-1 shadow-soft"
    >
      <legend class="sr-only">Tema de color</legend>
      <span
        aria-hidden="true"
        class="theme-motion absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-brand-600 shadow-brand transition-transform duration-[380ms] ease-[cubic-bezier(0.34,1.36,0.64,1)]"
        [class.translate-x-full]="isDark()"
      ></span>
      @for (option of options; track option.value) {
        <label
          class="group relative grid size-9 cursor-pointer place-items-center rounded-full transition-colors duration-200 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-(--focus-ring)"
          [class]="option.value === theme() ? 'text-white' : 'text-ink-500 hover:text-ink-900'"
          [title]="option.label"
        >
          <input
            type="radio"
            class="sr-only"
            [name]="name"
            [value]="option.value"
            [checked]="option.value === theme()"
            (change)="choose(option.value, $event)"
          />
          <span class="sr-only">{{ option.label }}</span>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            class="theme-motion size-[1.125rem] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            [class]="option.value === theme() ? 'scale-100 rotate-0' : iconRest[option.value]"
            fill="none"
            stroke="currentColor"
            stroke-width="1.9"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            @if (option.value === 'light') {
              <circle cx="12" cy="12" r="4" />
              <path
                d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"
              />
            } @else {
              <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z" />
            }
          </svg>
        </label>
      }
    </fieldset>
  `,
  host: { class: 'block' },
})
export class ThemeToggle {
  private readonly themes = inject(ThemeService);

  protected readonly options = OPTIONS;
  protected readonly name = `tema-${nextId++}`;
  protected readonly theme = this.themes.theme;
  protected readonly isDark = computed(() => this.theme() === 'dark');
  protected readonly iconRest: Record<Theme, string> = {
    light: '-rotate-90 scale-[0.82]',
    dark: 'rotate-[24deg] scale-[0.82]',
  };

  protected choose(theme: Theme, event: Event): void {
    const label = (event.target as HTMLElement | null)?.closest('label');
    const box = label?.getBoundingClientRect();
    const origin = box ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : undefined;
    this.themes.set(theme, origin);
  }
}
