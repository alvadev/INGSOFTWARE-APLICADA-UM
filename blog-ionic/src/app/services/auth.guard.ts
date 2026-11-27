import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ApiService } from './api.service';

/** Guard: si no hay token, manda a la pantalla de login. */
export const authGuard: CanActivateFn = () => {
  const api = inject(ApiService);
  return api.estaLogueado() ? true : inject(Router).parseUrl('/login');
};
