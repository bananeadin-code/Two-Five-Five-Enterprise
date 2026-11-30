import { HttpClient, HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { API_BASE_URL } from '@core/http/api-base-url';
import { catchError, map, type Observable, of, throwError, timeout } from 'rxjs';
import { type CaseStudy } from '../models/case-study';
import { PortfolioRepository } from './portfolio-repository';

const REQUEST_TIMEOUT_MS = 15_000;

@Injectable()
export class HttpPortfolioRepository extends PortfolioRepository {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  list(): Observable<readonly CaseStudy[]> {
    return this.http
      .get<readonly CaseStudy[]>(`${this.baseUrl}/cases`)
      .pipe(timeout(REQUEST_TIMEOUT_MS));
  }

  featured(): Observable<readonly CaseStudy[]> {
    return this.list().pipe(map((studies) => studies.filter((study) => study.featured)));
  }

  bySlug(slug: string): Observable<CaseStudy | null> {
    return this.http.get<CaseStudy>(`${this.baseUrl}/cases/${encodeURIComponent(slug)}`).pipe(
      timeout(REQUEST_TIMEOUT_MS),
      catchError((error: unknown) =>
        error instanceof HttpErrorResponse && error.status === HttpStatusCode.NotFound
          ? of(null)
          : throwError(() => error),
      ),
    );
  }
}
