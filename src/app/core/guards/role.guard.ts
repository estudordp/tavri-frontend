import { CanActivateChildFn } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateChildFn = (route, childRoute) => {
  const authService = inject(AuthService);
  const requiredRoles = route.data['roles'] as string[] | undefined;

  if (!requiredRoles || requiredRoles.length === 0) {
    return true; // sem roles definidas, permite
  }

  return authService.hasAnyRole(requiredRoles);
};