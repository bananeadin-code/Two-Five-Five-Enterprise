import { HttpClient, type HttpParameterCodec, HttpParams } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { API_BASE_URL } from '@core/http/api-base-url';
import { catchError, finalize, map, type Observable, of, tap } from 'rxjs';

export interface SessionState {
  readonly authenticated: boolean;
  readonly username: string | null;
}

const SIGNED_OUT: SessionState = { authenticated: false, username: null };

const STRICT_FORM_CODEC: HttpParameterCodec = {
  encodeKey: (key) => encodeURIComponent(key),
  encodeValue: (value) => encodeURIComponent(value),
  decodeKey: (key) => decodeURIComponent(key),
  decodeValue: (value) => decodeURIComponent(value),
};

@Injectable({ providedIn: 'root' })
export class AdminSession {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);
  private readonly state = signal<SessionState>(SIGNED_OUT);

  readonly isAuthenticated = computed(() => this.state().authenticated);
  readonly username = computed(() => this.state().username);

  refresh(): Observable<boolean> {
    return this.http.get<SessionState>(`${this.baseUrl}/auth/session`).pipe(
      tap((state) => this.state.set(state)),
      map((state) => state.authenticated),
      catchError(() => {
        this.state.set(SIGNED_OUT);
        return of(false);
      }),
    );
  }

  login(username: string, password: string): Observable<void> {
    const body = new HttpParams({
      fromObject: { username, password },
      encoder: STRICT_FORM_CODEC,
    });
    return this.http.post<SessionState>(`${this.baseUrl}/auth/login`, body).pipe(
      tap((state) => this.state.set(state)),
      map(() => undefined),
    );
  }

  logout(): Observable<void> {
    return this.http.post(`${this.baseUrl}/auth/logout`, null).pipe(
      map(() => undefined),
      catchError(() => of(undefined)),
      finalize(() => this.expire()),
    );
  }

  expire(): void {
    this.state.set(SIGNED_OUT);
  }
}
