import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { DropdownModule } from 'primeng/dropdown';

interface SupportTicket {
  id: string;
  tenant: string;
  subject: string;
  priority: 'critical' | 'high' | 'medium';
  openedAt: string;
  status: 'open' | 'in_progress' | 'resolved';
  owner: string;
}

@Component({
  selector: 'app-saas-support',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, TableModule, TagModule, DropdownModule],
  template: `
    <section class="page-header">
      <div>
        <h1 class="page-title">Suporte e Chamados</h1>
        <p class="page-subtitle">Fila de atendimento técnico escalado pelos administradores dos tenants.</p>
      </div>
    </section>

    <div class="success-banner" *ngIf="successMessage">
      <span class="material-symbols-outlined">check_circle</span>
      <span>{{ successMessage }}</span>
    </div>

    <section class="kpi-grid">
      <article class="kpi-card">
        <div class="kpi-icon red"><span class="material-symbols-outlined">support_agent</span></div>
        <div class="kpi-body"><span class="kpi-label">Chamados críticos</span><span class="kpi-value">{{ criticalCount }}</span><span class="kpi-sub">SLA &lt; 2h</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon amber"><span class="material-symbols-outlined">pending_actions</span></div>
        <div class="kpi-body"><span class="kpi-label">Em atendimento</span><span class="kpi-value">{{ inProgressCount }}</span><span class="kpi-sub">Distribuídos ao time de suporte</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon green"><span class="material-symbols-outlined">timer</span></div>
        <div class="kpi-body"><span class="kpi-label">Tempo médio de resposta</span><span class="kpi-value">1h12</span><span class="kpi-sub">Dentro do SLA contratado</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon"><span class="material-symbols-outlined">task_alt</span></div>
        <div class="kpi-body"><span class="kpi-label">Resolvidos na semana</span><span class="kpi-value">18</span><span class="kpi-sub">96% dentro do SLA</span></div>
      </article>
    </section>

    <section class="filters-bar">
      <p-dropdown [options]="statusOptions" [(ngModel)]="selectedStatus" optionLabel="label" optionValue="value" placeholder="Todos os status" [style]="{width:'190px'}" styleClass="tavri-dropdown"></p-dropdown>
      <button pButton pRipple label="Limpar filtros" icon="pi pi-filter-slash" class="p-button-secondary" (click)="selectedStatus = 'all'"></button>
    </section>

    <article class="card-container">
      <p-table [value]="filteredTickets" responsiveLayout="scroll">
        <ng-template pTemplate="header">
          <tr><th>Chamado</th><th>Transportadora</th><th>Assunto</th><th>Prioridade</th><th>Abertura</th><th>Status</th><th style="text-align: right">Ação</th></tr>
        </ng-template>
        <ng-template pTemplate="body" let-t>
          <tr>
            <td><strong class="mono">{{ t.id }}</strong></td>
            <td><strong>{{ t.tenant }}</strong></td>
            <td>{{ t.subject }}<div class="muted small">Responsável: {{ t.owner }}</div></td>
            <td><p-tag [value]="priorityLabel(t.priority)" [severity]="t.priority === 'critical' ? 'danger' : t.priority === 'high' ? 'warn' : 'info'"></p-tag></td>
            <td class="mono">{{ t.openedAt }}</td>
            <td><p-tag [value]="statusLabel(t.status)" [severity]="t.status === 'resolved' ? 'success' : t.status === 'in_progress' ? 'info' : 'danger'"></p-tag></td>
            <td style="text-align: right">
              <button *ngIf="t.status !== 'resolved'" pButton pRipple [label]="t.status === 'open' ? 'Iniciar atendimento' : 'Resolver'" class="p-button-text p-button-sm" (click)="advance(t)"></button>
              <span *ngIf="t.status === 'resolved'" class="muted small">Concluído</span>
            </td>
          </tr>
        </ng-template>
      </p-table>
    </article>
  `,
  styles: [`:host { display: block; }`]
})
export class SaasSupportComponent {
  selectedStatus = 'all';
  successMessage = '';
  private successTimer?: ReturnType<typeof setTimeout>;

  tickets: SupportTicket[] = [
    { id: 'SUP-2041', tenant: 'Expresso Sul Fretamento', subject: 'Limite de frota atingido (74/100 veículos)', priority: 'critical', openedAt: '19/12/2026 08:20', status: 'open', owner: 'Nível 2 · Infra' },
    { id: 'SUP-2040', tenant: 'TransCorp Paulista S.A.', subject: 'Falha na autenticação SSO Microsoft Entra', priority: 'critical', openedAt: '19/12/2026 07:45', status: 'in_progress', owner: 'Nível 2 · Segurança' },
    { id: 'SUP-2038', tenant: 'TAVRI Transportes Ltda', subject: 'Solicitação de ampliação de usuários', priority: 'medium', openedAt: '18/12/2026 16:10', status: 'resolved', owner: 'Nível 1 · Atendimento' }
  ];

  statusOptions = [
    { label: 'Todos os status', value: 'all' },
    { label: 'Aberto', value: 'open' },
    { label: 'Em atendimento', value: 'in_progress' },
    { label: 'Resolvido', value: 'resolved' }
  ];

  get criticalCount(): number {
    return this.tickets.filter(t => t.priority === 'critical' && t.status !== 'resolved').length;
  }

  get inProgressCount(): number {
    return this.tickets.filter(t => t.status !== 'resolved').length;
  }

  get filteredTickets(): SupportTicket[] {
    return this.selectedStatus === 'all' ? this.tickets : this.tickets.filter(t => t.status === this.selectedStatus);
  }

  priorityLabel(p: SupportTicket['priority']): string {
    return { critical: 'Crítica', high: 'Alta', medium: 'Média' }[p];
  }

  statusLabel(s: SupportTicket['status']): string {
    return { open: 'Aberto', in_progress: 'Em atendimento', resolved: 'Resolvido' }[s];
  }

  advance(ticket: SupportTicket) {
    ticket.status = ticket.status === 'open' ? 'in_progress' : 'resolved';
    this.tickets = [...this.tickets];
    this.notify(`Chamado ${ticket.id} atualizado.`);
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
