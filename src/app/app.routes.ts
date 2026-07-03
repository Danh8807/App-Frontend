import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/register.component').then((m) => m.RegisterComponent),
  },
  {
    path: '',
    loadComponent: () => import('./layout/shell.component').then((m) => m.ShellComponent),
    canActivate: [authGuard],
    children: [
      // Trang mặc định: user -> profile (adminGuard sẽ đẩy admin về students nếu cần).
      { path: '', pathMatch: 'full', redirectTo: 'profile' },

      // USER: profile riêng
      {
        path: 'profile',
        loadComponent: () =>
          import('./features/profile/profile.component').then((m) => m.ProfileComponent),
      },

      // AI cũng xem được danh sách trường
      {
        path: 'universities',
        loadComponent: () =>
          import('./features/universities/universities.component').then(
            (m) => m.UniversitiesComponent
          ),
      },

      // ADMIN ONLY: quản lý students
      {
        path: 'students',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./features/students/students.component').then((m) => m.StudentsComponent),
      },

      // ADMIN ONLY: trang Match riêng (user đã có Match tích hợp trong Profile)
      {
        path: 'recommend',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('./features/recommend/recommend.component').then((m) => m.RecommendComponent),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
