import { TestBed } from '@angular/core/testing';
import { FAQ_ITEMS } from '@content/faq';
import { Faq } from './faq';

async function setup() {
  await TestBed.configureTestingModule({ imports: [Faq] }).compileComponents();
  const fixture = TestBed.createComponent(Faq);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('Faq', () => {
  it('renders one collapsible item per question, all closed', async () => {
    const element = await setup();
    const items = Array.from(element.querySelectorAll('details'));

    expect(items).toHaveLength(FAQ_ITEMS.length);
    items.forEach((item, index) => {
      expect(item.open).toBe(false);
      expect(item.querySelector('summary')?.textContent?.trim()).toBe(FAQ_ITEMS[index]?.question);
      expect(item.textContent).toContain(FAQ_ITEMS[index]?.answer);
    });
  });

  it('opens an answer when its question is clicked', async () => {
    const element = await setup();
    const first = element.querySelector('details');

    first?.querySelector('summary')?.click();

    expect(first?.open).toBe(true);
  });
});
