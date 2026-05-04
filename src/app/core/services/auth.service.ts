import { Injectable, PLATFORM_ID, Inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, map, tap } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment.development';

const TOKEN_KEY = 'admin_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly isBrowser: boolean;
  private readonly tokenSubject: BehaviorSubject<string | null>;
  readonly isAuthenticated$: Observable<boolean>;

  constructor(
    @Inject(PLATFORM_ID) platformId: object,
    private readonly http: HttpClient,
    private readonly router: Router,
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    const stored = this.isBrowser ? localStorage.getItem(TOKEN_KEY) : null;
    this.tokenSubject = new BehaviorSubject<string | null>(stored);
    this.isAuthenticated$ = this.tokenSubject.asObservable().pipe(map((token) => !!token));
  }

  get token(): string | null {
    return this.tokenSubject.value;
  }

  login(email: string, password: string): Observable<{ access_token: string }> {
    return this.http
      .post<{ access_token: string }>(`${environment.apiBaseUrl}/auth/login`, { email, password })
      .pipe(
        tap((response) => {
          if (this.isBrowser) {
            localStorage.setItem(TOKEN_KEY, response.access_token);
          }
          this.tokenSubject.next(response.access_token);
        }),
      );
  }

  logout(): void {
    if (this.isBrowser) {
      localStorage.removeItem(TOKEN_KEY);
    }
    this.tokenSubject.next(null);
    void this.router.navigate(['/login']);
  }
}
