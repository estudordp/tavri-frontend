import { Component, inject } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { DropdownModule } from 'primeng/dropdown';
import { PassengersService, Passenger } from '../../passengers/passengers.service';
import { maskCpf } from '../../../core/utils/csv';

interface PortalTrip {
  time: string;
  line: string;
  detail: string;
  passengers: string;
  status: 'Concluída no horário' | 'Confirmada' | 'Programada';
}

interface PortalMeasurement {
  id: string;
  period: string;
  value: number;
  status: 'Em revisão' | 'Aprovada';
}

interface PortalRequest {
  id: string;
  type: string;
  description: string;
  date: string;
  status: 'Em análise' | 'Concluída';
}

@Component({
  selector: 'app-portal-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, TableModule, TagModule, DialogModule, InputTextModule, TextareaModule, DropdownModule, CurrencyPipe],
  template: `
    <section class="page-header">
      <div>
        <div class="title-row">
          <h1 class="page-title">BioFarma Labs Ltda</h1>
          <p-tag value="CTR-2026-014" severity="success"></p-tag>
        </div>
        <p class="page-subtitle">Acesso exclusivo da empresa BioFarma Labs Ltda. Acompanhe viagens autorizadas, colaboradores vinculados, solicitações de atendimento e medições do seu contrato.</p>
      </div>
      <div class="header-actions">
        <button pButton pRipple label="Suporte TAVRI" icon="pi pi-headset" class="p-button-secondary" (click)="supportVisible = true"></button>
        <button pButton pRipple label="Nova solicitação" icon="pi pi-plus" class="p-button-primary" (click)="openRequestModal()"></button>
      </div>
    </section>

    <div class="success-banner" *ngIf="successMessage">
      <span class="material-symbols-outlined">check_circle</span>
      <span>{{ successMessage }}</span>
    </div>

    <section class="kpi-grid">
      <article class="kpi-card">
        <div class="kpi-icon"><span class="material-symbols-outlined">directions_bus</span></div>
        <div class="kpi-body"><span class="kpi-label">Viagens autorizadas (Hoje)</span><span class="kpi-value">12 viagens</span><span class="kpi-sub">Linhas L-104 e L-108</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon amber"><span class="material-symbols-outlined">badge</span></div>
        <div class="kpi-body"><span class="kpi-label">Passageiros vinculados</span><span class="kpi-value">318 ativos</span><span class="kpi-sub">Unidade Jaguaré</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon green"><span class="material-symbols-outlined">schedule</span></div>
        <div class="kpi-body"><span class="kpi-label">Pontualidade (Dez/26)</span><span class="kpi-value">99,2%</span><span class="kpi-sub">SLA contratado: 97,0%</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon"><span class="material-symbols-outlined">receipt_long</span></div>
        <div class="kpi-body"><span class="kpi-label">Medições e faturas</span><span class="kpi-value">R$ 68.400,00</span><span class="kpi-sub">MED-2026-1201 em revisão</span></div>
      </article>
    </section>

    <div class="tabs-bar" role="tablist">
      <button type="button" class="tab-btn" [class.active]="activeTab === 'trips'" (click)="activeTab = 'trips'">Viagens autorizadas</button>
      <button type="button" class="tab-btn" [class.active]="activeTab === 'passengers'" (click)="activeTab = 'passengers'">Passageiros e linhas</button>
      <button type="button" class="tab-btn" [class.active]="activeTab === 'documents'" (click)="activeTab = 'documents'">Documentos e faturas</button>
      <button type="button" class="tab-btn" [class.active]="activeTab === 'requests'" (click)="activeTab = 'requests'">Solicitações e usuários</button>
    </div>

    @if (activeTab === 'trips') {
      <article class="card-container">
        <div class="card-head">
          <div>
            <h2 class="card-title">Viagens autorizadas para hoje (19/12/2026)</h2>
            <p class="card-subtitle">Contrato CTR-2026-014 · Unidade Jaguaré</p>
          </div>
        </div>
        <p-table [value]="trips" responsiveLayout="scroll">
          <ng-template pTemplate="header">
            <tr><th>Horário</th><th>Linha / Itinerário</th><th>Passageiros</th><th>Situação</th></tr>
          </ng-template>
          <ng-template pTemplate="body" let-trip>
            <tr>
              <td class="mono">{{ trip.time }}</td>
              <td><strong>{{ trip.line }}</strong><div class="muted small">{{ trip.detail }}</div></td>
              <td>{{ trip.passengers }}</td>
              <td><p-tag [value]="trip.status" [severity]="trip.status === 'Concluída no horário' ? 'success' : trip.status === 'Confirmada' ? 'info' : 'secondary'"></p-tag></td>
            </tr>
          </ng-template>
        </p-table>
      </article>
    }

    @if (activeTab === 'passengers') {
      <div class="panel-stack">
        <div class="lines-grid">
          <article class="line-card">
            <div class="line-head"><strong>Linha L-104 · Fretamento Contínuo</strong><p-tag value="Ativa" severity="success"></p-tag></div>
            <span class="muted small">186 colaboradores vinculados · Barra Funda ↔ Unidade Jaguaré</span>
            <div class="line-meta"><span class="mono">42 / 46 lug.</span><span class="muted small">Seg–Sex · 06:00 / 17:30</span></div>
          </article>
          <article class="line-card">
            <div class="line-head"><strong>Linha L-108 · Administrativo</strong><p-tag value="Ativa" severity="success"></p-tag></div>
            <span class="muted small">132 colaboradores vinculados · Metrô Pinheiros ↔ Unidade Jaguaré</span>
            <div class="line-meta"><span class="mono">28 / 36 lug.</span><span class="muted small">Seg–Sex · 07:30 / 18:10</span></div>
          </article>
        </div>
        <article class="card-container">
          <h2 class="card-title">Colaboradores vinculados ao contrato</h2>
          <p-table [value]="bioPassengers" responsiveLayout="scroll">
            <ng-template pTemplate="header">
              <tr><th>Colaborador</th><th>Matrícula</th><th>Linha / Parada</th><th>Status</th></tr>
            </ng-template>
            <ng-template pTemplate="body" let-p>
              <tr>
                <td><strong>{{ p.name }}</strong><div class="muted small mono">CPF {{ maskCpf(p.cpf) }}</div></td>
                <td class="mono">{{ p.matricula }}</td>
                <td>{{ p.line }} · {{ p.stop }}</td>
                <td><p-tag [value]="p.status === 'active' ? 'Ativo' : p.status === 'pending' ? 'Pendente' : 'Bloqueado'" [severity]="p.status === 'active' ? 'success' : p.status === 'pending' ? 'warn' : 'danger'"></p-tag></td>
              </tr>
            </ng-template>
          </p-table>
        </article>
      </div>
    }

    @if (activeTab === 'documents') {
      <article class="card-container">
        <h2 class="card-title">Documentos e medições do contrato</h2>
        <p-table [value]="measurements" responsiveLayout="scroll">
          <ng-template pTemplate="header">
            <tr><th>Documento / Medição</th><th>Referência</th><th>Valor</th><th>Status</th><th style="text-align: right">Ação</th></tr>
          </ng-template>
          <ng-template pTemplate="body" let-m>
            <tr>
              <td><strong class="mono">{{ m.id }}</strong></td>
              <td>{{ m.period }}</td>
              <td class="mono">{{ m.value | currency: 'BRL' }}</td>
              <td><p-tag [value]="m.status" [severity]="m.status === 'Em revisão' ? 'warn' : 'success'"></p-tag></td>
              <td style="text-align: right"><button pButton pRipple label="Visualizar" class="p-button-text p-button-sm" (click)="openMeasurement(m)"></button></td>
            </tr>
          </ng-template>
        </p-table>
      </article>
    }

    @if (activeTab === 'requests') {
      <div class="panel-stack">
        <article class="card-container">
          <h2 class="card-title">Solicitações registradas</h2>
          <p-table [value]="requests" responsiveLayout="scroll">
            <ng-template pTemplate="header">
              <tr><th>Protocolo</th><th>Tipo</th><th>Descrição</th><th>Abertura</th><th>Status</th></tr>
            </ng-template>
            <ng-template pTemplate="body" let-r>
              <tr>
                <td><strong class="mono">{{ r.id }}</strong></td>
                <td>{{ r.type }}</td>
                <td>{{ r.description }}</td>
                <td class="mono">{{ r.date }}</td>
                <td><p-tag [value]="r.status" [severity]="r.status === 'Concluída' ? 'success' : 'warn'"></p-tag></td>
              </tr>
            </ng-template>
          </p-table>
          <p class="muted small" *ngIf="requests.length === 0">Nenhuma solicitação registrada.</p>
        </article>
        <article class="card-container">
          <h2 class="card-title">Usuários autorizados (BioFarma Labs Ltda)</h2>
          <div class="users-list">
            <div class="user-row"><span class="avatar">AP</span><div><strong>Ana Paula S.</strong><span class="muted small">Gestora RH · Acesso total ao portal</span></div></div>
            <div class="user-row"><span class="avatar">LF</span><div><strong>Lucas Ferreira</strong><span class="muted small">Facilities · Visualização e solicitações</span></div></div>
          </div>
        </article>
      </div>
    }

    <!-- New request modal -->
    <p-dialog [(visible)]="requestVisible" header="Nova solicitação à TAVRI" [modal]="true" [style]="{ width: '500px' }" [draggable]="false" [resizable]="false">
      <div class="form-dialog">
        <div class="form-field">
          <label>Tipo de solicitação <span class="required">*</span></label>
          <p-dropdown [options]="requestTypes" [(ngModel)]="newRequest.type" optionLabel="label" optionValue="value" placeholder="Selecione o tipo" [style]="{width:'100%'}" styleClass="tavri-dropdown"></p-dropdown>
        </div>
        <div class="form-field">
          <label>Descrição <span class="required">*</span></label>
          <textarea name="requestDescription" rows="4" pInputTextarea [(ngModel)]="newRequest.description" placeholder="Informe detalhes da solicitação..."></textarea>
        </div>
        <div class="dialog-actions">
          <button pButton pRipple label="Cancelar" class="p-button-secondary" (click)="requestVisible = false"></button>
          <button pButton pRipple label="Enviar solicitação" class="p-button-primary" [disabled]="!newRequest.type || !newRequest.description.trim()" (click)="sendRequest()"></button>
        </div>
      </div>
    </p-dialog>

    <!-- Support modal -->
    <p-dialog [(visible)]="supportVisible" header="Suporte Operacional TAVRI" [modal]="true" [style]="{ width: '460px' }" [draggable]="false" [resizable]="false">
      <div class="support-body">
        <p class="support-title">Plantão 24h · Contrato CTR-2026-014</p>
        <p class="support-line"><span class="material-symbols-outlined">call</span> Central: (11) 3490-8210</p>
        <p class="support-line"><span class="material-symbols-outlined">mail</span> operacoes&#64;tavri.com.br</p>
        <p class="muted small">Para ocorrências em andamento, acione também o CCO pelo app do motorista.</p>
        <div class="dialog-actions">
          <button pButton pRipple label="Entendi" class="p-button-primary" (click)="supportVisible = false"></button>
        </div>
      </div>
    </p-dialog>

    <!-- Measurement modal -->
    <p-dialog [(visible)]="measurementVisible" header="Detalhe da Medição" [modal]="true" [style]="{ width: '480px' }" [draggable]="false" [resizable]="false">
      <div *ngIf="selectedMeasurement" class="measurement-body">
        <div class="measure-row"><span class="muted small">Código</span><strong class="mono">{{ selectedMeasurement.id }}</strong></div>
        <div class="measure-row"><span class="muted small">Período</span><strong>{{ selectedMeasurement.period }}</strong></div>
        <div class="measure-row"><span class="muted small">Valor apurado</span><strong class="mono">{{ selectedMeasurement.value | currency: 'BRL' }}</strong></div>
        <div class="measure-row"><span class="muted small">Situação</span><p-tag [value]="selectedMeasurement.status" [severity]="selectedMeasurement.status === 'Em revisão' ? 'warn' : 'success'"></p-tag></div>
        <div class="dialog-actions">
          <button pButton pRipple label="Fechar" class="p-button-primary" (click)="measurementVisible = false"></button>
        </div>
      </div>
    </p-dialog>
  `,
  styles: [`
    :host { display: block; }
    .title-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .panel-stack { display: flex; flex-direction: column; gap: 14px; }
    .lines-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px; }
    .line-card { background: var(--surface-card); border: 1px solid var(--surface-border); border-radius: var(--border-radius-lg); padding: 14px; display: flex; flex-direction: column; gap: 6px; }
    .line-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .line-head strong { font-size: 13px; font-weight: 700; color: var(--text-color); }
    .line-meta { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-top: 8px; border-top: 1px solid var(--surface-border); }
    .users-list { display: flex; flex-direction: column; gap: 8px; }
    .user-row { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border: 1px solid var(--surface-border); border-radius: var(--border-radius); }
    .avatar { width: 32px; height: 32px; border-radius: 50%; background: var(--tavri-color-primary); color: #fff; display: inline-flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; }
    .user-row div { display: flex; flex-direction: column; gap: 1px; }
    .user-row strong { font-size: 12px; font-weight: 600; }
    .form-dialog { display: flex; flex-direction: column; }
    .form-dialog textarea { width: 100%; box-sizing: border-box; border: 1px solid var(--surface-border); border-radius: var(--border-radius-md); font-family: var(--font-family); font-size: 12px; padding: 8px 10px; resize: vertical; outline: none; }
    .form-dialog textarea:focus { border-color: var(--tavri-color-primary); box-shadow: 0 0 0 3px rgba(43,58,74,0.1); }
    .support-body { display: flex; flex-direction: column; gap: 8px; }
    .support-title { margin: 0 0 4px; font-size: 13px; font-weight: 700; color: var(--text-color); }
    .support-line { display: flex; align-items: center; gap: 8px; margin: 0; font-size: 12px; color: var(--text-color); }
    .support-line .material-symbols-outlined { font-size: 18px; color: var(--tavri-color-secondary); }
    .measurement-body { display: flex; flex-direction: column; gap: 0; }
    .measure-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--surface-border); }
    .measure-row:last-of-type { border-bottom: none; }
    .measure-row strong { font-size: 13px; }
  `]
})
export class PortalDashboardComponent {
  private passengersStore = inject(PassengersService);

  activeTab: 'trips' | 'passengers' | 'documents' | 'requests' = 'trips';
  successMessage = '';
  requestVisible = false;
  supportVisible = false;
  measurementVisible = false;
  selectedMeasurement: PortalMeasurement | null = null;
  newRequest = { type: '', description: '' };

  trips: PortalTrip[] = [
    { time: '05:40 → 06:35', line: 'L-104 · Barra Funda → Unidade Jaguaré', detail: 'Turno Manhã · Veículo VGN-4821', passengers: '42 embarcados', status: 'Concluída no horário' },
    { time: '13:40 → 14:35', line: 'L-108 · Metrô Pinheiros → Unidade Jaguaré', detail: 'Turno Tarde · Veículo VGN-3115', passengers: '28 previstos', status: 'Confirmada' },
    { time: '17:30 → 18:30', line: 'L-104 · Unidade Jaguaré → Barra Funda', detail: 'Retorno Administrativo · Veículo VGN-4821', passengers: '44 previstos', status: 'Programada' }
  ];

  measurements: PortalMeasurement[] = [
    { id: 'MED-2026-1201', period: '01/12/2026 a 15/12/2026', value: 68400, status: 'Em revisão' },
    { id: 'MED-2026-1102', period: '16/11/2026 a 30/11/2026', value: 68400, status: 'Aprovada' }
  ];

  requests: PortalRequest[] = [
    { id: 'SOL-2026-041', type: 'Inclusão ou alteração de passageiro', description: 'Inclusão de 3 colaboradores do setor administrativo na linha L-108.', date: '17/12/2026', status: 'Em análise' }
  ];

  requestTypes = [
    { label: 'Inclusão ou alteração de passageiro', value: 'Inclusão ou alteração de passageiro' },
    { label: 'Viagem extra / evento corporativo', value: 'Viagem extra / evento corporativo' },
    { label: 'Registro de ocorrência operacional', value: 'Registro de ocorrência operacional' }
  ];

  get bioPassengers(): Passenger[] {
    return this.passengersStore.passengers().filter(p => p.company === 'BioFarma Labs Ltda');
  }

  maskCpf(cpf: string): string {
    return maskCpf(cpf);
  }

  openRequestModal() {
    this.newRequest = { type: '', description: '' };
    this.requestVisible = true;
  }

  sendRequest() {
    if (!this.newRequest.type || !this.newRequest.description.trim()) return;
    this.requests = [{
      id: `SOL-2026-${String(42 + this.requests.length).padStart(3, '0')}`,
      type: this.newRequest.type,
      description: this.newRequest.description.trim(),
      date: new Date().toLocaleDateString('pt-BR'),
      status: 'Em análise'
    }, ...this.requests];
    this.requestVisible = false;
    this.activeTab = 'requests';
    this.successMessage = 'Solicitação enviada à TAVRI com sucesso.';
  }

  openMeasurement(m: PortalMeasurement) {
    this.selectedMeasurement = m;
    this.measurementVisible = true;
  }
}
