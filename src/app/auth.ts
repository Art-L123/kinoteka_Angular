import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly storageKey = 'kinoteka_auth';

  readonly isAuthenticated = signal<boolean>(localStorage.getItem(this.storageKey) === 'true');

  login(login: string, password: string): boolean {
    if (login.trim().toLowerCase() === 'admin' && password === '12345') {
      this.isAuthenticated.set(true);
      localStorage.setItem(this.storageKey, 'true');
      return true;
    }
    return false;
  }

  logout(): void {
    this.isAuthenticated.set(false);
    localStorage.removeItem(this.storageKey);
  }
}
