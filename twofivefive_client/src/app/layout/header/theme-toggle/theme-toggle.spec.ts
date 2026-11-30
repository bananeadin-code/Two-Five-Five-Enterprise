import { TestBed } from '@angular/core/testing';
import { THEME_STORAGE_KEY } from '@core/theme/theme';
import { ThemeToggle } from './theme-toggle';

async function setup() {
  const fixture = TestBed.createComponent(ThemeToggle);
  await fixture.whenStable();
  const element = fixture.nativeElement as HTMLElement;
  const radios = Array.from(element.querySelectorAll<HTMLInputElement>('input[type="radio"]'));
  return { fixture, element, radios };
}

describe('ThemeToggle', () => {
  beforeEach(() => {
    localStorage.setItem(THEME_STORAGE_KEY, 'light');
    document.documentElement.removeAttribute('data-theme');
  });

  afterEach(() => localStorage.clear());

  it('groups two labelled options under a legend', async () => {
    const { element, radios } = await setup();

    expect(element.querySelector('fieldset legend')?.textContent).toContain('Tema');
    expect(radios.map((radio) => radio.closest('label')?.textContent?.trim())).toEqual([
      'Tema claro',
      'Tema oscuro',
    ]);
    expect(new Set(radios.map((radio) => radio.name)).size).toBe(1);
  });

  it('marks the active theme as checked', async () => {
    const { radios } = await setup();

    expect(radios.map((radio) => radio.checked)).toEqual([true, false]);
  });

  it('switches the theme when an option is chosen', async () => {
    const { fixture, radios } = await setup();

    radios[1]?.click();
    await fixture.whenStable();

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(radios.map((radio) => radio.checked)).toEqual([false, true]);
  });

  it('gives each instance its own radio group', async () => {
    const first = await setup();
    const second = await setup();

    expect(first.radios[0]?.name).not.toBe(second.radios[0]?.name);
  });
});
