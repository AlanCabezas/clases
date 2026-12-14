import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

const TOKEN_KEY = 'back_nest_token';

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY)
    ? true
    : router.createUrlTree(['/auth/login']);
};
