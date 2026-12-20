import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { DropdownModule } from 'primeng/dropdown';
import { DialogModule } from 'primeng/dialog';
import { TextareaModule } from 'primeng/textarea';

interface TicketHistoryEvent {
  dateTime: string;
  author: string;
  action: string;
  note: string;
  kind: 'open' | 'status' | 'comment' | 'resolve';
}

interface SupportTicket {
  id: string;
  tenant: string;
  subject: string;
  description: string;
  priority: 'critical' | 'high' | 'medium';
  openedAt: string;
  status: 'open' | 'in_progress' | 'resolved';
  owner: string;
  history: TicketHistoryEvent[];
}

@Component({
  selector: 'app-saas-support',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, TableModule, TagModule, DropdownModule, DialogModule, TextareaModule],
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
          <tr class="ticket-row" (click)="openTicket(t)">
            <td><strong class="mono">{{ t.id }}</strong></td>
            <td><strong>{{ t.tenant }}</strong></td>
            <td>
              <span class="ticket-subject">{{ t.subject }}</span>
              <div class="muted small">Responsável: {{ t.owner }} · {{ t.history.length }} evento(s)</div>
            </td>
            <td><p-tag [value]="priorityLabel(t.priority)" [severity]="t.priority === 'critical' ? 'danger' : t.priority === 'high' ? 'warn' : 'info'"></p-tag></td>
            <td class="mono">{{ t.openedAt }}</td>
            <td><p-tag [value]="statusLabel(t.status)" [severity]="t.status === 'resolved' ? 'success' : t.status === 'in_progress' ? 'info' : 'danger'"></p-tag></td>
            <td style="text-align: right">
              <button *ngIf="t.status === 'open'" pButton pRipple label="Iniciar atendimento" class="p-button-text p-button-sm" (click)="openTicketFromAction(t, $event)"></button>
              <button *ngIf="t.status === 'in_progress'" pButton pRipple label="Continuar atendimento" class="p-button-text p-button-sm" (click)="openTicket(t, $event)"></button>
              <button *ngIf="t.status === 'resolved'" pButton pRipple label="Ver histórico" class="p-button-text p-button-sm" (click)="openTicket(t, $event)"></button>
            </td>
          </tr>
        </ng-template>
      </p-table>
    </article>

    <p-dialog [(visible)]="ticketDialogVisible" [header]="selectedTicket ? selectedTicket.id + ' · ' + selectedTicket.subject : 'Chamado'" [modal]="true" [style]="{ width: '680px' }" [draggable]="false" [resizable]="false" (onHide)="onDialogHide()">
      <div *ngIf="selectedTicket" class="ticket-modal">
        <div class="ticket-meta">
          <div class="meta-item">
            <span class="meta-label">Transportadora</span>
            <strong>{{ selectedTicket.tenant }}</strong>
          </div>
          <div class="meta-item">
            <span class="meta-label">Prioridade</span>
            <p-tag [value]="priorityLabel(selectedTicket.priority)" [severity]="selectedTicket.priority === 'critical' ? 'danger' : selectedTicket.priority === 'high' ? 'warn' : 'info'"></p-tag>
          </div>
          <div class="meta-item">
            <span class="meta-label">Abertura</span>
            <span class="mono">{{ selectedTicket.openedAt }}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Status</span>
            <p-tag [value]="statusLabel(selectedTicket.status)" [severity]="selectedTicket.status === 'resolved' ? 'success' : selectedTicket.status === 'in_progress' ? 'info' : 'danger'"></p-tag>
          </div>
          <div class="meta-item">
            <span class="meta-label">Responsável</span>
            <span>{{ selectedTicket.owner }}</span>
          </div>
        </div>

        <div class="problem-box">
          <h3>Problema relatado</h3>
          <p>{{ selectedTicket.description }}</p>
        </div>

        <div class="ticket-status-actions" *ngIf="selectedTicket.status !== 'resolved'">
          <button *ngIf="selectedTicket.status === 'open'" pButton pRipple label="Iniciar atendimento" icon="pi pi-play" class="p-button-primary p-button-sm" (click)="startService()"></button>
          <button *ngIf="selectedTicket.status === 'in_progress'" pButton pRipple label="Resolver chamado" icon="pi pi-check-circle" class="p-button-success p-button-sm" (click)="resolveTicket()"></button>
        </div>

        <div class="history-section">
          <div class="history-head">
            <h3>Linha de acontecimentos</h3>
            <span class="muted small">{{ selectedTicket.history.length }} evento(s) no histórico</span>
          </div>
          <div class="ticket-timeline">
            @for (event of selectedTicket.history; track $index) {
              <div class="history-item">
                <div class="history-dot" [class.open]="event.kind === 'open'" [class.resolve]="event.kind === 'resolve'" [class.comment]="event.kind === 'comment'"></div>
                <div class="history-content">
                  <div class="history-top">
                    <strong>{{ event.action }}</strong>
                    <span class="mono history-time">{{ event.dateTime }}</span>
                  </div>
                  <p>{{ event.note }}</p>
                  <span class="history-author">Por {{ event.author }}</span>
                </div>
              </div>
            }
          </div>
        </div>

        <div class="compose-section" *ngIf="selectedTicket.status !== 'resolved'">
          <label for="ticket-entry">Descrever problema / andamento do atendimento</label>
          <textarea id="ticket-entry" name="ticketEntry" rows="3" pTextarea [(ngModel)]="ticketEntry" placeholder="Digite o diagnóstico, o problema relatado ou a atualização do atendimento..."></textarea>
          <div class="compose-actions">
            <button pButton pRipple label="Fechar" class="p-button-secondary p-button-sm" (click)="closeTicket()"></button>
            <button pButton pRipple label="Registrar no histórico" icon="pi pi-send" class="p-button-primary p-button-sm" [disabled]="!ticketEntry.trim()" (click)="addEntry()"></button>
          </div>
        </div>

        <div class="resolved-box" *ngIf="selectedTicket.status === 'resolved'">
          <div class="resolved-info">
            <span class="material-symbols-outlined">task_alt</span>
            <span>Chamado resolvido. Consulte a linha de acontecimentos acima.</span>
          </div>
          <div class="resolved-actions">
            <button pButton pRipple label="Fechar" class="p-button-secondary p-button-sm" (click)="closeTicket()"></button>
            <button pButton pRipple label="Reabrir chamado" icon="pi pi-refresh" class="p-button-secondary p-button-sm" (click)="reopenTicket()"></button>
          </div>
        </div>
      </div>
    </p-dialog>
  `,
  styles: [`
    :host { display: block; }
    .ticket-row { cursor: pointer; }
    .ticket-subject { font-weight: 600; color: var(--text-color); }
    .ticket-modal { display: flex; flex-direction: column; gap: 16px; }
    .ticket-meta {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 12px;
      padding: 12px;
      border: 1px solid var(--surface-border);
      border-radius: var(--border-radius-md);
      background: var(--tavri-color-surface-container-low);
    }
    .meta-item { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; min-width: 0; }
    .meta-label { font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-color-secondary); }
    .meta-item strong { font-size: 12px; font-weight: 600; color: var(--text-color); }
    .meta-item .mono { font-family: var(--tavri-font-mono); font-size: 11px; color: var(--text-color); }
    .problem-box { padding: 12px 14px; border: 1px solid var(--surface-border); border-radius: var(--border-radius-md); background: var(--surface-card); }
    .problem-box h3, .history-head h3 { margin: 0 0 5px; font-size: 12px; font-weight: 700; color: var(--text-color); }
    .problem-box p { margin: 0; font-size: 12px; line-height: 1.55; color: var(--text-color-secondary); }
    .ticket-status-actions { display: flex; align-items: center; gap: 8px; }
    .history-section { display: flex; flex-direction: column; gap: 8px; }
    .history-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
    .history-head h3 { margin: 0; }
    .ticket-timeline { display: flex; flex-direction: column; }
    .history-item { display: flex; align-items: flex-start; gap: 12px; position: relative; padding-bottom: 14px; }
    .history-item:last-child { padding-bottom: 0; }
    .history-item::before {
      content: '';
      position: absolute;
      left: 4px;
      top: 12px;
      bottom: -2px;
      width: 1px;
      background: var(--surface-border);
    }
    .history-item:last-child::before { display: none; }
    .history-dot {
      width: 9px; height: 9px; margin-top: 4px; border-radius: 50%; flex-shrink: 0;
      background: var(--tavri-color-secondary); border: 2px solid var(--surface-card); box-shadow: 0 0 0 1px var(--surface-border);
      position: relative; z-index: 1;
    }
    .history-dot.open { background: var(--tavri-color-error); }
    .history-dot.resolve { background: var(--tavri-color-success); }
    .history-dot.comment { background: var(--tavri-color-primary); }
    .history-content { flex: 1; min-width: 0; }
    .history-top { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
    .history-top strong { font-size: 12px; font-weight: 600; color: var(--text-color); }
    .history-time { font-size: 10px !important; color: var(--text-color-secondary) !important; white-space: nowrap; }
    .history-content p { margin: 2px 0 3px; font-size: 12px; line-height: 1.5; color: var(--text-color-secondary); white-space: pre-wrap; }
    .history-author { font-size: 10px; color: var(--text-color-secondary); opacity: 0.8; }
    .compose-section { display: flex; flex-direction: column; gap: 7px; padding-top: 12px; border-top: 1px solid var(--surface-border); }
    .compose-section label { font-size: 12px; font-weight: 600; color: var(--text-color); }
    .compose-section textarea { width: 100%; box-sizing: border-box; font-family: var(--font-family); font-size: 12px; resize: vertical; }
    .compose-actions { display: flex; align-items: center; justify-content: flex-end; gap: 8px; }
    .resolved-box { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px; border: 1px solid var(--surface-border); border-radius: var(--border-radius-md); background: var(--tavri-success-container); }
    .resolved-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
    .resolved-info { display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 500; color: var(--tavri-on-success-container); }
    .resolved-info .material-symbols-outlined { font-size: 18px; }
    @media (max-width: 640px) {
      .ticket-meta { grid-template-columns: 1fr 1fr; }
      .resolved-box { flex-direction: column; align-items: flex-start; }
      .compose-actions, .resolved-actions { flex-wrap: wrap; }
    }
  `]
})
export class SaasSupportComponent {
  selectedStatus = 'all';
  successMessage = '';
  ticketDialogVisible = false;
  selectedTicket: SupportTicket | null = null;
  ticketEntry = '';
  private successTimer?: ReturnType<typeof setTimeout>;

  tickets: SupportTicket[] = [
    {
      id: 'SUP-2041',
      tenant: 'Expresso Sul Fretamento',
      subject: 'Limite de frota atingido (74/100 veículos)',
      description: 'A transportadora informa que atingiu o limite de 100 veículos do plano Enterprise e não consegue cadastrar novos veículos para a operação de dezembro.',
      priority: 'critical',
      openedAt: '19/12/2026 08:20',
      status: 'open',
      owner: 'Nível 2 · Infra',
      history: [
        { dateTime: '19/12/2026 08:20', author: 'Expresso Sul Fretamento', action: 'Chamado aberto', note: 'Limite de frota atingido (74/100 veículos) reportado pelo administrador do tenant.', kind: 'open' },
        { dateTime: '19/12/2026 08:25', author: 'billing-bot', action: 'Triagem automática', note: 'Prioridade classificada como crítica — SLA de primeira resposta em 2h.', kind: 'status' }
      ]
    },
    {
      id: 'SUP-2040',
      tenant: 'TransCorp Paulista S.A.',
      subject: 'Falha na autenticação SSO Microsoft Entra',
      description: 'Usuários da TransCorp Paulista não conseguem autenticar via SSO Microsoft Entra desde a atualização das políticas de acesso do tenant.',
      priority: 'critical',
      openedAt: '19/12/2026 07:45',
      status: 'in_progress',
      owner: 'Nível 2 · Segurança',
      history: [
        { dateTime: '19/12/2026 07:45', author: 'TransCorp Paulista S.A.', action: 'Chamado aberto', note: 'Falha na autenticação SSO Microsoft Entra reportada por múltiplos usuários.', kind: 'open' },
        { dateTime: '19/12/2026 08:05', author: 'admin@tavri.io', action: 'Atendimento iniciado', note: 'Chamado assumido pelo time de segurança para análise dos logs de identidade.', kind: 'status' },
        { dateTime: '19/12/2026 08:35', author: 'admin@tavri.io', action: 'Diagnóstico registrado', note: 'Validando metadados SAML e permissões do aplicativo no Entra ID.', kind: 'comment' }
      ]
    },
    {
      id: 'SUP-2038',
      tenant: 'TAVRI Transportes Ltda',
      subject: 'Solicitação de ampliação de usuários',
      description: 'A transportadora solicitou ampliação do limite de usuários administrativos de 30 para 40 para acomodar a nova filial.',
      priority: 'medium',
      openedAt: '18/12/2026 16:10',
      status: 'resolved',
      owner: 'Nível 1 · Atendimento',
      history: [
        { dateTime: '18/12/2026 16:10', author: 'TAVRI Transportes Ltda', action: 'Chamado aberto', note: 'Solicitação de ampliação de usuários administrativos de 30 para 40.', kind: 'open' },
        { dateTime: '18/12/2026 16:25', author: 'admin@tavri.io', action: 'Atendimento iniciado', note: 'Solicitação encaminhada para validação comercial.', kind: 'status' },
        { dateTime: '18/12/2026 17:10', author: 'admin@tavri.io', action: 'Chamado resolvido', note: 'Ampliação aprovada e limite atualizado para 40 usuários administrativos.', kind: 'resolve' }
      ]
    }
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

  openTicket(ticket: SupportTicket, event?: Event): void {
    event?.stopPropagation();
    this.selectedTicket = ticket;
    this.ticketEntry = '';
    this.ticketDialogVisible = true;
  }

  openTicketFromAction(ticket: SupportTicket, event: Event): void {
    event.stopPropagation();
    this.selectedTicket = ticket;
    this.ticketEntry = '';
    if (ticket.status === 'open') {
      this.startService(false);
    }
    this.ticketDialogVisible = true;
  }

  onDialogHide(): void {
    this.selectedTicket = null;
    this.ticketEntry = '';
  }

  closeTicket(): void {
    this.ticketDialogVisible = false;
    this.selectedTicket = null;
    this.ticketEntry = '';
  }

  startService(showFeedback = true): void {
    if (!this.selectedTicket || this.selectedTicket.status !== 'open') {
      return;
    }
    this.selectedTicket.status = 'in_progress';
    this.selectedTicket.history.push({
      dateTime: this.nowLabel(),
      author: 'admin@tavri.io',
      action: 'Atendimento iniciado',
      note: 'Chamado assumido pelo time de suporte e colocado em atendimento.',
      kind: 'status'
    });
    this.tickets = [...this.tickets];
    if (showFeedback) {
      this.notify(`Atendimento do chamado ${this.selectedTicket.id} iniciado.`);
    }
  }

  addEntry(): void {
    if (!this.selectedTicket || !this.ticketEntry.trim()) {
      return;
    }
    const note = this.ticketEntry.trim();
    const wasOpen = this.selectedTicket.status === 'open';
    if (wasOpen) {
      this.selectedTicket.status = 'in_progress';
    }
    this.selectedTicket.history.push({
      dateTime: this.nowLabel(),
      author: 'admin@tavri.io',
      action: wasOpen ? 'Problema descrito e atendimento iniciado' : 'Andamento registrado',
      note,
      kind: 'comment'
    });
    this.tickets = [...this.tickets];
    this.ticketEntry = '';
    this.notify(`Histórico do chamado ${this.selectedTicket.id} atualizado.`);
  }

  resolveTicket(): void {
    if (!this.selectedTicket || this.selectedTicket.status === 'resolved') {
      return;
    }
    const resolution = this.ticketEntry.trim() || 'Solução aplicada e chamado encerrado pelo time de suporte.';
    this.selectedTicket.status = 'resolved';
    this.selectedTicket.history.push({
      dateTime: this.nowLabel(),
      author: 'admin@tavri.io',
      action: 'Chamado resolvido',
      note: resolution,
      kind: 'resolve'
    });
    this.ticketEntry = '';
    this.tickets = [...this.tickets];
    this.notify(`Chamado ${this.selectedTicket.id} resolvido.`);
  }

  reopenTicket(): void {
    if (!this.selectedTicket) {
      return;
    }
    this.selectedTicket.status = 'in_progress';
    this.selectedTicket.history.push({
      dateTime: this.nowLabel(),
      author: 'admin@tavri.io',
      action: 'Chamado reaberto',
      note: 'Chamado reaberto para continuidade do atendimento técnico.',
      kind: 'status'
    });
    this.tickets = [...this.tickets];
    this.notify(`Chamado ${this.selectedTicket.id} reaberto.`);
  }

  private nowLabel(): string {
    const now = new Date();
    return `${now.toLocaleDateString('pt-BR')} ${now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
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
