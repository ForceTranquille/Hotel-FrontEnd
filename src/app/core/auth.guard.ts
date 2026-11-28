import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

/** Bloque les pages de l'application tant que l'utilisateur n'est pas connecté. */
export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  return localStorage.getItem('token') ? true : router.createUrlTree(['/login']);
};
