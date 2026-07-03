import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { API_BASE } from '../config';
import { AuthResponse } from '../models/models';

const TOKEN_KEY = 'sa_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private _token = signal<string | null>(localStorage.getItem(TOKEN_KEY));
  readonly token = this._token.asReadonly();
  readonly isLoggedIn = computed(() => this._token() !== null);

  /** Best-effort decode of email/role from the JWT payload, for display only. */
  readonly user = computed(() => {
    const t = this._token();
    if (!t) return null;
    try {
      const payload = JSON.parse(atob(t.split('.')[1]));
      return {
        email:
          payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] ??
          payload['name'] ??
          payload['email'] ??
          'User',
        role:
          payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ??
          payload['role'] ??
          'User',
      };
    } catch {
      return null;
    }
  });

  /** True nếu user hiện tại là Admin. Dùng để ẩn/hiện nút trong UI. */
  readonly isAdmin = computed(() => this.user()?.role === 'Admin');

  register(email: string, password: string): Observable<unknown> {
    return this.http.post(`${API_BASE}/api/auth/register`, { email, password }, { responseType: 'text' });
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${API_BASE}/api/auth/login`, { email, password })
      .pipe(tap((res) => this.setToken(res.token)));
  }

  logout(): void {
    this._token.set(null);
    localStorage.removeItem(TOKEN_KEY);
    this.router.navigateByUrl('/login');
  }

  private setToken(token: string): void {
    this._token.set(token);
    localStorage.setItem(TOKEN_KEY, token);
  }
}
