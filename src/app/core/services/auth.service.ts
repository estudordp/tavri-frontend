import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface User {
  id: string;
  name: string;
  email: string;
  roles: string[];
  tenantId: string;
  branches: string[];
}

export interface LoginResponse {
  user: User;
  token: string;
  tenant: { id: string; name: string; cnpj: string };
}

interface MockLoginPayload {
  user: {
    id: number | string;
    email: string;
    name: string;
    role: string;
    tenant_id: number | string;
  };
  token: string;
  tenant: {
    id: number | string;
    name: string;
    cnpj: string;
  };
}

interface MockAuthFile {
  login: MockLoginPayload;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _user = signal<User | null>(null);
  private _token = signal<string | null>(null);
  private _tenant = signal<{ id: string; name: string; cnpj: string } | null>(null);

  user = this._user.asReadonly();
  token = this._token.asReadonly();
  tenant = this._tenant.asReadonly();
  isAuthenticated = computed(() => !!this._token());
  isAdmin = computed(() => this._user()?.roles.includes('admin') ?? false);
  isOwner = computed(() => this._user()?.roles.includes('owner') ?? false);
  isSuperadmin = computed(() => this._user()?.roles.includes('superadmin') ?? false);

  constructor(private router: Router, private http: HttpClient) {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    const token = localStorage.getItem('tavri_token');
    const user = localStorage.getItem('tavri_user');
    const tenant = localStorage.getItem('tavri_tenant');
    if (token && user) {
      this._token.set(token);
      this._user.set(JSON.parse(user));
      if (tenant) this._tenant.set(JSON.parse(tenant));
    }
  }

  async login(email: string, password: string): Promise<boolean> {
    const isDemoMode = environment.mockMode ?? true;

    if (isDemoMode) {
      // Modo demonstração: credenciais fixas validadas contra os mocks locais
      const normalizedEmail = email.trim().toLowerCase();

      // Acesso de superadministrador da plataforma SaaS
      if (normalizedEmail === 'admin@tavri.io' && password === 'admin123') {
        const tenant = { id: 'platform', name: 'TAVRI Plataforma', cnpj: '—' };
        const user: User = {
          id: 'saas-admin-1',
          name: 'Admin TAVRI',
          email: 'admin@tavri.io',
          roles: ['superadmin', 'saas_admin'],
          tenantId: tenant.id,
          branches: []
        };
        this.persistSession(user, 'mock-superadmin-token-' + Date.now(), tenant);
        return true;
      }

      // Acesso de demonstração do painel da transportadora
      if (normalizedEmail !== 'demo@tavri.com' || password !== 'demo123') {
        return false;
      }

      let payload: MockLoginPayload | null = null;
      try {
        const file = await firstValueFrom(
          this.http.get<MockAuthFile>(`${environment.mocksPath}/api/auth.json`)
        );
        payload = file?.login ?? null;
      } catch {
        payload = null;
      }

      const tenant = payload?.tenant
        ? {
            id: String(payload.tenant.id),
            name: payload.tenant.name,
            cnpj: payload.tenant.cnpj
          }
        : { id: 't1', name: 'Transporte Sul Ltda', cnpj: '12.345.678/0001-90' };

      const rawUser = payload?.user;
      const roles = rawUser?.role === 'tenant_admin' ? ['owner', 'admin'] : [rawUser?.role ?? 'owner'];
      const user: User = {
        id: String(rawUser?.id ?? 'u1'),
        name: rawUser?.name ?? 'Usuário Demonstração',
        email: rawUser?.email ?? 'demo@tavri.com',
        roles,
        tenantId: tenant.id,
        branches: ['sp', 'campinas', 'abc']
      };
      const token = payload?.token
        ? `${payload.token}.${Date.now()}`
        : 'mock-jwt-token-' + Date.now();

      this.persistSession(user, token, tenant);
      return true;
    }

    // Modo produção - chama API real
    try {
      const response = await firstValueFrom(
        this.http.post<LoginResponse>(`${environment.apiUrl}/login`, { email, password })
      );
      if (!response) return false;
      const user = { ...response.user, tenantId: response.tenant.id };
      this.persistSession(user, response.token, response.tenant);
      return true;
    } catch {
      return false;
    }
  }

  private persistSession(user: User, token: string, tenant: { id: string; name: string; cnpj: string }) {
    this._user.set(user);
    this._token.set(token);
    this._tenant.set(tenant);
    localStorage.setItem('tavri_token', token);
    localStorage.setItem('tavri_user', JSON.stringify(user));
    localStorage.setItem('tavri_tenant', JSON.stringify(tenant));
  }

  logout() {
    this._user.set(null);
    this._token.set(null);
    this._tenant.set(null);
    localStorage.removeItem('tavri_token');
    localStorage.removeItem('tavri_user');
    localStorage.removeItem('tavri_tenant');
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return this._token();
  }

  getTenantId(): string | null {
    return this._tenant()?.id ?? null;
  }

  hasRole(role: string): boolean {
    return this._user()?.roles.includes(role) ?? false;
  }

  hasAnyRole(roles: string[]): boolean {
    const userRoles = this._user()?.roles ?? [];
    return roles.some(r => userRoles.includes(r));
  }
}
