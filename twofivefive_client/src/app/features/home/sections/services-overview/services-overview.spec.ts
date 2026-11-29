import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SERVICE_CATEGORIES } from '@content/services';
import { ServicesOverview } from './services-overview';

async function setup() {
  await TestBed.configureTestingModule({
    imports: [ServicesOverview],
    providers: [provideRouter([])],
  }).compileComponents();
  const fixture = TestBed.createComponent(ServicesOverview);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('ServicesOverview', () => {
  it('renders one panel per category with every service', async () => {
    const element = await setup();
    const panels = Array.from(element.querySelectorAll('article'));

    expect(panels).toHaveLength(SERVICE_CATEGORIES.length);
    panels.forEach((panel, index) => {
      const category = SERVICE_CATEGORIES[index];
      expect(panel.querySelector('h3')?.textContent?.trim()).toBe(category?.label);
      expect(panel.querySelectorAll('ul > li')).toHaveLength(category?.services.length ?? 0);
    });
  });

  it('links to the services page', async () => {
    const element = await setup();
    expect(element.querySelector('a[href="/servicios"]')?.textContent?.trim()).toBe(
      'Ver servicios',
    );
  });
});
