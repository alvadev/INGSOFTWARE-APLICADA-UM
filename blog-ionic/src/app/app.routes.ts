import { Routes } from '@angular/router';
import { authGuard } from './services/auth.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./pages/login.page').then(m => m.LoginPage) },
  { path: 'posts', canActivate: [authGuard], loadComponent: () => import('./pages/posts.page').then(m => m.PostsPage) },
  { path: 'posts/nuevo', canActivate: [authGuard], loadComponent: () => import('./pages/post-nuevo.page').then(m => m.PostNuevoPage) },
  { path: '', redirectTo: 'posts', pathMatch: 'full' },
];
