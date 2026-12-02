import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../auth';

@Component({
  selector: 'app-login',
  imports: [],
  templateUrl: './login.html'
})
export class Login {
  private auth = inject(AuthService);
  private router = inject(Router);

  login = signal('');
  password = signal('');
  error = signal('');

  submit(): void {
    const ok = this.auth.login(this.login(), this.password());
    if (ok) {
      this.error.set('');
      this.router.navigate(['/profile']);
    } else {
      this.error.set('Неверный логин или пароль');
    }
  }
}
