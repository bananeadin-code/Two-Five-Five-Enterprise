import { TestBed } from '@angular/core/testing';
import { Typewriter } from './typewriter';

const TEXT = 'Tu infraestructura, ligera como una nube.';

async function setup() {
  await TestBed.configureTestingModule({ imports: [Typewriter] }).compileComponents();
  const fixture = TestBed.createComponent(Typewriter);
  fixture.componentRef.setInput('text', TEXT);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('Typewriter', () => {
  it('exposes the full sentence to assistive technology from the start', async () => {
    const element = await setup();
    expect(element.querySelector('.sr-only')?.textContent?.trim()).toBe(TEXT);
  });

  it('reserves the space of the full text so the layout does not shift', async () => {
    const element = await setup();
    expect(element.querySelector('.invisible')?.textContent?.trim()).toBe(TEXT);
  });

  it('hides the animated copy from screen readers', async () => {
    const element = await setup();
    expect(element.querySelector('[aria-hidden="true"]')).toBeTruthy();
  });
});
