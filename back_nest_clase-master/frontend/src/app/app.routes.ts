import { Routes } from '@angular/router';
import { Dashboard } from './app';
import { authGuard } from './auth.guard';

export const routes: Routes = [
  {
    path: 'admin',
    canActivate: [authGuard],
    loadChildren: () => import('./admin/admin-module.js').then((m) => m.AdminModule),
  },
  { path: 'auth', loadChildren: () => import('./auth/auth-module.js').then((m) => m.AuthModule) },
  { path: 'dashboard', component: Dashboard },
  { path: '', redirectTo: 'auth/login', pathMatch: 'full' },
  { path: '**', redirectTo: 'auth/login' },
];
