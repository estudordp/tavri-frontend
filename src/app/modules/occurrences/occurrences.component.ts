import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { TextareaModule } from 'primeng/textarea';
import { downloadCsv } from '../../core/utils/csv';

interface OccurrenceComment {
  time: string;
  author: string;
  text: string;
}

interface Occurrence {
  protocol: string;
  openedAt: string;
  title: string;
  lineInfo: string;
  company: string;
  contract: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  owner: string;
  status: 'open' | 'in_progress' | 'resolved';
  comments: OccurrenceComment[];
  attachments: string[];
}

@Component({
  selector: 'app-occurrences',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, TableModule, TagModule, DropdownModule, InputTextModule, DialogModule, TextareaModule],
  template: `
    <section class="page-header">
      <div>
        <h1 class="page-title">Ocorrências</h1>
        <p class="page-subtitle">Central de incidentes operacionais, desvios de horário, falhas mecânicas e acompanhamento de SLA.</p>
      </div>
      <div class="header-actions">
        <button pButton pRipple label="Exportar relatório" icon="pi pi-download" class="p-button-secondary" (click)="exportReport()"></button>
        <button pButton pRipple label="Registrar ocorrência" icon="pi pi-plus" class="p-button-primary" (click)="openNewModal()"></button>
      </div>
    </section>

    <div class="success-banner" *ngIf="successMessage">
      <span class="material-symbols-outlined">check_circle</span>
      <span>{{ successMessage }}</span>
    </div>

    <section class="kpi-grid">
      <article class="kpi-card">
        <div class="kpi-icon red"><span class="material-symbols-outlined">report_problem</span></div>
        <div class="kpi-body"><span class="kpi-label">Ocorrências abertas</span><span class="kpi-value">7</span><span class="kpi-sub">2 críticas · 5 moderadas</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon amber"><span class="material-symbols-outlined">pending_actions</span></div>
        <div class="kpi-body"><span class="kpi-label">Em tratativa</span><span class="kpi-value">4</span><span class="kpi-sub">Responsáveis atribuídos</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon"><span class="material-symbols-outlined">timer</span></div>
        <div class="kpi-body"><span class="kpi-label">Tempo médio resolução</span><span class="kpi-value">42 min</span><span class="kpi-sub">Meta SLA: 60 min</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon green"><span class="material-symbols-outlined">verified</span></div>
        <div class="kpi-body"><span class="kpi-label">Resolvidas (Dez/26)</span><span class="kpi-value">38</span><span class="kpi-sub">94,7% dentro do SLA</span></div>
      </article>
    </section>

    <section class="filters-bar">
      <div class="filter-group">
        <span class="material-symbols-outlined search-icon">search</span>
        <input type="search" pInputText placeholder="Buscar protocolo, linha ou contrato..." [(ngModel)]="searchQuery" class="filter-input" aria-label="Buscar ocorrências">
      </div>
      <p-dropdown [options]="severityOptions" [(ngModel)]="selectedSeverity" optionLabel="label" optionValue="value" placeholder="Todas as gravidades" [style]="{width:'190px'}" styleClass="tavri-dropdown"></p-dropdown>
      <p-dropdown [options]="statusOptions" [(ngModel)]="selectedStatus" optionLabel="label" optionValue="value" placeholder="Todos os status" [style]="{width:'180px'}" styleClass="tavri-dropdown"></p-dropdown>
      <button pButton pRipple label="Limpar filtros" icon="pi pi-filter-slash" class="p-button-secondary" (click)="clearFilters()"></button>
    </section>

    <article class="card-container">
      <p-table *ngIf="filteredOccurrences.length > 0" [value]="filteredOccurrences" [paginator]="filteredOccurrences.length > 10" [rows]="10" responsiveLayout="scroll">
        <ng-template pTemplate="header">
          <tr>
            <th>Protocolo / Abertura</th>
            <th>Ocorrência / Linha</th>
            <th>Contrato / Empresa</th>
            <th>Gravidade</th>
            <th>Responsável</th>
            <th>Status</th>
            <th style="text-align: right">Ação</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-occ>
          <tr>
            <td><strong class="mono">{{ occ.protocol }}</strong><div class="muted small">{{ occ.openedAt }}</div></td>
            <td><strong>{{ occ.title }}</strong><div class="muted small">{{ occ.lineInfo }}</div></td>
            <td><strong>{{ occ.company }}</strong><div class="muted small">{{ occ.contract }}</div></td>
            <td><p-tag [value]="severityLabel(occ.severity)" [severity]="severityType(occ.severity)"></p-tag></td>
            <td>{{ occ.owner }}</td>
            <td><p-tag [value]="statusLabel(occ.status)" [severity]="statusType(occ.status)"></p-tag></td>
            <td style="text-align: right">
              <button pButton pRipple label="Ver tratativa" class="p-button-text p-button-sm" (click)="openTreatment(occ)"></button>
            </td>
          </tr>
        </ng-template>
      </p-table>

      <div class="empty-state" *ngIf="filteredOccurrences.length === 0">
        <span class="material-symbols-outlined">report_problem</span>
        <strong>Nenhuma ocorrência encontrada</strong>
        <p>Ajuste os filtros de gravidade ou status para visualizar os registros.</p>
        <button pButton pRipple label="Limpar filtros" class="p-button-secondary" (click)="clearFilters()"></button>
      </div>
      <p class="table-footer">Exibindo {{ filteredOccurrences.length }} de {{ occurrences.length }} ocorrências filtradas</p>
    </article>

    <!-- Treatment modal -->
    <p-dialog [(visible)]="treatmentVisible" [header]="selected ? selected.protocol + ' · ' + selected.title : 'Tratativa'" [modal]="true" [style]="{ width: '560px' }" [draggable]="false" [resizable]="false">
      <div *ngIf="selected" class="treatment">
        <p class="muted small">{{ selected.title }} · {{ selected.lineInfo }}<br>{{ selected.company }} ({{ selected.contract }})</p>
        <h3 class="section-title">Timeline e comentários</h3>
        <div class="timeline">
          @for (comment of selected.comments; track comment.time + comment.text) {
            <div class="timeline-item">
              <div class="timeline-marker"></div>
              <div class="timeline-content">
                <span class="event-time mono">{{ comment.time }} · {{ comment.author }}</span>
                <span class="timeline-text">{{ comment.text }}</span>
              </div>
            </div>
          }
        </div>
        @if (selected.attachments.length > 0) {
          <div class="attachments">
            <span class="muted small">Anexos:</span>
            @for (file of selected.attachments; track file) {
              <span class="attachment-chip"><span class="material-symbols-outlined">attach_file</span>{{ file }}</span>
            }
          </div>
        }
        <div class="form-field">
          <label for="resolution">Registrar resolução / atualização</label>
          <textarea id="resolution" name="resolution" rows="3" pInputTextarea [(ngModel)]="resolutionText" placeholder="Descreva a ação tomada e o status final..."></textarea>
        </div>
        <div class="dialog-actions">
          <button pButton pRipple label="Fechar" class="p-button-secondary" (click)="treatmentVisible = false"></button>
          <button pButton pRipple label="Concluir ocorrência" icon="pi pi-check" class="p-button-primary" [disabled]="!resolutionText.trim()" (click)="resolveSelected()"></button>
        </div>
      </div>
    </p-dialog>

    <!-- New occurrence modal -->
    <p-dialog [(visible)]="newVisible" header="Registrar ocorrência" [modal]="true" [style]="{ width: '520px' }" [draggable]="false" [resizable]="false">
      <div class="new-form">
        <div class="form-field">
          <label>Título da ocorrência <span class="required">*</span></label>
          <input name="occTitle" type="text" pInputText [(ngModel)]="newOcc.title" placeholder="Ex: Atraso por interdição viária" />
        </div>
        <div class="form-field">
          <label>Contrato / Linha <span class="required">*</span></label>
          <select name="occContract" [(ngModel)]="newOcc.contract">
            <option value="" disabled>Selecione contrato/linha</option>
            <option value="CTR-2026-014 · L-104 (BioFarma)">CTR-2026-014 · L-104 (BioFarma)</option>
            <option value="CTR-2025-008 · L-208 (Metalúrgica Sul)">CTR-2025-008 · L-208 (Metalúrgica Sul)</option>
            <option value="CTR-2026-019 · L-315 (Logística Paulista)">CTR-2026-019 · L-315 (Logística Paulista)</option>
          </select>
        </div>
        <div class="form-field">
          <label>Gravidade <span class="required">*</span></label>
          <select name="occSeverity" [(ngModel)]="newOcc.severity">
            <option value="" disabled>Selecione a gravidade</option>
            <option value="critical">Crítica</option>
            <option value="high">Alta</option>
            <option value="medium">Média</option>
            <option value="low">Baixa</option>
          </select>
        </div>
        <div class="form-field">
          <label>Descrição</label>
          <textarea name="occDescription" rows="3" pInputTextarea [(ngModel)]="newOcc.description" placeholder="Detalhe o ocorrido e a ação imediata..."></textarea>
        </div>
        <div class="dialog-actions">
          <button pButton pRipple label="Cancelar" class="p-button-secondary" (click)="newVisible = false"></button>
          <button pButton pRipple label="Abrir protocolo" class="p-button-primary" [disabled]="!newOcc.title.trim() || !newOcc.contract || !newOcc.severity" (click)="createOccurrence()"></button>
        </div>
      </div>
    </p-dialog>
  `,
  styles: [`
    :host { display: block; }
    .section-title { margin: 4px 0 10px; font-size: 13px; font-weight: 600; }
    .treatment { display: flex; flex-direction: column; }
    .treatment > p { margin: 0 0 10px; line-height: 1.5; }
    .timeline { display: flex; flex-direction: column; margin-bottom: 10px; }
    .timeline-item { display: flex; gap: 10px; position: relative; padding-bottom: 14px; }
    .timeline-item:not(:last-child)::before { content: ''; position: absolute; left: 4px; top: 12px; bottom: 0; width: 1px; background: var(--surface-border); }
    .timeline-marker { width: 9px; height: 9px; border-radius: 50%; background: var(--tavri-color-accent); margin-top: 4px; flex-shrink: 0; }
    .timeline-content { display: flex; flex-direction: column; gap: 2px; }
    .event-time { font-size: 11px; color: var(--text-color-secondary); }
    .timeline-text { font-size: 12px; color: var(--text-color); line-height: 1.5; }
    .attachments { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 12px; }
    .attachment-chip { display: inline-flex; align-items: center; gap: 4px; padding: 3px 8px; border: 1px solid var(--surface-border); border-radius: var(--border-radius-full); font-size: 11px; color: var(--text-color-secondary); }
    .attachment-chip .material-symbols-outlined { font-size: 14px; }
    .new-form { display: flex; flex-direction: column; }
    .new-form input, .new-form select, .new-form textarea { width: 100%; box-sizing: border-box; border: 1px solid var(--surface-border); border-radius: var(--border-radius-md); font-family: var(--font-family); font-size: 12px; padding: 0 10px; outline: none; }
    .new-form input, .new-form select { height: 38px; }
    .new-form textarea, .treatment textarea { padding: 8px 10px; resize: vertical; }
    .new-form input:focus, .new-form select:focus, .new-form textarea:focus, .treatment textarea:focus { border-color: var(--tavri-color-primary); box-shadow: 0 0 0 3px rgba(43,58,74,0.1); }
  `]
})
export class OccurrencesComponent {
  searchQuery = '';
  selectedSeverity = 'all';
  selectedStatus = 'all';
  successMessage = '';
  treatmentVisible = false;
  newVisible = false;
  selected: Occurrence | null = null;
  resolutionText = '';
  newOcc = { title: '', contract: '', severity: '', description: '' };

  occurrences: Occurrence[] = [
    {
      protocol: 'OC-2026-0891', openedAt: '19/12/2026 · 06:42', title: 'Falha elétrica em embarque', lineInfo: 'L-208 · Veículo VGN-4821',
      company: 'Metalúrgica Sul S.A.', contract: 'CTR-2025-008', severity: 'critical', owner: 'Fernanda Rocha (CCO)', status: 'open',
      comments: [
        { time: '06:42', author: 'Motorista Marcos Vinícius', text: 'Alerta de alternador no painel durante embarque em Santo André. Veículo parado com segurança.' },
        { time: '06:48', author: 'Fernanda Rocha (CCO)', text: 'Acionado veículo reserva VGN-4829 da garagem ABC. Previsão de transbordo em 12 min.' }
      ],
      attachments: ['painel-vgn4821.jpg']
    },
    {
      protocol: 'OC-2026-0890', openedAt: '19/12/2026 · 06:18', title: 'Atraso por bloqueio na Marginal', lineInfo: 'L-104 · Desvio +14 min',
      company: 'BioFarma Labs Ltda', contract: 'CTR-2026-014', severity: 'high', owner: 'Ricardo M. (Operações)', status: 'in_progress',
      comments: [
        { time: '06:18', author: 'Motorista João Carlos Silva', text: 'Bloqueio na Marginal Tietê. Desvio realizado pela Av. Marquês de São Vicente.' },
        { time: '06:25', author: 'Ricardo M. (Operações)', text: 'Passageiros notificados pelo app sobre atraso de 14 min.' }
      ],
      attachments: []
    },
    {
      protocol: 'OC-2026-0888', openedAt: '18/12/2026 · 18:10', title: 'Ar-condicionado com baixa vazão', lineInfo: 'L-315 · Veículo VGN-3109',
      company: 'Grupo Logística Paulista', contract: 'CTR-2026-019', severity: 'medium', owner: 'Thiago Almeida (Frota)', status: 'in_progress',
      comments: [
        { time: '18:10', author: 'Motorista Anderson Pereira', text: 'Ar-condicionado com baixa vazão no veículo VGN-3109.' },
        { time: '18:30', author: 'Thiago Almeida (Frota)', text: 'Ordem de serviço preventiva aberta para revisão do sistema de climatização.' }
      ],
      attachments: []
    },
    {
      protocol: 'OC-2026-0885', openedAt: '18/12/2026 · 07:55', title: 'Solicitação de ajuste de parada', lineInfo: 'L-402 · Ponto Metrô Butantã',
      company: 'TechPark Corporativo', contract: 'CTR-2026-022', severity: 'low', owner: 'Fernanda Rocha (CCO)', status: 'resolved',
      comments: [
        { time: '07:55', author: 'RH TechPark', text: 'Solicitado ajuste do ponto de parada para o Metrô Butantã.' },
        { time: '09:20', author: 'Fernanda Rocha (CCO)', text: 'Itinerário atualizado e comunicado aos motoristas e passageiros.' }
      ],
      attachments: []
    }
  ];

  severityOptions = [
    { label: 'Todas as gravidades', value: 'all' },
    { label: 'Gravidade Crítica', value: 'critical' },
    { label: 'Gravidade Alta', value: 'high' },
    { label: 'Gravidade Média', value: 'medium' },
    { label: 'Gravidade Baixa', value: 'low' }
  ];

  statusOptions = [
    { label: 'Todos os status', value: 'all' },
    { label: 'Aberta', value: 'open' },
    { label: 'Em tratativa', value: 'in_progress' },
    { label: 'Resolvida', value: 'resolved' }
  ];

  get filteredOccurrences(): Occurrence[] {
    const query = this.searchQuery.trim().toLowerCase();
    return this.occurrences.filter(o => {
      if (query && !`${o.protocol} ${o.title} ${o.lineInfo} ${o.company} ${o.contract}`.toLowerCase().includes(query)) return false;
      if (this.selectedSeverity !== 'all' && o.severity !== this.selectedSeverity) return false;
      if (this.selectedStatus !== 'all' && o.status !== this.selectedStatus) return false;
      return true;
    });
  }

  severityLabel(s: Occurrence['severity']): string {
    return { critical: 'Crítica', high: 'Alta', medium: 'Média', low: 'Baixa' }[s];
  }

  severityType(s: Occurrence['severity']): 'danger' | 'warn' | 'info' | 'secondary' {
    return { critical: 'danger', high: 'warn', medium: 'info', low: 'secondary' }[s] as 'danger' | 'warn' | 'info' | 'secondary';
  }

  statusLabel(s: Occurrence['status']): string {
    return { open: 'Aberta', in_progress: 'Em tratativa', resolved: 'Resolvida' }[s];
  }

  statusType(s: Occurrence['status']): 'danger' | 'info' | 'success' {
    return { open: 'danger', in_progress: 'info', resolved: 'success' }[s] as 'danger' | 'info' | 'success';
  }

  clearFilters() {
    this.searchQuery = '';
    this.selectedSeverity = 'all';
    this.selectedStatus = 'all';
  }

  openTreatment(occ: Occurrence) {
    this.selected = occ;
    this.resolutionText = '';
    this.treatmentVisible = true;
  }

  resolveSelected() {
    if (!this.selected || !this.resolutionText.trim()) return;
    this.selected.comments = [...this.selected.comments, {
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      author: 'Operador CCO',
      text: this.resolutionText.trim()
    }];
    this.selected.status = 'resolved';
    this.occurrences = [...this.occurrences];
    this.treatmentVisible = false;
    this.successMessage = `Ocorrência ${this.selected.protocol} concluída com sucesso.`;
    this.selected = null;
  }

  openNewModal() {
    this.newOcc = { title: '', contract: '', severity: '', description: '' };
    this.newVisible = true;
  }

  createOccurrence() {
    if (!this.newOcc.title.trim() || !this.newOcc.contract || !this.newOcc.severity) return;
    const next = 892 + this.occurrences.length;
    const parts = this.newOcc.contract.split(' · ');
    const company = this.newOcc.contract.includes('BioFarma') ? 'BioFarma Labs Ltda'
      : this.newOcc.contract.includes('Metalúrgica') ? 'Metalúrgica Sul S.A.' : 'Grupo Logística Paulista';
    const created: Occurrence = {
      protocol: `OC-2026-${next}`,
      openedAt: `19/12/2026 · ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`,
      title: this.newOcc.title.trim(),
      lineInfo: parts[1] ? `${parts[1]} · Ocorrência registrada` : 'Ocorrência operacional',
      company,
      contract: parts[0] || 'CTR-2026-014',
      severity: this.newOcc.severity as Occurrence['severity'],
      owner: 'Fernanda Rocha (CCO)',
      status: 'open',
      comments: [{ time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }), author: 'Operador CCO', text: this.newOcc.description || 'Ocorrência aberta para tratativa.' }],
      attachments: []
    };
    this.occurrences = [created, ...this.occurrences];
    this.newVisible = false;
    this.successMessage = `Protocolo ${created.protocol} aberto com sucesso.`;
  }

  exportReport() {
    downloadCsv(
      'ocorrencias.csv',
      ['Protocolo', 'Abertura', 'Ocorrência', 'Linha', 'Empresa', 'Contrato', 'Gravidade', 'Responsável', 'Status'],
      this.filteredOccurrences.map(o => [o.protocol, o.openedAt, o.title, o.lineInfo, o.company, o.contract, this.severityLabel(o.severity), o.owner, this.statusLabel(o.status)])
    );
  }
}
