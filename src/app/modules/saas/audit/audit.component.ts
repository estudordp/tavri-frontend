import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { InputTextModule } from 'primeng/inputtext';
import { downloadCsv } from '../../../core/utils/csv';

interface AuditEvent {
  dateTime: string;
  actor: string;
  tenant: string;
  action: string;
  entity: string;
  status: 'success' | 'error';
}

@Component({
  selector: 'app-audit',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, TableModule, TagModule, InputTextModule],
  template: `
    <section class="page-header">
      <div>
        <h1 class="page-title">Auditoria Global</h1>
        <p class="page-subtitle">Registro imutável de alterações administrativas, provisionamentos e suspensões.</p>
      </div>
      <div class="header-actions">
        <button pButton pRipple label="Exportar logs" icon="pi pi-download" class="p-button-secondary" (click)="exportLogs()"></button>
      </div>
    </section>

    <div class="success-banner" *ngIf="successMessage">
      <span class="material-symbols-outlined">check_circle</span>
      <span>{{ successMessage }}</span>
    </div>

    <section class="filters-bar">
      <div class="filter-group">
        <span class="material-symbols-outlined search-icon">search</span>
        <input type="search" pInputText placeholder="Buscar ator, tenant ou ação..." [(ngModel)]="searchQuery" class="filter-input" aria-label="Buscar logs">
      </div>
    </section>

    <article class="card-container">
      <h2 class="card-title">Atividades recentes</h2>
      <p-table [value]="filteredLogs" responsiveLayout="scroll">
        <ng-template pTemplate="header">
          <tr><th>Data/hora</th><th>Ator</th><th>Tenant</th><th>Ação</th><th>Entidade</th><th>Status</th></tr>
        </ng-template>
        <ng-template pTemplate="body" let-log>
          <tr>
            <td class="mono">{{ log.dateTime }}</td>
            <td>{{ log.actor }}</td>
            <td>{{ log.tenant }}</td>
            <td>{{ log.action }}</td>
            <td>{{ log.entity }}</td>
            <td><p-tag [value]="log.status === 'success' ? 'Sucesso' : 'Erro'" [severity]="log.status === 'success' ? 'success' : 'danger'"></p-tag></td>
          </tr>
        </ng-template>
      </p-table>
    </article>
  `,
  styles: [`:host { display: block; }`]
})
export class AuditComponent implements OnInit {
  searchQuery = '';
  successMessage = '';
  private successTimer?: ReturnType<typeof setTimeout>;

  constructor(private route: ActivatedRoute) {}

  logs: AuditEvent[] = [
    { dateTime: '19/12/2026 08:42', actor: 'admin@tavri.io', tenant: 'TAVRI Transportes Ltda', action: 'Limite de veículos ampliado (45 → 60)', entity: 'Plano Enterprise', status: 'success' },
    { dateTime: '19/12/2026 07:15', actor: 'billing-bot', tenant: 'RotaSegura Mobilidade', action: 'Alerta automático de cobrança enviado (8 dias em aberto)', entity: 'Fatura 11/12/2026', status: 'success' },
    { dateTime: '18/12/2026 16:20', actor: 'admin@tavri.io', tenant: 'TransCorp Paulista S.A.', action: 'Tentativa de login SSO falhou', entity: 'Autenticação', status: 'error' },
    { dateTime: '18/12/2026 11:05', actor: 'camila.ferreira@tavri.com.br', tenant: 'TAVRI Transportes Ltda', action: 'Atualizou escala de motoristas', entity: 'Filial SP Capital', status: 'success' },
    { dateTime: '18/12/2026 09:30', actor: 'admin@tavri.io', tenant: 'Expresso Sul Fretamento', action: 'Aprovou ampliação de limites', entity: 'Frota / veículos', status: 'success' }
  ];

  ngOnInit(): void {
    const query = this.route.snapshot.queryParamMap.get('q');
    if (query) {
      this.searchQuery = query;
    }
  }

  get filteredLogs(): AuditEvent[] {
    const q = this.searchQuery.trim().toLowerCase();
    if (!q) return this.logs;
    return this.logs.filter(l => `${l.actor} ${l.tenant} ${l.action} ${l.entity}`.toLowerCase().includes(q));
  }

  exportLogs() {
    downloadCsv('auditoria_global.csv', ['Data/hora', 'Ator', 'Tenant', 'Ação', 'Entidade', 'Status'],
      this.filteredLogs.map(l => [l.dateTime, l.actor, l.tenant, l.action, l.entity, l.status === 'success' ? 'Sucesso' : 'Erro']));
    this.notify('Logs de auditoria exportados em CSV.');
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
