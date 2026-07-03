import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="topbar">
      <div class="container bar-inner">
        <a [routerLink]="auth.isAdmin() ? '/students' : '/profile'" class="brand">
          <span class="mark">S</span>
          <span class="word">StudyAbroad</span>
        </a>

        <nav class="nav">
          @if (auth.isAdmin()) {
            <!-- ADMIN: quản lý tất cả -->
            <a routerLink="/students" routerLinkActive="active">Students</a>
            <a routerLink="/universities" routerLinkActive="active">Universities</a>
            <a routerLink="/recommend" routerLinkActive="active">Match</a>
          } @else {
            <!-- USER: profile riêng + xem trường -->
            <a routerLink="/profile" routerLinkActive="active">My Profile</a>
            <a routerLink="/universities" routerLinkActive="active">Universities</a>
          }
        </nav>

        <div class="acct">
          @if (auth.user(); as u) {
            <span class="who">{{ u.email }}</span>
            @if (auth.isAdmin()) { <span class="badge">Admin</span> }
          }
          <button class="btn btn-ghost btn-sm" (click)="auth.logout()">Sign out</button>
        </div>
      </div>
    </header>

    <main class="container">
      <router-outlet />
    </main>
  `,
  styles: [
    `
      .topbar {
        background: var(--paper-2);
        border-bottom: 1px solid var(--line);
        position: sticky;
        top: 0;
        z-index: 10;
      }
      .bar-inner { display: flex; align-items: center; gap: 28px; height: 62px; }
      .brand { display: flex; align-items: center; gap: 10px; color: var(--ink); font-family: var(--display); font-size: 19px; font-weight: 600; }
      .brand:hover { text-decoration: none; }
      .mark { display: grid; place-items: center; width: 30px; height: 30px; background: var(--ink); color: var(--brass); border-radius: 7px; font-size: 18px; }
      .nav { display: flex; gap: 4px; margin-left: auto; }
      .nav a { color: var(--ink-soft); font-weight: 500; font-size: 14px; padding: 7px 13px; border-radius: 7px; }
      .nav a:hover { background: var(--paper); text-decoration: none; }
      .nav a.active { color: var(--ink); background: var(--brass-soft); }
      .acct { display: flex; align-items: center; gap: 10px; }
      .who { font-size: 13px; color: var(--muted); }
      .badge { font-size: 11px; font-weight: 600; color: #7a531c; background: var(--brass-soft); border: 1px solid #e3cca0; padding: 2px 8px; border-radius: 999px; }
      @media (max-width: 620px) {
        .word { display: none; }
        .who { display: none; }
        .bar-inner { gap: 14px; }
      }
    `,
  ],
})
export class ShellComponent {
  auth = inject(AuthService);
}
