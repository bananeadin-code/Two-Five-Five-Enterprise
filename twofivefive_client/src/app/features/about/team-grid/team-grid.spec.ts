import { TestBed } from '@angular/core/testing';
import { TEAM } from '@content/about';
import { TeamGrid } from './team-grid';

async function setup() {
  await TestBed.configureTestingModule({ imports: [TeamGrid] }).compileComponents();
  const fixture = TestBed.createComponent(TeamGrid);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('TeamGrid', () => {
  it('renders one card per team member with name, role and focus areas', async () => {
    const element = await setup();
    const cards = Array.from(element.querySelectorAll(':scope > ul > li'));

    expect(cards).toHaveLength(TEAM.length);
    cards.forEach((card, index) => {
      const member = TEAM[index];
      expect(card.querySelector('h3')?.textContent?.trim()).toBe(member?.name);
      expect(card.textContent).toContain(member?.role);
      expect(card.querySelectorAll('ul li')).toHaveLength(member?.focus.length ?? 0);
    });
  });

  it('shows no photos or monograms', async () => {
    const element = await setup();
    expect(element.querySelector('img')).toBeNull();
    expect(element.querySelector('span[aria-hidden="true"]')).toBeNull();
  });
});
