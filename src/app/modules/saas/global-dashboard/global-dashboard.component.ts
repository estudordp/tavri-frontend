import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { downloadCsv } from '../../../core/utils/csv';

interface SaasTenant {
  id: string;
  code: string;
  name: string;
  cnpj: string;
  plan: 'Enterprise' | 'Pro' | 'Starter';
  vehiclesUsed: number;
  vehiclesLimit: number;
  usersUsed: number;
  usersLimit: number;
  mrr: number;
  dueDate: string;
  billing: 'ok' | 'pending' | 'overdue';
  billingLabel: string;
  status: 'active' | 'suspended';
}

@Component({
  selector: 'app-global-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, TableModule, TagModule, DropdownModule, InputTextModule, DialogModule],
  template: `
    <section class="page-header">
      <div>
        <h1 class="page-title">Visão Global da Plataforma</h1>
        <p class="page-subtitle">Gestão de transportadoras (tenants), planos, limites de recursos, cobrança recorrente e auditoria.</p>
      </div>
      <div class="header-actions">
        <button pButton pRipple label="Exportar base" icon="pi pi-download" class="p-button-secondary" (click)="exportBase()"></button>
        <button pButton pRipple label="Provisionar tenant" icon="pi pi-plus" class="p-button-primary" (click)="openProvisionModal()"></button>
      </div>
    </section>

    <div class="success-banner" *ngIf="successMessage">
      <span class="material-symbols-outlined">check_circle</span>
      <span>{{ successMessage }}</span>
    </div>

    <section class="kpi-grid">
      <article class="kpi-card">
        <div class="kpi-icon"><span class="material-symbols-outlined">business</span></div>
        <div class="kpi-body"><span class="kpi-label">Tenants ativos</span><span class="kpi-value">128</span><span class="kpi-sub">+6 no mês · 34 Enterprise · 62 Pro · 32 Starter</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon green"><span class="material-symbols-outlined">payments</span></div>
        <div class="kpi-body"><span class="kpi-label">Receita recorrente (MRR)</span><span class="kpi-value">R$ 284.600,00</span><span class="kpi-sub positive">+8,4% · 121 adimplentes · 5 em alerta · 2 trial</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon amber"><span class="material-symbols-outlined">data_usage</span></div>
        <div class="kpi-body"><span class="kpi-label">Uso mensal (viagens)</span><span class="kpi-value">48.920</span><span class="kpi-sub">1.840 veículos · Consumo médio de 71% da franquia</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon red"><span class="material-symbols-outlined">support_agent</span></div>
        <div class="kpi-body"><span class="kpi-label">Chamados críticos</span><span class="kpi-value">2</span><span class="kpi-sub">SLA &lt; 2h · 1 integração SSO · 1 limite de frota</span></div>
      </article>
    </section>

    <section class="filters-bar">
      <div class="filter-group">
        <span class="material-symbols-outlined search-icon">search</span>
        <input type="search" pInputText placeholder="Buscar tenant ou CNPJ..." [(ngModel)]="searchQuery" class="filter-input" aria-label="Buscar tenants">
      </div>
      <p-dropdown [options]="planOptions" [(ngModel)]="selectedPlan" optionLabel="label" optionValue="value" placeholder="Todos os planos" [style]="{width:'190px'}" styleClass="tavri-dropdown"></p-dropdown>
      <button pButton pRipple label="Limpar filtros" icon="pi pi-filter-slash" class="p-button-secondary" (click)="clearFilters()"></button>
    </section>

    <article class="card-container">
      <div class="card-head">
        <div>
          <h2 class="card-title">Transportadoras (Tenants)</h2>
          <p class="card-subtitle">Selecione uma transportadora para inspecionar plano, limites e cobrança.</p>
        </div>
      </div>
      <p-table [value]="filteredTenants" responsiveLayout="scroll">
        <ng-template pTemplate="header">
          <tr>
            <th>Transportadora</th>
            <th>Plano</th>
            <th>Uso (Veículos)</th>
            <th>Cobrança</th>
            <th style="text-align: right">Ação</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-tenant>
          <tr class="tenant-row" (click)="openTenant(tenant)">
            <td>
              <strong>{{ tenant.name }}</strong>
              <div class="muted small mono">{{ tenant.cnpj }}</div>
              <div class="suspended-note" *ngIf="tenant.status === 'suspended'">Acesso suspenso</div>
            </td>
            <td><p-tag [value]="tenant.plan" [severity]="tenant.plan === 'Enterprise' ? 'success' : tenant.plan === 'Pro' ? 'info' : 'secondary'"></p-tag></td>
            <td>
              <div class="cell-stack">
                <span class="mono">{{ tenant.vehiclesUsed }} / {{ tenant.vehiclesLimit }}</span>
                <div class="usage-bar"><div class="usage-fill" [style.width.%]="usagePercent(tenant)"></div></div>
              </div>
            </td>
            <td>
              <p-tag [value]="tenant.billingLabel" [severity]="tenant.billing === 'ok' ? 'success' : tenant.billing === 'pending' ? 'warn' : 'danger'"></p-tag>
            </td>
            <td style="text-align: right"><button pButton pRipple label="Inspecionar" class="p-button-text p-button-sm" (click)="openTenant(tenant); $event.stopPropagation()"></button></td>
          </tr>
        </ng-template>
      </p-table>
      <p class="table-footer">Exibindo {{ filteredTenants.length }} de {{ tenants.length }} tenants filtrados (128 no total)</p>
    </article>

    <article class="card-container">
      <h2 class="card-title">Auditoria global e eventos recentes</h2>
      <div class="activity-list">
        <div class="activity-item">
          <span class="activity-time mono">19/12/2026 08:42</span>
          <div><strong>Limite de veículos ampliado (45 → 60)</strong><span class="muted small">TAVRI Transportes Ltda · admin&#64;tavri.io</span></div>
        </div>
        <div class="activity-item">
          <span class="activity-time mono">19/12/2026 07:15</span>
          <div><strong>Alerta automático de cobrança enviado</strong><span class="muted small">RotaSegura Mobilidade (8 dias em aberto) · billing-bot</span></div>
        </div>
      </div>
    </article>

    <!-- Tenant detail modal -->
    <p-dialog [(visible)]="tenantVisible" [header]="selectedTenant ? selectedTenant.name : 'Tenant'" [modal]="true" [style]="{ width: '580px' }" [draggable]="false" [resizable]="false">
      <div *ngIf="selectedTenant" class="tenant-detail">
        <div class="tenant-head">
          <div>
            <p class="tenant-code mono">TENANT · {{ selectedTenant.code }}</p>
            <p class="muted small mono">{{ selectedTenant.cnpj }}</p>
            <strong>{{ selectedTenant.plan }} · {{ selectedTenant.status === 'active' ? 'Ativo' : 'Suspenso' }}</strong>
          </div>
          <p-tag [value]="selectedTenant.plan" [severity]="selectedTenant.plan === 'Enterprise' ? 'success' : 'info'"></p-tag>
        </div>

        <h3 class="section-title">Limites e recursos do plano</h3>
        <div class="usage-list">
          <div class="usage-row">
            <div class="usage-head"><span>Veículos cadastrados</span><span class="mono">{{ selectedTenant.vehiclesUsed }} / {{ selectedTenant.vehiclesLimit }}</span></div>
            <div class="usage-bar"><div class="usage-fill" [style.width.%]="usagePercent(selectedTenant)"></div></div>
          </div>
          <div class="usage-row">
            <div class="usage-head"><span>Usuários administrativos</span><span class="mono">{{ selectedTenant.usersUsed }} / {{ selectedTenant.usersLimit }}</span></div>
            <div class="usage-bar"><div class="usage-fill" [style.width.%]="userPercent(selectedTenant)"></div></div>
          </div>
        </div>

        <div class="tenant-billing">
          <div>
            <span class="billing-label">Assinatura mensal</span>
            <strong class="mono">{{ brl(selectedTenant.mrr) }}</strong>
          </div>
          <div>
            <span class="billing-label">Próximo vencimento</span>
            <strong class="mono">{{ selectedTenant.dueDate }}</strong>
          </div>
        </div>

        <div class="detail-audit-head">
          <h3 class="section-title">Auditoria global e eventos recentes</h3>
          <button type="button" class="link-btn" (click)="openAudit()">Ver histórico completo</button>
        </div>
        <div class="timeline">
          <div class="timeline-item"><div class="timeline-marker"></div><div class="timeline-content"><span class="event-time mono">19/12/2026 08:42</span><strong>Limite de veículos ampliado (45 → 60) para {{ selectedTenant.name }}</strong><span class="muted small">admin&#64;tavri.io</span></div></div>
          <div class="timeline-item"><div class="timeline-marker"></div><div class="timeline-content"><span class="event-time mono">18/12/2026 16:20</span><strong>Plano confirmado como {{ selectedTenant.plan }}</strong><span class="muted small">Operação comercial</span></div></div>
        </div>

        <div class="dialog-actions tenant-actions">
          <button pButton pRipple label="Ajustar plano e limites" icon="pi pi-sliders-h" class="p-button-secondary" (click)="openAdjustModal()"></button>
          <button *ngIf="selectedTenant.status === 'active'" pButton pRipple label="Suspender acesso do tenant" icon="pi pi-ban" class="p-button-danger p-button-outlined" (click)="openSuspendModal()"></button>
          <button *ngIf="selectedTenant.status === 'suspended'" pButton pRipple label="Reativar acesso do tenant" icon="pi pi-check-circle" class="p-button-success" (click)="reactivateTenant()"></button>
          <button pButton pRipple label="Fechar" class="p-button-text" (click)="tenantVisible = false"></button>
        </div>
      </div>
    </p-dialog>

    <!-- Provision tenant modal -->
    <p-dialog [(visible)]="provisionVisible" header="Provisionar nova transportadora" [modal]="true" [style]="{ width: '520px' }" [draggable]="false" [resizable]="false">
      <div class="form-dialog">
        <div class="form-field"><label>Razão social <span class="required">*</span></label><input name="tenantName" type="text" pInputText [(ngModel)]="newTenant.name" placeholder="Ex.: Frota Urbana Metropolitana Ltda" /></div>
        <div class="form-field"><label>CNPJ <span class="required">*</span></label><input name="tenantCnpj" type="text" pInputText [(ngModel)]="newTenant.cnpj" placeholder="00.000.000/0001-00" /></div>
        <div class="form-grid">
          <div class="form-field"><label>Plano inicial</label><select name="tenantPlan" [(ngModel)]="newTenant.plan"><option value="Pro">Pro</option><option value="Enterprise">Enterprise</option><option value="Starter">Starter</option></select></div>
          <div class="form-field"><label>Limite de veículos</label><input name="tenantVehicles" type="number" pInputText [(ngModel)]="newTenant.vehiclesLimit" /></div>
          <div class="form-field"><label>Limite de usuários</label><input name="tenantUsers" type="number" pInputText [(ngModel)]="newTenant.usersLimit" /></div>
        </div>
        <div class="dialog-actions">
          <button pButton pRipple label="Cancelar" class="p-button-secondary" (click)="provisionVisible = false"></button>
          <button pButton pRipple label="Criar tenant" class="p-button-primary" [disabled]="!newTenant.name.trim() || !newTenant.cnpj.trim()" (click)="createTenant()"></button>
        </div>
      </div>
    </p-dialog>

    <!-- Adjust plan modal -->
    <p-dialog [(visible)]="adjustVisible" header="Ajustar plano e limites" [modal]="true" [style]="{ width: '480px' }" [draggable]="false" [resizable]="false">
      <div class="form-dialog" *ngIf="selectedTenant">
        <div class="form-field"><label>Plano</label><select name="adjustPlan" [(ngModel)]="adjustForm.plan"><option value="Enterprise">Enterprise</option><option value="Pro">Pro</option><option value="Starter">Starter</option></select></div>
        <div class="form-grid">
          <div class="form-field"><label>Limite de veículos</label><input name="adjustVehicles" type="number" pInputText [(ngModel)]="adjustForm.vehiclesLimit" /></div>
          <div class="form-field"><label>Limite de usuários</label><input name="adjustUsers" type="number" pInputText [(ngModel)]="adjustForm.usersLimit" /></div>
        </div>
        <div class="dialog-actions">
          <button pButton pRipple label="Cancelar" class="p-button-secondary" (click)="adjustVisible = false"></button>
          <button pButton pRipple label="Salvar alterações" class="p-button-primary" (click)="saveAdjust()"></button>
        </div>
      </div>
    </p-dialog>

    <!-- Suspend modal -->
    <p-dialog [(visible)]="suspendVisible" header="Confirmar suspensão do tenant" [modal]="true" [style]="{ width: '460px' }" [draggable]="false" [resizable]="false">
      <div *ngIf="selectedTenant" class="suspend-body">
        <p>Ao suspender <strong>{{ selectedTenant.name }}</strong>, todos os usuários desta transportadora perderão acesso imediato ao sistema até a reativação.</p>
        <div class="dialog-actions">
          <button pButton pRipple label="Cancelar" class="p-button-secondary" (click)="suspendVisible = false"></button>
          <button pButton pRipple label="Confirmar suspensão" class="p-button-danger" (click)="confirmSuspend()"></button>
        </div>
      </div>
    </p-dialog>
  `,
  styles: [`
    :host { display: block; }
    .usage-bar { height: 6px; border-radius: 999px; background: var(--surface-container); overflow: hidden; min-width: 90px; }
    .usage-fill { height: 100%; border-radius: 999px; background: var(--tavri-color-secondary); }
    .activity-list { display: flex; flex-direction: column; gap: 0; }
    .activity-item { display: flex; gap: 14px; padding: 10px 0; border-bottom: 1px solid var(--surface-border); }
    .activity-item:last-child { border-bottom: none; }
    .activity-time { color: var(--text-color-secondary); white-space: nowrap; }
    .activity-item div { display: flex; flex-direction: column; gap: 1px; }
    .activity-item strong { font-size: 12px; font-weight: 600; color: var(--text-color); }
    .tenant-row { cursor: pointer; }
    .suspended-note { margin-top: 3px; font-size: 10px; font-weight: 600; color: var(--tavri-on-error-container); }
    .tenant-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 10px; }
    .tenant-head p { margin: 0 0 4px; }
    .tenant-code { color: var(--tavri-color-secondary); font-size: 10px !important; letter-spacing: 0.04em; }
    .tenant-head strong { font-size: 13px; }
    .section-title { margin: 14px 0 8px; font-size: 12px; font-weight: 700; color: var(--text-color); }
    .detail-audit-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
    .detail-audit-head .section-title { margin-bottom: 8px; }
    .link-btn { border: none; background: transparent; padding: 0; font-family: var(--font-family); font-size: 11px; font-weight: 600; color: var(--tavri-color-secondary); cursor: pointer; }
    .link-btn:hover { text-decoration: underline; color: var(--tavri-color-primary); }
    .tenant-billing { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 14px; padding: 12px; border: 1px solid var(--surface-border); border-radius: var(--border-radius); background: var(--tavri-color-surface-container-low); }
    .tenant-billing div { display: flex; flex-direction: column; gap: 3px; }
    .billing-label { font-size: 11px; color: var(--text-color-secondary); }
    .tenant-billing strong { font-size: 13px; font-weight: 600; color: var(--text-color); }
    .usage-list { display: flex; flex-direction: column; gap: 12px; }
    .usage-head { display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 5px; }
    .timeline { display: flex; flex-direction: column; }
    .timeline-item { display: flex; gap: 10px; position: relative; padding-bottom: 12px; }
    .timeline-item:not(:last-child)::before { content: ''; position: absolute; left: 4px; top: 12px; bottom: 0; width: 1px; background: var(--surface-border); }
    .timeline-marker { width: 9px; height: 9px; border-radius: 50%; background: var(--tavri-color-accent); margin-top: 4px; flex-shrink: 0; }
    .timeline-content { display: flex; flex-direction: column; gap: 1px; }
    .event-time { font-size: 11px; color: var(--text-color-secondary); }
    .timeline-content strong { font-size: 12px; font-weight: 600; color: var(--text-color); }
    .tenant-actions { flex-wrap: wrap; justify-content: flex-end; }
    .form-dialog { display: flex; flex-direction: column; }
    .form-dialog input, .form-dialog select { width: 100%; box-sizing: border-box; height: 38px; border: 1px solid var(--surface-border); border-radius: var(--border-radius-md); font-family: var(--font-family); font-size: 12px; padding: 0 10px; outline: none; }
    .form-dialog input:focus, .form-dialog select:focus { border-color: var(--tavri-color-primary); box-shadow: 0 0 0 3px rgba(43,58,74,0.1); }
    .suspend-body p { margin: 0; font-size: 12px; line-height: 1.6; color: var(--text-color); }
  `]
})
export class GlobalDashboardComponent {
  private router = inject(Router);
  searchQuery = '';
  selectedPlan = 'all';
  successMessage = '';

  tenantVisible = false;
  provisionVisible = false;
  adjustVisible = false;
  suspendVisible = false;
  selectedTenant: SaasTenant | null = null;
  newTenant = { name: '', cnpj: '', plan: 'Pro' as SaasTenant['plan'], vehiclesLimit: 30, usersLimit: 15 };
  adjustForm = { plan: 'Enterprise' as SaasTenant['plan'], vehiclesLimit: 60, usersLimit: 40 };
  private nextTenantNumber = 5;

  tenants: SaasTenant[] = [
    { id: '1', code: 'TNT-001', name: 'TAVRI Transportes Ltda', cnpj: '12.345.678/0001-90', plan: 'Enterprise', vehiclesUsed: 48, vehiclesLimit: 60, usersUsed: 24, usersLimit: 30, mrr: 3890, dueDate: '05/01/2027', billing: 'ok', billingLabel: 'Em dia', status: 'active' },
    { id: '2', code: 'TNT-002', name: 'TransCorp Paulista S.A.', cnpj: '45.812.904/0001-12', plan: 'Pro', vehiclesUsed: 29, vehiclesLimit: 30, usersUsed: 14, usersLimit: 15, mrr: 1890, dueDate: '22/12/2026', billing: 'pending', billingLabel: 'Fatura pendente', status: 'active' },
    { id: '3', code: 'TNT-003', name: 'Expresso Sul Fretamento', cnpj: '78.201.334/0001-55', plan: 'Enterprise', vehiclesUsed: 74, vehiclesLimit: 100, usersUsed: 32, usersLimit: 40, mrr: 3890, dueDate: '10/01/2027', billing: 'ok', billingLabel: 'Em dia', status: 'active' },
    { id: '4', code: 'TNT-004', name: 'RotaSegura Mobilidade', cnpj: '31.094.112/0001-08', plan: 'Starter', vehiclesUsed: 11, vehiclesLimit: 15, usersUsed: 6, usersLimit: 8, mrr: 790, dueDate: '11/12/2026', billing: 'overdue', billingLabel: 'Vencida (8d)', status: 'active' }
  ];

  planOptions = [
    { label: 'Todos os planos', value: 'all' },
    { label: 'Enterprise', value: 'Enterprise' },
    { label: 'Pro', value: 'Pro' },
    { label: 'Starter', value: 'Starter' }
  ];

  get filteredTenants(): SaasTenant[] {
    const query = this.searchQuery.trim().toLowerCase();
    return this.tenants.filter(t => {
      if (query && !`${t.name} ${t.cnpj}`.toLowerCase().includes(query)) return false;
      if (this.selectedPlan !== 'all' && t.plan !== this.selectedPlan) return false;
      return true;
    });
  }

  brl(value: number): string {
    return 'R$ ' + value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  usagePercent(t: SaasTenant): number {
    return Math.min(100, Math.round((t.vehiclesUsed / t.vehiclesLimit) * 100));
  }

  userPercent(t: SaasTenant): number {
    return Math.min(100, Math.round((t.usersUsed / t.usersLimit) * 100));
  }

  notify(message: string) {
    this.successMessage = message;
    setTimeout(() => { if (this.successMessage === message) this.successMessage = ''; }, 4500);
  }

  clearFilters() {
    this.searchQuery = '';
    this.selectedPlan = 'all';
  }

  openTenant(t: SaasTenant) {
    this.selectedTenant = t;
    this.tenantVisible = true;
  }

  openProvisionModal() {
    this.newTenant = { name: '', cnpj: '', plan: 'Pro', vehiclesLimit: 30, usersLimit: 15 };
    this.provisionVisible = true;
  }

  createTenant() {
    if (!this.newTenant.name.trim() || !this.newTenant.cnpj.trim()) return;
    const planMrr: Record<SaasTenant['plan'], number> = { Starter: 790, Pro: 1890, Enterprise: 3890 };
    const code = `TNT-${String(this.nextTenantNumber++).padStart(3, '0')}`;
    this.tenants = [{
      id: String(Date.now()),
      code,
      name: this.newTenant.name.trim(),
      cnpj: this.newTenant.cnpj.trim(),
      plan: this.newTenant.plan,
      vehiclesUsed: 0,
      vehiclesLimit: Number(this.newTenant.vehiclesLimit) || 30,
      usersUsed: 0,
      usersLimit: Number(this.newTenant.usersLimit) || 15,
      mrr: planMrr[this.newTenant.plan],
      dueDate: '05/01/2027',
      billing: 'ok',
      billingLabel: 'Em dia',
      status: 'active'
    }, ...this.tenants];
    this.provisionVisible = false;
    this.notify('Nova transportadora provisionada com sucesso.');
  }

  openAdjustModal() {
    if (!this.selectedTenant) return;
    this.adjustForm = { plan: this.selectedTenant.plan, vehiclesLimit: this.selectedTenant.vehiclesLimit, usersLimit: this.selectedTenant.usersLimit };
    this.adjustVisible = true;
  }

  saveAdjust() {
    if (!this.selectedTenant) return;
    const planMrr: Record<SaasTenant['plan'], number> = { Starter: 790, Pro: 1890, Enterprise: 3890 };
    this.selectedTenant.plan = this.adjustForm.plan;
    this.selectedTenant.mrr = planMrr[this.adjustForm.plan];
    this.selectedTenant.vehiclesLimit = Number(this.adjustForm.vehiclesLimit) || this.selectedTenant.vehiclesLimit;
    this.selectedTenant.usersLimit = Number(this.adjustForm.usersLimit) || this.selectedTenant.usersLimit;
    this.tenants = [...this.tenants];
    this.adjustVisible = false;
    this.notify(`Limites e plano atualizados para ${this.selectedTenant.name}.`);
  }

  openSuspendModal() {
    if (!this.selectedTenant) return;
    this.suspendVisible = true;
  }

  confirmSuspend() {
    if (!this.selectedTenant) return;
    this.selectedTenant.status = 'suspended';
    this.tenants = [...this.tenants];
    this.suspendVisible = false;
    this.tenantVisible = false;
    this.notify(`Acesso suspenso para ${this.selectedTenant.name}.`);
  }

  reactivateTenant() {
    if (!this.selectedTenant) return;
    this.selectedTenant.status = 'active';
    this.tenants = [...this.tenants];
    this.tenantVisible = false;
    this.notify(`Acesso reativado para ${this.selectedTenant.name}.`);
  }

  openAudit() {
    const tenantName = this.selectedTenant?.name;
    this.tenantVisible = false;
    this.router.navigate(['/saas/auditoria'], { queryParams: tenantName ? { q: tenantName } : {} });
  }

  exportBase() {
    downloadCsv('base_tenants.csv', ['Transportadora', 'CNPJ', 'Plano', 'Uso veículos', 'Limite veículos', 'Cobrança', 'Status'],
      this.filteredTenants.map(t => [t.name, t.cnpj, t.plan, t.vehiclesUsed, t.vehiclesLimit, t.billingLabel, t.status === 'active' ? 'Ativo' : 'Suspenso']));
    this.notify('Base de 128 transportadoras exportada em CSV.');
  }
}
