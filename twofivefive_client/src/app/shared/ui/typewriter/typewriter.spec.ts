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

  it('lays out the full text in a single flow so lines never re-wrap while typing', async () => {
    const element = await setup();
    const flow = element.querySelector('[aria-hidden="true"]');
    expect(flow?.textContent).toBe(TEXT);
  });

  it('hides the animated copy from screen readers', async () => {
    const element = await setup();
    expect(element.querySelector('[aria-hidden="true"]')).toBeTruthy();
  });
});
