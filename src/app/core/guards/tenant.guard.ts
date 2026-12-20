import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { TenantService } from '../services/tenant.service';

export const tenantGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const tenantService = inject(TenantService);
  const router = inject(Router);

  const user = authService.user();
  const tenantId = route.data['tenantId'] as string | undefined;
  const currentTenantId = tenantService.currentTenantId();

  // Se rota especifica tenant, verifica
  if (tenantId && tenantId !== currentTenantId) {
    if (!user?.branches.includes(tenantId)) {
      return false; // acesso negado
    }
    tenantService.setTenant(tenantId);
  }

  // Verifica tenant ativo
  const tenant = tenantService.currentTenant();
  if (!tenant || tenant.status === 'suspended') {
    router.navigate(['/tenant-suspended']);
    return false;
  }

  return true;
};