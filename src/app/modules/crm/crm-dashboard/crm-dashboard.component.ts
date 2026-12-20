import { Component } from '@angular/core';
import { CommonModule, CurrencyPipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { downloadCsv } from '../../../core/utils/csv';

type Stage = 'prospect' | 'survey' | 'proposal' | 'negotiation';

interface Opportunity {
  id: string;
  name: string;
  detail: string;
  stage: Stage;
  value: number;
  owner: string;
  history: { date: string; title: string; description: string }[];
}

interface AgendaItem {
  time: string;
  title: string;
  description: string;
  type: 'visita' | 'follow-up';
}

@Component({
  selector: 'app-crm-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, TableModule, TagModule, DialogModule, InputTextModule, CurrencyPipe, DecimalPipe],
  template: `
    <section class="page-header">
      <div>
        <h1 class="page-title">CRM e oportunidades</h1>
        <p class="page-subtitle">Pipeline comercial de fretamento corporativo, propostas enviadas e agenda de atividades.</p>
      </div>
      <div class="header-actions">
        <button pButton pRipple label="Exportar pipeline" icon="pi pi-download" class="p-button-secondary" (click)="exportPipeline()"></button>
        <button pButton pRipple label="Nova oportunidade" icon="pi pi-plus" class="p-button-primary" (click)="openNewModal()"></button>
      </div>
    </section>

    <div class="success-banner" *ngIf="successMessage">
      <span class="material-symbols-outlined">check_circle</span>
      <span>{{ successMessage }}</span>
    </div>

    <section class="kpi-grid">
      <article class="kpi-card">
        <div class="kpi-icon"><span class="material-symbols-outlined">monetization_on</span></div>
        <div class="kpi-body"><span class="kpi-label">Pipeline ativo (Mensal)</span><span class="kpi-value">R$ 342.000,00</span><span class="kpi-sub">14 oportunidades abertas</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon amber"><span class="material-symbols-outlined">forward_to_inbox</span></div>
        <div class="kpi-body"><span class="kpi-label">Propostas enviadas</span><span class="kpi-value">R$ 168.500,00</span><span class="kpi-sub">5 aguardando retorno</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon green"><span class="material-symbols-outlined">trending_up</span></div>
        <div class="kpi-body"><span class="kpi-label">Taxa de conversão</span><span class="kpi-value">32,4%</span><span class="kpi-sub positive">+4,1% vs nov/2026</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon"><span class="material-symbols-outlined">event</span></div>
        <div class="kpi-body"><span class="kpi-label">Agenda comercial hoje</span><span class="kpi-value">6</span><span class="kpi-sub">2 visitas · 4 follow-ups</span></div>
      </article>
    </section>

    <div class="tabs-bar" role="tablist">
      <button type="button" class="tab-btn" [class.active]="activeTab === 'kanban'" (click)="activeTab = 'kanban'">Pipeline Kanban</button>
      <button type="button" class="tab-btn" [class.active]="activeTab === 'list'" (click)="activeTab = 'list'">Lista de oportunidades</button>
      <button type="button" class="tab-btn" [class.active]="activeTab === 'agenda'" (click)="activeTab = 'agenda'">Agenda comercial</button>
    </div>

    @if (activeTab === 'kanban') {
      <section class="kanban-board">
        @for (column of stages; track column.id) {
          <article class="kanban-column">
            <header class="kanban-head">
              <strong>{{ column.label }}</strong>
              <span class="muted small">{{ opportunitiesByStage(column.id).length }} · R$ {{ stageTotal(column.id) / 1000 | number: '1.0-0' }}k</span>
            </header>
            <div class="kanban-cards">
              @for (opp of opportunitiesByStage(column.id); track opp.id) {
                <button type="button" class="kanban-card" (click)="openDetail(opp)">
                  <strong>{{ opp.name }}</strong>
                  <span class="muted small">{{ opp.detail }}</span>
                  <span class="opp-value mono">{{ opp.value | currency: 'BRL' }}/mês</span>
                  <span class="muted small">Responsável: {{ opp.owner }}</span>
                </button>
              }
            </div>
          </article>
        }
      </section>
    }

    @if (activeTab === 'list') {
      <article class="card-container">
        <p-table [value]="opportunities" dataKey="id" responsiveLayout="scroll">
          <ng-template pTemplate="header">
            <tr>
              <th>Empresa / Oportunidade</th>
              <th>Etapa</th>
              <th>Responsável</th>
              <th>Valor mensal</th>
            </tr>
          </ng-template>
          <ng-template pTemplate="body" let-opp>
            <tr (click)="openDetail(opp)" class="clickable-row">
              <td><strong>{{ opp.name }}</strong><div class="muted small">{{ opp.detail }}</div></td>
              <td><p-tag [value]="stageLabel(opp.stage)" [severity]="stageSeverity(opp.stage)"></p-tag></td>
              <td>{{ opp.owner }}</td>
              <td class="mono">{{ opp.value | currency: 'BRL' }}</td>
            </tr>
          </ng-template>
        </p-table>
      </article>
    }

    @if (activeTab === 'agenda') {
      <article class="card-container">
        <h2 class="card-title">Agenda comercial de hoje (19/12/2026)</h2>
        <div class="agenda-list">
          @for (item of agenda; track item.time + item.title) {
            <div class="agenda-item">
              <span class="agenda-time mono">{{ item.time }}</span>
              <span class="agenda-dot" [class.follow]="item.type === 'follow-up'"></span>
              <div class="agenda-body">
                <strong>{{ item.title }}</strong>
                <span class="muted small">{{ item.description }}</span>
              </div>
              <p-tag [value]="item.type === 'visita' ? 'Visita' : 'Follow-up'" [severity]="item.type === 'visita' ? 'info' : 'secondary'"></p-tag>
            </div>
          }
        </div>
      </article>
    }

    <!-- Opportunity detail modal -->
    <p-dialog [(visible)]="detailVisible" [header]="selectedOpp?.name || 'Oportunidade'" [modal]="true" [style]="{ width: '540px' }" [draggable]="false" [resizable]="false">
      <div *ngIf="selectedOpp" class="opp-detail">
        <div class="opp-detail-head">
          <div>
            <p class="muted small">{{ selectedOpp.detail }}</p>
            <span class="mono opp-detail-value">{{ selectedOpp.value | currency: 'BRL' }}/mês</span>
          </div>
          <p-tag [value]="stageLabel(selectedOpp.stage)" [severity]="stageSeverity(selectedOpp.stage)"></p-tag>
        </div>
        <div class="opp-meta">
          <span class="muted small">Responsável</span>
          <strong>{{ selectedOpp.owner }}</strong>
        </div>
        <h3 class="section-title">Histórico de atividades</h3>
        <div class="history-list">
          @for (evt of selectedOpp.history; track evt.title) {
            <div class="history-item">
              <span class="history-date mono">{{ evt.date }}</span>
              <div>
                <strong>{{ evt.title }}</strong>
                <p class="muted small">{{ evt.description }}</p>
              </div>
            </div>
          }
        </div>
        <div class="dialog-actions">
          <button pButton pRipple label="Fechar" class="p-button-secondary" (click)="detailVisible = false"></button>
        </div>
      </div>
    </p-dialog>

    <!-- New opportunity modal -->
    <p-dialog [(visible)]="newModalVisible" header="Nova oportunidade comercial" [modal]="true" [style]="{ width: '520px' }" [draggable]="false" [resizable]="false">
      <div class="opp-form">
        <div class="form-field">
          <label>Empresa prospectada <span class="required">*</span></label>
          <input name="newOppName" type="text" pInputText [(ngModel)]="newOpp.name" placeholder="Ex: Indústria Metalúrgica Nova" />
        </div>
        <div class="form-field">
          <label>Valor mensal estimado (R$) <span class="required">*</span></label>
          <input name="newOppValue" type="number" pInputText [(ngModel)]="newOpp.value" placeholder="42000" />
        </div>
        <div class="form-field">
          <label>Etapa inicial <span class="required">*</span></label>
          <select name="newOppStage" [(ngModel)]="newOpp.stage">
            <option value="" disabled>Selecione a etapa</option>
            <option value="prospect">Prospecção</option>
            <option value="survey">Levantamento técnico</option>
            <option value="proposal">Proposta enviada</option>
          </select>
        </div>
        <div class="dialog-actions">
          <button pButton pRipple label="Cancelar" class="p-button-secondary" (click)="newModalVisible = false"></button>
          <button pButton pRipple label="Salvar oportunidade" class="p-button-primary" [disabled]="!newOpp.name.trim() || !newOpp.value || !newOpp.stage" (click)="saveOpp()"></button>
        </div>
      </div>
    </p-dialog>
  `,
  styles: [`
    :host { display: block; }
    .kanban-board { display: grid; grid-template-columns: repeat(4, minmax(220px, 1fr)); gap: 12px; overflow-x: auto; padding-bottom: 4px; }
    .kanban-column { background: var(--surface-container); border: 1px solid var(--surface-border); border-radius: var(--border-radius-lg); padding: 12px; min-width: 220px; }
    .kanban-head { display: flex; flex-direction: column; gap: 2px; margin-bottom: 10px; }
    .kanban-head strong { font-size: 12px; font-weight: 700; color: var(--text-color); }
    .kanban-cards { display: flex; flex-direction: column; gap: 8px; }
    .kanban-card { text-align: left; display: flex; flex-direction: column; gap: 3px; background: var(--surface-card); border: 1px solid var(--surface-border); border-radius: var(--border-radius-md); padding: 12px; cursor: pointer; font-family: var(--font-family); transition: border-color 120ms ease, box-shadow 120ms ease; }
    .kanban-card:hover { border-color: var(--tavri-color-primary); box-shadow: 0 4px 12px rgba(15,23,42,0.06); }
    .kanban-card strong { font-size: 12px; font-weight: 600; color: var(--text-color); }
    .opp-value { font-size: 12px; font-weight: 600; color: var(--tavri-color-primary); margin-top: 2px; }
    .clickable-row { cursor: pointer; }
    .agenda-list { display: flex; flex-direction: column; }
    .agenda-item { display: flex; align-items: center; gap: 12px; padding: 12px 0; border-bottom: 1px solid var(--surface-border); }
    .agenda-item:last-child { border-bottom: none; }
    .agenda-time { width: 48px; color: var(--text-color-secondary); font-weight: 600; }
    .agenda-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--tavri-color-secondary); flex-shrink: 0; }
    .agenda-dot.follow { background: var(--tavri-color-accent); }
    .agenda-body { display: flex; flex-direction: column; gap: 1px; flex: 1; }
    .agenda-body strong { font-size: 12px; font-weight: 600; color: var(--text-color); }
    .opp-detail-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 12px; }
    .opp-detail-head p { margin: 0 0 2px; }
    .opp-detail-value { font-size: 18px; font-weight: 700; color: var(--text-color); }
    .opp-meta { display: flex; flex-direction: column; gap: 2px; padding: 10px 12px; background: var(--surface-container); border-radius: var(--border-radius); margin-bottom: 14px; }
    .opp-meta strong { font-size: 12px; }
    .section-title { margin: 0 0 10px; font-size: 13px; font-weight: 600; }
    .history-list { display: flex; flex-direction: column; gap: 10px; }
    .history-item { display: flex; gap: 10px; padding-bottom: 10px; border-bottom: 1px solid var(--surface-border); }
    .history-item:last-child { border-bottom: none; }
    .history-date { color: var(--text-color-secondary); white-space: nowrap; }
    .history-item strong { font-size: 12px; color: var(--text-color); }
    .history-item p { margin: 2px 0 0; }
    .opp-form { display: flex; flex-direction: column; }
    .opp-form input, .opp-form select { height: 38px; border: 1px solid var(--surface-border); border-radius: var(--border-radius-md); padding: 0 10px; font-family: var(--font-family); font-size: 12px; box-sizing: border-box; width: 100%; outline: none; }
    .opp-form input:focus, .opp-form select:focus { border-color: var(--tavri-color-primary); box-shadow: 0 0 0 3px rgba(43,58,74,0.1); }
  `]
})
export class CrmDashboardComponent {
  activeTab: 'kanban' | 'list' | 'agenda' = 'kanban';
  successMessage = '';
  detailVisible = false;
  newModalVisible = false;
  selectedOpp: Opportunity | null = null;
  newOpp = { name: '', value: null as number | null, stage: '' };

  stages: { id: Stage; label: string }[] = [
    { id: 'prospect', label: 'Prospecção' },
    { id: 'survey', label: 'Levantamento técnico' },
    { id: 'proposal', label: 'Proposta enviada' },
    { id: 'negotiation', label: 'Negociação final' }
  ];

  opportunities: Opportunity[] = [
    { id: '1', name: 'Química Bandeirantes Ltda', detail: '3 linhas · Turno Manhã/Tarde', stage: 'prospect', value: 38000, owner: 'Ricardo M.', history: [{ date: '18/12/2026', title: 'Prospecção registrada', description: 'Primeiro contato realizado pelo comercial.' }] },
    { id: '2', name: 'Campus Morumbi Tech', detail: '2 vans · Shuttle Metrô', stage: 'prospect', value: 26000, owner: 'Camila Duarte', history: [{ date: '17/12/2026', title: 'Lead qualificado', description: 'Necessidade de shuttle diário para colaboradores.' }] },
    { id: '3', name: 'CD Anhanguera Logística', detail: '5 ônibus · 3 turnos Jundiaí', stage: 'survey', value: 62000, owner: 'Camila Duarte', history: [{ date: '19/12/2026', title: 'Visita técnica de itinerário', description: 'Levantamento de pontos de embarque e horários dos 3 turnos.' }] },
    { id: '4', name: 'Hospital São Lucas', detail: '4 micro-ônibus · Plantão 24h', stage: 'survey', value: 47500, owner: 'Ricardo M.', history: [{ date: '16/12/2026', title: 'Levantamento técnico iniciado', description: 'Mapeamento dos turnos de plantão 24h.' }] },
    { id: '5', name: 'Montadora Vale Verde S.A.', detail: '4 ônibus · ABC Paulista', stage: 'proposal', value: 58000, owner: 'Camila Duarte', history: [{ date: '18/12/2026', title: 'Proposta #PR-2026-412 enviada', description: 'Enviada proposta comercial com 4 linhas de fretamento contínuo.' }] },
    { id: '6', name: 'FarmaTech Distribuidora', detail: '2 micro-ônibus · Campinas', stage: 'proposal', value: 36000, owner: 'Ricardo M.', history: [{ date: '17/12/2026', title: 'Proposta enviada', description: 'Proposta com 2 micro-ônibus para transporte de colaboradores.' }] },
    { id: '7', name: 'BioFarma Labs · Expansão Aditivo', detail: '5 linhas · Jaguaré', stage: 'negotiation', value: 74500, owner: 'Ricardo M.', history: [{ date: '18/12/2026', title: 'Negociação de aditivo', description: 'Cliente avaliando inclusão de 5 linhas no contrato existente.' }] }
  ];

  agenda: AgendaItem[] = [
    { time: '09:00', title: 'Visita técnica de itinerário · CD Anhanguera', description: 'Levantamento de pontos e horários · Responsável: Camila Duarte', type: 'visita' },
    { time: '11:00', title: 'Follow-up proposta · Montadora Vale Verde S.A.', description: 'Retorno sobre proposta #PR-2026-412 · Responsável: Camila Duarte', type: 'follow-up' },
    { time: '14:30', title: 'Visita técnica de itinerário · CD Anhanguera', description: 'Alinhamento com RH e facilities · Responsável: Camila Duarte', type: 'visita' },
    { time: '15:30', title: 'Follow-up proposta · FarmaTech Distribuidora', description: 'Negociação de prazo e valores · Responsável: Ricardo M.', type: 'follow-up' },
    { time: '16:30', title: 'Follow-up contrato · BioFarma Labs · Expansão', description: 'Revisão do aditivo de 5 linhas · Responsável: Ricardo M.', type: 'follow-up' },
    { time: '17:30', title: 'Follow-up · Hospital São Lucas', description: 'Confirmação de escopo do plantão 24h · Responsável: Camila Duarte', type: 'follow-up' }
  ];

  opportunitiesByStage(stage: Stage): Opportunity[] {
    return this.opportunities.filter(o => o.stage === stage);
  }

  stageTotal(stage: Stage): number {
    return this.opportunitiesByStage(stage).reduce((sum, o) => sum + o.value, 0);
  }

  stageLabel(stage: Stage): string {
    switch (stage) {
      case 'prospect': return 'Prospecção';
      case 'survey': return 'Levantamento técnico';
      case 'proposal': return 'Proposta enviada';
      case 'negotiation': return 'Negociação final';
    }
  }

  stageSeverity(stage: Stage): 'secondary' | 'info' | 'warn' | 'success' {
    switch (stage) {
      case 'prospect': return 'secondary';
      case 'survey': return 'info';
      case 'proposal': return 'warn';
      case 'negotiation': return 'success';
    }
  }

  openDetail(opp: Opportunity) {
    this.selectedOpp = opp;
    this.detailVisible = true;
  }

  openNewModal() {
    this.newOpp = { name: '', value: null, stage: '' };
    this.newModalVisible = true;
  }

  saveOpp() {
    if (!this.newOpp.name.trim() || !this.newOpp.value || !this.newOpp.stage) return;
    const stage = this.newOpp.stage as Stage;
    this.opportunities = [{
      id: String(Date.now()),
      name: this.newOpp.name.trim(),
      detail: 'Nova oportunidade comercial',
      stage,
      value: Number(this.newOpp.value),
      owner: 'Ricardo M.',
      history: [{ date: new Date().toLocaleDateString('pt-BR'), title: 'Oportunidade criada', description: 'Cadastro realizado no pipeline comercial.' }]
    }, ...this.opportunities];
    this.newModalVisible = false;
    this.successMessage = `Oportunidade ${this.newOpp.name.trim()} criada com sucesso.`;
  }

  exportPipeline() {
    downloadCsv(
      'pipeline_comercial.csv',
      ['Empresa / Oportunidade', 'Detalhe', 'Etapa', 'Responsável', 'Valor mensal'],
      this.opportunities.map(o => [o.name, o.detail, this.stageLabel(o.stage), o.owner, o.value])
    );
  }
}
