import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { API_BASE_URL } from '@core/http/api-base-url';
import { type ServiceCategoryId } from '@content/services';
import { type CaseStudy } from '@features/portfolio/models/case-study';
import { map, type Observable } from 'rxjs';

export interface CaseStudyDraft {
  readonly slug: string | null;
  readonly title: string;
  readonly client: string;
  readonly year: number;
  readonly category: ServiceCategoryId;
  readonly domain: string | null;
  readonly summary: string;
  readonly challenge: string;
  readonly solution: string;
  readonly result: string;
  readonly stack: readonly string[];
  readonly featured: boolean;
}

@Injectable({ providedIn: 'root' })
export class AdminCasesApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  private url(slug?: string): string {
    const base = `${this.baseUrl}/admin/cases`;
    return slug ? `${base}/${encodeURIComponent(slug)}` : base;
  }

  list(): Observable<readonly CaseStudy[]> {
    return this.http.get<readonly CaseStudy[]>(this.url());
  }

  get(slug: string): Observable<CaseStudy> {
    return this.http.get<CaseStudy>(this.url(slug));
  }

  create(draft: CaseStudyDraft): Observable<CaseStudy> {
    return this.http.post<CaseStudy>(this.url(), draft);
  }

  update(slug: string, draft: CaseStudyDraft): Observable<CaseStudy> {
    return this.http.put<CaseStudy>(this.url(slug), draft);
  }

  remove(slug: string): Observable<void> {
    return this.http.delete(this.url(slug)).pipe(map(() => undefined));
  }

  uploadCover(slug: string, file: File): Observable<CaseStudy> {
    const body = new FormData();
    body.append('file', file);
    return this.http.post<CaseStudy>(`${this.url(slug)}/cover`, body);
  }

  removeCover(slug: string): Observable<CaseStudy> {
    return this.http.delete<CaseStudy>(`${this.url(slug)}/cover`);
  }
}
