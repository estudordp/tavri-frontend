import { Routes } from '@angular/router';
import { AuthLoginComponent } from './auth/login/auth-login.component';

export const AUTH_ROUTES: Routes = [
  {
    path: '',
    component: AuthLoginComponent
  },
  {
    path: 'recuperar-senha',
    loadComponent: () => import('./auth/recover-access/recover-access.component').then(m => m.RecoverAccessComponent)
  },
  {
    path: 'ativar-conta',
    loadComponent: () => import('./auth/activate-account/activate-account.component').then(m => m.ActivateAccountComponent)
  },
  {
    path: 'register',
    redirectTo: 'ativar-conta',
    pathMatch: 'full'
  }
];
