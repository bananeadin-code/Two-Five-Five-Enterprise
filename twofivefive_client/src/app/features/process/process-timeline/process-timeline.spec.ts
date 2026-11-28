import { TestBed } from '@angular/core/testing';
import { PROCESS_STEPS } from '@content/process';
import { ProcessTimeline } from './process-timeline';

async function setup() {
  await TestBed.configureTestingModule({ imports: [ProcessTimeline] }).compileComponents();
  const fixture = TestBed.createComponent(ProcessTimeline);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('ProcessTimeline', () => {
  it('renders the steps as an ordered list, numbered in sequence', async () => {
    const element = await setup();
    const items = Array.from(element.querySelectorAll('ol > li'));

    expect(items).toHaveLength(PROCESS_STEPS.length);
    items.forEach((item, index) => {
      expect(item.querySelector('p')?.textContent?.trim()).toBe(String(index + 1).padStart(2, '0'));
      expect(item.querySelector('h2')?.textContent?.trim()).toBe(PROCESS_STEPS[index]?.title);
    });
  });

  it('lists the deliverables of every step', async () => {
    const element = await setup();
    const lastStep = PROCESS_STEPS[PROCESS_STEPS.length - 1];

    expect(element.querySelectorAll('app-check-list li').length).toBe(
      PROCESS_STEPS.reduce((total, step) => total + step.deliverables.length, 0),
    );
    expect(element.textContent).toContain(lastStep?.deliverables[0]);
  });

  it('draws the connecting rail on every step except the last', async () => {
    const element = await setup();
    const items = Array.from(element.querySelectorAll('ol > li'));

    expect(element.querySelectorAll('[data-rail]')).toHaveLength(PROCESS_STEPS.length - 1);
    expect(items.at(-1)?.querySelector('[data-rail]')).toBeNull();
  });
});
