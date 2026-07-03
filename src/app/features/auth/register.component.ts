import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="auth-wrap">
      <aside class="brand-side">
        <div class="brand-content">
          <span class="mark">S</span>
          <h1>Start matching<br />in a minute.</h1>
          <p>Create an account to manage student profiles and the university catalog.</p>
          <div class="rule"></div>
          <p class="fine">Admissions desk · internal tool</p>
        </div>
      </aside>

      <section class="form-side">
        <div class="form-box">
          <p class="eyebrow">Get started</p>
          <h2>Create account</h2>

          @if (error()) { <div class="alert alert-error">{{ error() }}</div> }
          @if (ok()) { <div class="alert alert-ok">{{ ok() }}</div> }

          <div class="field">
            <label for="email">Email</label>
            <input id="email" class="input" type="email" [(ngModel)]="email"
                   autocomplete="username" />
          </div>

          <div class="field">
            <label for="pwd">Password</label>
            <input id="pwd" class="input" type="password" [(ngModel)]="password"
                   autocomplete="new-password" (keyup.enter)="submit()" />
          </div>

          <button class="btn btn-accent" style="width:100%; justify-content:center"
                  [disabled]="loading()" (click)="submit()">
            @if (loading()) { <span class="spinner"></span> } @else { Create account }
          </button>

          <p class="switch muted">
            Already registered? <a routerLink="/login">Sign in</a>
          </p>
        </div>
      </section>
    </div>
  `,
  styles: [
    `
      .auth-wrap { min-height: 100vh; display: grid; grid-template-columns: 1.05fr 1fr; }
      .brand-side { background: var(--ink); color: #fff; display: flex; align-items: center; padding: 48px; }
      .brand-content { max-width: 380px; }
      .mark {
        display: grid; place-items: center; width: 44px; height: 44px;
        background: var(--brass); color: #fff; border-radius: 9px;
        font-family: var(--display); font-size: 26px; font-weight: 600; margin-bottom: 28px;
      }
      .brand-side h1 { color: #fff; font-size: 40px; line-height: 1.08; }
      .brand-side p { color: #aeb8c5; margin-top: 16px; font-size: 15px; }
      .rule { height: 1px; background: #2a3645; margin: 28px 0 16px; }
      .fine { font-size: 12px; letter-spacing: .12em; text-transform: uppercase; color: #6b7686 !important; }
      .form-side { display: flex; align-items: center; justify-content: center; padding: 40px 24px; }
      .form-box { width: 100%; max-width: 360px; }
      .eyebrow { font-size: 12px; letter-spacing: .14em; text-transform: uppercase; color: var(--brass); font-weight: 600; margin: 0 0 6px; }
      .form-box h2 { font-size: 28px; margin-bottom: 22px; }
      .switch { margin-top: 18px; font-size: 14px; text-align: center; }
      @media (max-width: 760px) {
        .auth-wrap { grid-template-columns: 1fr; }
        .brand-side { padding: 40px 24px; }
        .brand-side h1 { font-size: 30px; }
      }
    `,
  ],
})
export class RegisterComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  email = '';
  password = '';
  loading = signal(false);
  error = signal('');
  ok = signal('');

  submit(): void {
    if (!this.email || !this.password) {
      this.error.set('Enter your email and password.');
      return;
    }
    this.loading.set(true);
    this.error.set('');
    this.ok.set('');
    this.auth.register(this.email, this.password).subscribe({
      next: () => {
        this.ok.set('Account created. Taking you to sign in…');
        setTimeout(() => this.router.navigateByUrl('/login'), 900);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(
          typeof err.error === 'string' && err.error
            ? err.error
            : 'Could not register. Is the API running?'
        );
      },
    });
  }
}
