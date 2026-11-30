import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { CASE_STUDIES } from '../data/case-studies';
import { HttpPortfolioRepository } from './http-portfolio-repository';

function setup() {
  TestBed.configureTestingModule({
    providers: [provideHttpClient(), provideHttpClientTesting(), HttpPortfolioRepository],
  });
  return {
    repository: TestBed.inject(HttpPortfolioRepository),
    http: TestBed.inject(HttpTestingController),
  };
}

describe('HttpPortfolioRepository', () => {
  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('lists the cases from the API', async () => {
    const { repository, http } = setup();
    const result = firstValueFrom(repository.list());

    const request = http.expectOne('/api/cases');
    expect(request.request.method).toBe('GET');
    request.flush(CASE_STUDIES);

    expect(await result).toEqual(CASE_STUDIES);
  });

  it('keeps only the featured cases', async () => {
    const { repository, http } = setup();
    const result = firstValueFrom(repository.featured());

    http.expectOne('/api/cases').flush(CASE_STUDIES);

    expect(await result).toEqual(CASE_STUDIES.filter((study) => study.featured));
  });

  it('loads a case by its encoded slug', async () => {
    const { repository, http } = setup();
    const study = CASE_STUDIES[0] ?? null;
    const result = firstValueFrom(repository.bySlug('a b/c'));

    http.expectOne('/api/cases/a%20b%2Fc').flush(study);

    expect(await result).toEqual(study);
  });

  it('turns a missing case into null', async () => {
    const { repository, http } = setup();
    const result = firstValueFrom(repository.bySlug('no-existe'));

    http
      .expectOne('/api/cases/no-existe')
      .flush({ error: 'not_found' }, { status: 404, statusText: 'Not Found' });

    expect(await result).toBeNull();
  });

  it('lets other failures reach the caller', async () => {
    const { repository, http } = setup();
    const result = firstValueFrom(repository.bySlug('kasea-store'));

    http
      .expectOne('/api/cases/kasea-store')
      .flush(null, { status: 500, statusText: 'Server Error' });

    await expect(result).rejects.toMatchObject({ status: 500 });
  });
});
