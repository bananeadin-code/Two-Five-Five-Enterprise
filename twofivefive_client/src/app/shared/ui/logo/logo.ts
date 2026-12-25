import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** `dark`: texto oscuro en tema claro y blanco en tema oscuro. `light`: siempre texto blanco. */
type LogoTone = 'dark' | 'light';
type LogoSize = 'sm' | 'lg';

const LOGO_SIZE: Record<LogoSize, string> = {
  sm: 'h-16 w-auto md:h-20',
  lg: 'h-28 w-auto',
};

const LOGO_ON_DARK = 'brand/logo-full.png';
const LOGO_ON_LIGHT = 'brand/logo-full-ink.png';

@Component({
  selector: 'app-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (tone() === 'light') {
      <img [src]="onDark" [alt]="label()" width="640" height="450" [class]="sizeClass()" />
    } @else {
      <img
        [src]="onLight"
        [alt]="label()"
        width="640"
        height="450"
        [class]="sizeClass() + ' dark:hidden'"
      />
      <img
        [src]="onDark"
        [alt]="label()"
        width="640"
        height="450"
        [class]="sizeClass() + ' hidden dark:block'"
      />
    }
  `,
  host: { class: 'inline-flex items-center' },
})
export class Logo {
  readonly label = input.required<string>();
  readonly tone = input<LogoTone>('dark');
  readonly size = input<LogoSize>('sm');

  protected readonly onDark = LOGO_ON_DARK;
  protected readonly onLight = LOGO_ON_LIGHT;
  protected readonly sizeClass = computed(() => LOGO_SIZE[this.size()]);
}
