import { HttpInterceptorFn, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { TenantService } from '../services/tenant.service';

export const tenantInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
  const tenantService = inject(TenantService);

  const currentTenant = tenantService.currentTenant();
  if (currentTenant) {
    req = req.clone({
      setHeaders: {
        'X-Tenant-ID': currentTenant.id
      }
    });
  }

  return next(req);
};