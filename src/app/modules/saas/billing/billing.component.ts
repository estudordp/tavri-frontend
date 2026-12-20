import { Component } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { downloadCsv } from '../../../core/utils/csv';

interface BillingInvoice {
  tenant: string;
  plan: string;
  value: number;
  dueDate: string;
  status: 'ok' | 'pending' | 'overdue';
  statusLabel: string;
  charged?: boolean;
}

@Component({
  selector: 'app-billing',
  standalone: true,
  imports: [CommonModule, ButtonModule, TableModule, TagModule, CurrencyPipe],
  template: `
    <section class="page-header">
      <div>
        <h1 class="page-title">Status de Cobrança</h1>
        <p class="page-subtitle">Acompanhamento de assinaturas em aberto, inadimplência e tentativas de cobrança.</p>
      </div>
      <div class="header-actions">
        <button pButton pRipple label="Exportar cobrança" icon="pi pi-download" class="p-button-secondary" (click)="exportBilling()"></button>
      </div>
    </section>

    <div class="success-banner" *ngIf="successMessage">
      <span class="material-symbols-outlined">check_circle</span>
      <span>{{ successMessage }}</span>
    </div>

    <section class="kpi-grid">
      <article class="kpi-card">
        <div class="kpi-icon green"><span class="material-symbols-outlined">payments</span></div>
        <div class="kpi-body"><span class="kpi-label">Receita recorrente (MRR)</span><span class="kpi-value">R$ 284.600,00</span><span class="kpi-sub positive">+8,4% vs nov/2026</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon amber"><span class="material-symbols-outlined">schedule</span></div>
        <div class="kpi-body"><span class="kpi-label">Cobranças em aberto</span><span class="kpi-value">R$ 45.120,00</span><span class="kpi-sub">5 tenants em alerta</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon red"><span class="material-symbols-outlined">warning</span></div>
        <div class="kpi-body"><span class="kpi-label">Inadimplência</span><span class="kpi-value">2 tenants</span><span class="kpi-sub">1 vencida há 8 dias</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon"><span class="material-symbols-outlined">verified</span></div>
        <div class="kpi-body"><span class="kpi-label">Adimplentes</span><span class="kpi-value">121</span><span class="kpi-sub">5 em alerta · 2 trial</span></div>
      </article>
    </section>

    <article class="card-container">
      <h2 class="card-title">Assinaturas e faturas</h2>
      <p-table [value]="invoices" responsiveLayout="scroll">
        <ng-template pTemplate="header">
          <tr><th>Tenant</th><th>Plano</th><th>Valor</th><th>Vencimento</th><th>Situação</th><th style="text-align: right">Ação</th></tr>
        </ng-template>
        <ng-template pTemplate="body" let-inv>
          <tr>
            <td><strong>{{ inv.tenant }}</strong></td>
            <td>{{ inv.plan }}</td>
            <td class="mono">{{ inv.value | currency: 'BRL' }}</td>
            <td class="mono">{{ inv.dueDate }}</td>
            <td><p-tag [value]="inv.statusLabel" [severity]="inv.status === 'ok' ? 'success' : inv.status === 'pending' ? 'warn' : 'danger'"></p-tag></td>
            <td style="text-align: right">
              <button pButton pRipple [label]="inv.charged ? 'Cobrar novamente' : 'Cobrar'" icon="pi pi-send" class="p-button-text p-button-sm" (click)="chargeInvoice(inv)"></button>
            </td>
          </tr>
        </ng-template>
      </p-table>
    </article>
  `,
  styles: [`:host { display: block; }`]
})
export class BillingComponent {
  successMessage = '';
  private successTimer?: ReturnType<typeof setTimeout>;

  invoices: BillingInvoice[] = [
    { tenant: 'RotaSegura Mobilidade', plan: 'Starter', value: 790, dueDate: '11/12/2026', status: 'overdue', statusLabel: 'Vencida (8d)' },
    { tenant: 'TransCorp Paulista S.A.', plan: 'Pro', value: 1890, dueDate: '22/12/2026', status: 'pending', statusLabel: 'A vencer' },
    { tenant: 'TAVRI Transportes Ltda', plan: 'Enterprise', value: 3890, dueDate: '05/01/2027', status: 'ok', statusLabel: 'Em dia' },
    { tenant: 'Expresso Sul Fretamento', plan: 'Enterprise', value: 3890, dueDate: '10/01/2027', status: 'ok', statusLabel: 'Em dia' }
  ];

  chargeInvoice(invoice: BillingInvoice): void {
    invoice.charged = true;
    this.invoices = [...this.invoices];
    this.notify(`Cobrança enviada para ${invoice.tenant}.`);
  }

  exportBilling(): void {
    downloadCsv(
      'status_cobranca.csv',
      ['Tenant', 'Plano', 'Valor', 'Vencimento', 'Situação'],
      this.invoices.map(inv => [inv.tenant, inv.plan, inv.value, inv.dueDate, inv.statusLabel])
    );
    this.notify('Relatório de cobrança exportado em CSV.');
  }

  private notify(message: string): void {
    this.successMessage = message;
    if (this.successTimer) {
      clearTimeout(this.successTimer);
    }
    this.successTimer = setTimeout(() => {
      this.successMessage = '';
    }, 4000);
  }
}
