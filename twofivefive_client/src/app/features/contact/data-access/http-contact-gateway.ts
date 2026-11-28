import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { API_BASE_URL } from '@core/http/api-base-url';
import { map, type Observable, timeout } from 'rxjs';
import { ContactGateway, type ContactRequest } from './contact-gateway';

const REQUEST_TIMEOUT_MS = 15_000;

@Injectable()
export class HttpContactGateway extends ContactGateway {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  send(request: ContactRequest): Observable<void> {
    return this.http.post(`${this.baseUrl}/contact`, request).pipe(
      timeout(REQUEST_TIMEOUT_MS),
      map(() => undefined),
    );
  }
}
