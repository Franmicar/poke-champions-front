import { Injectable, signal, computed, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';

export interface User {
  id: string;
  username: string;
  email: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private userSignal = signal<User | null>(null);
  private tokenSignal = signal<string | null>(null);
  private platformId = inject(PLATFORM_ID);

  user = computed(() => this.userSignal());
  isLoggedIn = computed(() => !!this.userSignal());

  constructor(private http: HttpClient) {
    if (isPlatformBrowser(this.platformId)) {
      const savedToken = localStorage.getItem('token');
      const savedUser = localStorage.getItem('user');
      if (savedToken && savedUser) {
        this.tokenSignal.set(savedToken);
        this.userSignal.set(JSON.parse(savedUser));
      }
    }
  }

  login(email: string, password: string) {
    return this.http.post<{ token: string, user: User }>('/api/auth/login', { email, password }).pipe(
      tap(res => {
        this.setSession(res.token, res.user);
      })
    );
  }

  register(username: string, email: string, password: string) {
    return this.http.post<{ token: string, user: User }>('/api/auth/register', { username, email, password }).pipe(
      tap(res => {
        this.setSession(res.token, res.user);
      })
    );
  }

  logout() {
    this.userSignal.set(null);
    this.tokenSignal.set(null);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  }

  private setSession(token: string, user: User) {
    this.tokenSignal.set(token);
    this.userSignal.set(user);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
    }
  }
}
