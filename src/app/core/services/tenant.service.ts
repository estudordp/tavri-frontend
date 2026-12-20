import { Injectable, signal, computed } from '@angular/core';

export interface Tenant {
  id: string;
  name: string;
  document: string;
  plan: string;
  branches: number;
  status: 'active' | 'suspended' | 'trial';
}

export interface Branch {
  id: string;
  tenantId: string;
  name: string;
  code: string;
  address: string;
  active: boolean;
}

@Injectable({ providedIn: 'root' })
export class TenantService {
  private _tenants = signal<Tenant[]>([
    { id: 'tavri', name: 'TAVRI Transportes', document: '12.345.678/0001-90', plan: 'Enterprise', branches: 3, status: 'active' },
    { id: 'zanca', name: 'Zanca Transporte Ltda', document: '98.765.432/0001-10', plan: 'Professional', branches: 1, status: 'active' },
    { id: 'express', name: 'Express Logística', document: '11.222.333/0001-44', plan: 'Starter', branches: 2, status: 'trial' }
  ]);

  private _branches = signal<Branch[]>([
    { id: 'sp', tenantId: 'tavri', name: 'Filial SP Capital', code: 'SP01', address: 'Av. Paulista, 1000 - São Paulo/SP', active: true },
    { id: 'campinas', tenantId: 'tavri', name: 'Filial Campinas', code: 'CP01', address: 'R. das Palmeiras, 500 - Campinas/SP', active: true },
    { id: 'abc', tenantId: 'tavri', name: 'Filial ABC Paulista', code: 'ABC01', address: 'Av. Industrial, 200 - Santo André/SP', active: true }
  ]);

  private _currentTenantId = signal<string>('tavri');
  private _currentBranchId = signal<string>('all');

  tenants = this._tenants.asReadonly();
  branches = this._branches.asReadonly();
  currentTenantId = this._currentTenantId.asReadonly();
  currentBranchId = this._currentBranchId.asReadonly();

  currentTenant = computed(() => this._tenants().find(t => t.id === this._currentTenantId()));
  currentBranch = computed(() => {
    if (this._currentBranchId() === 'all') return null;
    return this._branches().find(b => b.id === this._currentBranchId());
  });
  tenantBranches = computed(() => this._branches().filter(b => b.tenantId === this._currentTenantId() && b.active));

  setTenant(tenantId: string) {
    const tenant = this._tenants().find(t => t.id === tenantId);
    if (tenant) {
      this._currentTenantId.set(tenantId);
      this._currentBranchId.set('all');
    }
  }

  setBranch(branchId: string) {
    this._currentBranchId.set(branchId);
  }

  getTenantById(id: string): Tenant | undefined {
    return this._tenants().find(t => t.id === id);
  }
}