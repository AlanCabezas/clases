import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { tap } from 'rxjs';
import { API_BASE_URL } from './api.config';
import { AuthResponse, AuthUser } from './models';

const TOKEN_KEY = 'back_nest_token';
const USER_KEY = 'back_nest_user';
const REMEMBERED_EMAIL_KEY = 'back_nest_remembered_email';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly tokenState = signal(
    localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY),
  );
  readonly user = signal<AuthUser | null>(this.readUser());
  readonly isAuthenticated = signal(Boolean(this.tokenState()));

  constructor(private readonly http: HttpClient) {}

  login(credentials: { email: string; password: string }, rememberMe = false) {
    return this.http
      .post<AuthResponse>(`${API_BASE_URL}/auth/login`, { ...credentials, rememberMe })
      .pipe(
        tap((response) => {
          if (rememberMe) {
            localStorage.setItem(REMEMBERED_EMAIL_KEY, credentials.email);
          } else {
            localStorage.removeItem(REMEMBERED_EMAIL_KEY);
          }
          this.saveSession(response, rememberMe);
        }),
      );
  }

  register(user: { name: string; email: string; password: string; age: number }) {
    return this.http
      .post<AuthResponse>(`${API_BASE_URL}/auth/register`, user)
      .pipe(tap((response) => this.saveSession(response, false)));
  }

  forgotPassword(email: string) {
    return this.http.post<{ message: string }>(`${API_BASE_URL}/auth/forgot-password`, {
      email,
    });
  }

  resetPassword(token: string, newPassword: string) {
    return this.http.post<{ message: string }>(`${API_BASE_URL}/auth/reset-password`, {
      token,
      newPassword,
    });
  }

  changePassword(currentPassword: string, newPassword: string) {
    return this.http.post<{ message: string }>(`${API_BASE_URL}/auth/change-password`, {
      currentPassword,
      newPassword,
    });
  }

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    this.tokenState.set(null);
    this.user.set(null);
    this.isAuthenticated.set(false);
  }

  updateUser(user: AuthUser) {
    this.activeStorage().setItem(USER_KEY, JSON.stringify(user));
    this.user.set(user);
  }

  private saveSession(response: AuthResponse, rememberMe: boolean) {
    const storage = rememberMe ? localStorage : sessionStorage;
    const otherStorage = rememberMe ? sessionStorage : localStorage;
    otherStorage.removeItem(TOKEN_KEY);
    otherStorage.removeItem(USER_KEY);
    storage.setItem(TOKEN_KEY, response.token);
    storage.setItem(USER_KEY, JSON.stringify(response.user));
    this.tokenState.set(response.token);
    this.user.set(response.user);
    this.isAuthenticated.set(true);
  }

  private readUser(): AuthUser | null {
    const value = localStorage.getItem(USER_KEY) ?? sessionStorage.getItem(USER_KEY);
    return value ? (JSON.parse(value) as AuthUser) : null;
  }

  private activeStorage(): Storage {
    return localStorage.getItem(TOKEN_KEY) ? localStorage : sessionStorage;
  }
}
