import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';

type Availability = 'driving' | 'available' | 'day_off' | 'blocked';

interface Driver {
  id: string;
  name: string;
  initials: string;
  branch: string;
  cnhCategory: string;
  cnhNumber: string;
  cnhExpiry: string;
  cnhStatus: 'ok' | 'soon' | 'expired';
  courseStatus: 'ok' | 'soon' | 'expired';
  courseLabel: string;
  availability: Availability;
  currentTrip?: string;
  schedule: string[];
  trips: { date: string; line: string; status: string }[];
  documents: { name: string; expiry: string; status: 'ok' | 'soon' | 'expired' }[];
}

@Component({
  selector: 'app-drivers',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, TableModule, TagModule, DropdownModule, InputTextModule, DialogModule],
  template: `
    <section class="page-header">
      <div>
        <h1 class="page-title">Motoristas e escalas</h1>
        <p class="page-subtitle">Cadastro de condutores, validade de CNH e cursos obrigatórios, disponibilidade e grade semanal de turnos.</p>
      </div>
      <div class="header-actions">
        <button pButton pRipple label="Grade de escalas" icon="pi pi-calendar" class="p-button-secondary" (click)="activeTab = 'schedule'"></button>
        <button pButton pRipple label="Novo motorista" icon="pi pi-user-plus" class="p-button-primary" (click)="openNewModal()"></button>
      </div>
    </section>

    <div class="success-banner" *ngIf="successMessage">
      <span class="material-symbols-outlined">check_circle</span>
      <span>{{ successMessage }}</span>
    </div>

    <section class="kpi-grid">
      <article class="kpi-card">
        <div class="kpi-icon"><span class="material-symbols-outlined">badge</span></div>
        <div class="kpi-body"><span class="kpi-label">Motoristas ativos</span><span class="kpi-value">42</span><span class="kpi-sub">34 em operação · 8 disponíveis</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon amber"><span class="material-symbols-outlined">assignment_late</span></div>
        <div class="kpi-body"><span class="kpi-label">Documentação a vencer</span><span class="kpi-value">3</span><span class="kpi-sub">CNH ou curso nos próximos 30 dias</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon red"><span class="material-symbols-outlined">warning</span></div>
        <div class="kpi-body"><span class="kpi-label">Conflitos de escala</span><span class="kpi-value">1</span><span class="kpi-sub">Interjornada pendente em Campinas</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon green"><span class="material-symbols-outlined">event_available</span></div>
        <div class="kpi-body"><span class="kpi-label">Disponíveis hoje</span><span class="kpi-value">9</span><span class="kpi-sub">7 motoristas + 2 reservas</span></div>
      </article>
    </section>

    <div class="tabs-bar" role="tablist">
      <button type="button" class="tab-btn" [class.active]="activeTab === 'list'" (click)="activeTab = 'list'">Lista de motoristas</button>
      <button type="button" class="tab-btn" [class.active]="activeTab === 'schedule'" (click)="activeTab = 'schedule'">Grade de escalas</button>
      <button type="button" class="tab-btn" [class.active]="activeTab === 'availability'" (click)="activeTab = 'availability'">Disponibilidade e documentos</button>
    </div>

    @if (activeTab === 'list') {
      <section class="filters-bar">
        <div class="filter-group">
          <span class="material-symbols-outlined search-icon">search</span>
          <input type="search" pInputText placeholder="Buscar nome ou CNH..." [(ngModel)]="searchQuery" class="filter-input" aria-label="Buscar motoristas">
        </div>
        <p-dropdown [options]="branchOptions" [(ngModel)]="selectedBranch" optionLabel="label" optionValue="value" placeholder="Todas as filiais" [style]="{width:'190px'}" styleClass="tavri-dropdown"></p-dropdown>
        <p-dropdown [options]="availabilityOptions" [(ngModel)]="selectedAvailability" optionLabel="label" optionValue="value" placeholder="Todas as disponibilidades" [style]="{width:'210px'}" styleClass="tavri-dropdown"></p-dropdown>
        <p-dropdown [options]="docOptions" [(ngModel)]="selectedDoc" optionLabel="label" optionValue="value" placeholder="Toda a documentação" [style]="{width:'200px'}" styleClass="tavri-dropdown"></p-dropdown>
        <button pButton pRipple label="Limpar filtros" icon="pi pi-filter-slash" class="p-button-secondary" (click)="clearFilters()"></button>
      </section>

      <article class="card-container">
        <p-table *ngIf="filteredDrivers.length > 0" [value]="filteredDrivers" [paginator]="filteredDrivers.length > 10" [rows]="10" responsiveLayout="scroll">
          <ng-template pTemplate="header">
            <tr>
              <th>Motorista</th>
              <th>Filial</th>
              <th>CNH / Validade</th>
              <th>Curso Res. 789</th>
              <th>Disponibilidade</th>
              <th style="text-align: right">Ações</th>
            </tr>
          </ng-template>
          <ng-template pTemplate="body" let-driver>
            <tr>
              <td><div class="driver-cell"><span class="avatar">{{ driver.initials }}</span><strong>{{ driver.name }}</strong></div></td>
              <td>{{ driver.branch }}</td>
              <td><div class="cell-stack"><span>{{ driver.cnhCategory }} · <span class="mono">CNH {{ driver.cnhNumber }}</span></span><span class="muted small">{{ driver.cnhExpiry }} · {{ cnhStatusLabel(driver) }}</span></div></td>
              <td><p-tag [value]="driver.courseLabel" [severity]="driver.courseStatus === 'ok' ? 'success' : driver.courseStatus === 'soon' ? 'warn' : 'danger'"></p-tag></td>
              <td><p-tag [value]="availabilityLabel(driver.availability)" [severity]="availabilitySeverity(driver.availability)"></p-tag><div class="muted small" *ngIf="driver.currentTrip">{{ driver.currentTrip }}</div></td>
              <td style="text-align: right"><button pButton pRipple label="Detalhes" class="p-button-text p-button-sm" (click)="openDetail(driver)"></button></td>
            </tr>
          </ng-template>
        </p-table>

        <div class="empty-state" *ngIf="filteredDrivers.length === 0">
          <span class="material-symbols-outlined">person_search</span>
          <strong>Nenhum motorista encontrado</strong>
          <p>Limpe os filtros para visualizar todos os condutores cadastrados.</p>
          <button pButton pRipple label="Limpar filtros" class="p-button-secondary" (click)="clearFilters()"></button>
        </div>
        <p class="table-footer">Exibindo {{ filteredDrivers.length }} de {{ drivers.length }} registros filtrados (42 motoristas no total)</p>
      </article>

      <div class="conflict-banner">
        <span class="material-symbols-outlined">warning</span>
        <div>
          <strong>Conflito de interjornada detectado (1)</strong>
          <span>Marcos Antônio Oliveira encerra viagem às 23:10 em 18/12/2026 e está escalado para saída às 05:40 em 19/12/2026 (Filial Campinas).</span>
        </div>
        <button pButton pRipple label="Substituir condutor" class="p-button-secondary p-button-sm" (click)="resolveConflict()"></button>
      </div>
    }

    @if (activeTab === 'schedule') {
      <article class="card-container">
        <div class="card-head">
          <div>
            <h2 class="card-title">Grade semanal de escalas</h2>
            <p class="card-subtitle">Semana de {{ weekLabel }}</p>
          </div>
          <div class="week-nav">
            <button pButton pRipple icon="pi pi-chevron-left" class="p-button-text p-button-sm" aria-label="Semana anterior" (click)="changeWeek(-1)"></button>
            <button pButton pRipple icon="pi pi-chevron-right" class="p-button-text p-button-sm" aria-label="Próxima semana" (click)="changeWeek(1)"></button>
          </div>
        </div>
        <p-table [value]="drivers" responsiveLayout="scroll">
          <ng-template pTemplate="header">
            <tr>
              <th>Motorista</th>
              @for (day of weekDays; track day) {
                <th>{{ day }}</th>
              }
            </tr>
          </ng-template>
          <ng-template pTemplate="body" let-driver>
            <tr>
              <td><strong>{{ driver.name }}</strong><div class="muted small">{{ driver.branch }}</div></td>
              @for (shift of driver.schedule; track $index) {
                <td>
                  <span class="shift-chip" [class.off]="shift === 'Folga'" [class.blocked]="shift === 'Bloqueado'">{{ shift }}</span>
                </td>
              }
            </tr>
          </ng-template>
        </p-table>
      </article>
    }

    @if (activeTab === 'availability') {
      <div class="panel-stack">
        <article class="card-container">
          <h2 class="card-title">Disponibilidade e documentos</h2>
          <p class="card-subtitle">Documentos obrigatórios com vencimento próximo e condutores que exigem ação.</p>
          <p-table [value]="expiringDocs" responsiveLayout="scroll">
            <ng-template pTemplate="header">
              <tr><th>Motorista</th><th>Documento</th><th>Validade</th><th>Status</th><th style="text-align: right">Ação</th></tr>
            </ng-template>
            <ng-template pTemplate="body" let-row>
              <tr>
                <td><strong>{{ row.driver }}</strong><div class="muted small">{{ row.file }}</div></td>
                <td><p-tag [value]="row.status === 'expired' ? 'Vencida' : 'Vence em 14 dias'" [severity]="row.status === 'expired' ? 'danger' : 'warn'"></p-tag></td>
                <td class="mono">{{ row.expiry }}</td>
                <td class="muted small">{{ row.note }}</td>
                <td style="text-align: right"><button pButton pRipple [label]="row.status === 'expired' ? 'Anexar CNH renovada' : 'Atualizar documento'" class="p-button-text p-button-sm" (click)="notify(row.status === 'expired' ? 'CNH renovada anexada para ' + row.driver + '.' : 'Documento atualizado para ' + row.driver + '.')"></button></td>
              </tr>
            </ng-template>
          </p-table>
        </article>
      </div>
    }

    <!-- Driver detail modal -->
    <p-dialog [(visible)]="detailVisible" [header]="selected ? selected.name : 'Motorista'" [modal]="true" [style]="{ width: '600px' }" [draggable]="false" [resizable]="false">
      <div *ngIf="selected" class="detail">
        <div class="detail-top">
          <div class="driver-cell"><span class="avatar">{{ selected.initials }}</span><div><strong>{{ selected.name }}</strong><div class="muted small">{{ selected.branch }} · {{ selected.cnhCategory }}</div></div></div>
          <p-tag [value]="availabilityLabel(selected.availability)" [severity]="availabilitySeverity(selected.availability)"></p-tag>
        </div>

        <h3 class="section-title">Habilitações e validades</h3>
        <div class="info-grid">
          <div class="info-card"><span class="muted small">Nº Registro CNH</span><strong class="mono">{{ selected.cnhNumber }}</strong></div>
          <div class="info-card"><span class="muted small">Validade CNH</span><strong class="mono">{{ selected.cnhExpiry }}</strong></div>
          <div class="info-card"><span class="muted small">Curso Res. 789</span><strong>{{ selected.courseLabel }}</strong></div>
        </div>

        <h3 class="section-title">Histórico recente de viagens</h3>
        <div class="doc-list">
          @for (trip of selected.trips; track trip.date + trip.line) {
            <div class="doc-row"><div><strong>{{ trip.line }}</strong><span class="muted small">{{ trip.date }} · {{ trip.status }}</span></div></div>
          }
        </div>

        <h3 class="section-title">Documentos anexados</h3>
        <div class="doc-list">
          @for (doc of selected.documents; track doc.name) {
            <div class="doc-row">
              <div><strong>{{ doc.name }}</strong><span class="muted small">Validade {{ doc.expiry }}</span></div>
              <p-tag [value]="doc.status === 'expired' ? 'Vencido' : doc.status === 'soon' ? 'A vencer' : 'Em dia'" [severity]="doc.status === 'expired' ? 'danger' : doc.status === 'soon' ? 'warn' : 'success'"></p-tag>
            </div>
          }
        </div>

        <div class="dialog-actions">
          <button pButton pRipple label="Substituir condutor" class="p-button-secondary" (click)="notify('Substituição de condutor aberta para ' + selected.name + '.')"></button>
          <button pButton pRipple label="Anexar documento" class="p-button-secondary" (click)="openAttachModal()"></button>
          <button pButton pRipple label="Fechar" class="p-button-text" (click)="detailVisible = false"></button>
        </div>
      </div>
    </p-dialog>

    <!-- New driver modal -->
    <p-dialog [(visible)]="newModalVisible" header="Cadastrar novo motorista" [modal]="true" [style]="{ width: '520px' }" [draggable]="false" [resizable]="false">
      <div class="form-dialog">
        <div class="form-field"><label>Nome completo <span class="required">*</span></label><input name="driverName" type="text" pInputText [(ngModel)]="newDriver.name" placeholder="Ex.: Roberto Carlos Almeida" /></div>
        <div class="form-field"><label>Nº Registro CNH <span class="required">*</span></label><input name="driverCnh" type="text" pInputText [(ngModel)]="newDriver.cnhNumber" placeholder="00000000000" /></div>
        <div class="form-grid">
          <div class="form-field">
            <label>Categoria</label>
            <select name="driverCategory" [(ngModel)]="newDriver.cnhCategory">
              <option value="Cat. D">Cat. D</option>
              <option value="Cat. E">Cat. E</option>
            </select>
          </div>
          <div class="form-field"><label>Validade <span class="required">*</span></label><input name="driverExpiry" type="text" pInputText [(ngModel)]="newDriver.cnhExpiry" placeholder="DD/MM/AAAA" /></div>
        </div>
        <div class="form-field">
          <label>Filial de alocação</label>
          <select name="driverBranch" [(ngModel)]="newDriver.branch">
            <option value="SP Capital">Filial SP Capital</option>
            <option value="Campinas">Filial Campinas</option>
            <option value="ABC Paulista">Filial ABC Paulista</option>
          </select>
        </div>
        <div class="dialog-actions">
          <button pButton pRipple label="Cancelar" class="p-button-secondary" (click)="newModalVisible = false"></button>
          <button pButton pRipple label="Salvar motorista" class="p-button-primary" [disabled]="!newDriver.name.trim() || !newDriver.cnhNumber.trim() || !newDriver.cnhExpiry.trim()" (click)="saveDriver()"></button>
        </div>
      </div>
    </p-dialog>

    <!-- Attach document modal -->
    <p-dialog [(visible)]="attachModalVisible" header="Anexar documento" [modal]="true" [style]="{ width: '460px' }" [draggable]="false" [resizable]="false">
      <div class="form-dialog">
        <div class="form-field">
          <label>Tipo de documento</label>
          <select name="attachType" [(ngModel)]="newDoc.type">
            <option value="CNH renovada">CNH renovada</option>
            <option value="Curso Res. 789">Curso Res. 789</option>
            <option value="Exame médico">Exame médico</option>
          </select>
        </div>
        <div class="form-field"><label>Validade</label><input name="attachExpiry" type="text" pInputText [(ngModel)]="newDoc.expiry" placeholder="DD/MM/AAAA" /></div>
        <div class="field-hint">Arquivo simulado — em produção o upload valida tipo/tamanho e armazena em storage privado.</div>
        <div class="dialog-actions">
          <button pButton pRipple label="Cancelar" class="p-button-secondary" (click)="attachModalVisible = false"></button>
          <button pButton pRipple label="Anexar documento" class="p-button-primary" [disabled]="!newDoc.expiry.trim()" (click)="attachDoc()"></button>
        </div>
      </div>
    </p-dialog>
  `,
  styles: [`
    :host { display: block; }
    .driver-cell { display: flex; align-items: center; gap: 10px; }
    .avatar { width: 32px; height: 32px; border-radius: 50%; background: var(--tavri-color-primary); color: #fff; display: inline-flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; flex-shrink: 0; }
    .conflict-banner { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 12px 16px; border: 1px solid #FBD9A5; background: var(--tavri-warning-container); border-radius: var(--border-radius-lg); color: var(--tavri-on-warning-container); font-size: 12px; }
    .conflict-banner > .material-symbols-outlined { font-size: 20px; color: var(--tavri-warning); }
    .conflict-banner div { display: flex; flex-direction: column; gap: 2px; flex: 1; min-width: 240px; }
    .conflict-banner strong { font-size: 12px; font-weight: 700; }
    .conflict-banner span { font-size: 11px; }
    .week-nav { display: flex; gap: 4px; }
    .shift-chip { display: inline-flex; padding: 3px 7px; border-radius: var(--border-radius-sm); background: var(--surface-container); font-size: 10px; font-weight: 600; color: var(--text-color); white-space: nowrap; }
    .shift-chip.off { background: var(--surface-container-low); color: var(--text-color-secondary); }
    .shift-chip.blocked { background: var(--tavri-error-container); color: var(--tavri-on-error-container); }
    .panel-stack { display: flex; flex-direction: column; gap: 14px; }
    .detail { display: flex; flex-direction: column; }
    .detail-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 12px; }
    .section-title { margin: 14px 0 8px; font-size: 12px; font-weight: 700; color: var(--text-color); }
    .info-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .info-card { border: 1px solid var(--surface-border); border-radius: var(--border-radius); padding: 10px; display: flex; flex-direction: column; gap: 3px; }
    .info-card strong { font-size: 12px; }
    .doc-list { display: flex; flex-direction: column; gap: 6px; }
    .doc-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 9px 12px; border: 1px solid var(--surface-border); border-radius: var(--border-radius); }
    .doc-row div { display: flex; flex-direction: column; gap: 1px; }
    .doc-row strong { font-size: 12px; font-weight: 600; color: var(--text-color); }
    .form-dialog { display: flex; flex-direction: column; }
    .form-dialog input, .form-dialog select { width: 100%; box-sizing: border-box; height: 38px; border: 1px solid var(--surface-border); border-radius: var(--border-radius-md); font-family: var(--font-family); font-size: 12px; padding: 0 10px; outline: none; }
    .form-dialog input:focus, .form-dialog select:focus { border-color: var(--tavri-color-primary); box-shadow: 0 0 0 3px rgba(43,58,74,0.1); }
    .field-hint { font-size: 11px; color: var(--text-color-secondary); line-height: 1.5; }
  `]
})
export class DriversComponent implements OnInit {
  @Input() initialTab: 'list' | 'schedule' | 'availability' = 'list';

  activeTab: 'list' | 'schedule' | 'availability' = 'list';
  searchQuery = '';
  selectedBranch = 'all';
  selectedAvailability = 'all';
  selectedDoc = 'all';
  successMessage = '';
  weekOffset = 0;
  weekDays = ['Seg 14', 'Ter 15', 'Qua 16', 'Qui 17', 'Sex 18', 'Sáb 19', 'Dom 20'];

  detailVisible = false;
  newModalVisible = false;
  attachModalVisible = false;
  selected: Driver | null = null;

  newDriver = { name: '', cnhNumber: '', cnhCategory: 'Cat. D', cnhExpiry: '', branch: 'SP Capital' };
  newDoc = { type: 'CNH renovada', expiry: '' };

  drivers: Driver[] = [
    {
      id: '1', name: 'João Carlos Silva', initials: 'JS', branch: 'SP Capital', cnhCategory: 'Cat. D', cnhNumber: '04829173651', cnhExpiry: '14/08/2027', cnhStatus: 'ok', courseStatus: 'ok', courseLabel: 'Em dia',
      availability: 'driving', currentTrip: 'Linha L-104 · BioFarma', schedule: ['L-104 06:00', 'L-104 17:30', 'L-104 06:00', 'Folga', 'L-104 06:00', 'L-104 17:30', 'Folga'],
      trips: [{ date: '18/12/2026', line: 'L-104 · Barra Funda → Jaguaré', status: 'Concluída' }, { date: '17/12/2026', line: 'L-104 · Jaguaré → Barra Funda', status: 'Concluída' }],
      documents: [{ name: 'CNH Digital.pdf', expiry: '14/08/2027', status: 'ok' }, { name: 'Curso Res. 789.pdf', expiry: '20/05/2027', status: 'ok' }]
    },
    {
      id: '2', name: 'Marcos Antônio Oliveira', initials: 'MO', branch: 'Campinas', cnhCategory: 'Cat. E', cnhNumber: '05918274620', cnhExpiry: '02/01/2027', cnhStatus: 'soon', courseStatus: 'ok', courseLabel: 'Em dia',
      availability: 'available', schedule: ['L-208 13:30', 'L-208 13:30', 'Folga', 'L-208 13:30', 'L-208 22:10', 'L-208 13:30', 'Folga'],
      trips: [{ date: '18/12/2026', line: 'L-208 · Santo André → Planta Sul', status: 'Em andamento' }],
      documents: [{ name: 'CNH Digital.pdf', expiry: '02/01/2027', status: 'soon' }, { name: 'Exame médico.pdf', expiry: '15/03/2027', status: 'ok' }]
    },
    {
      id: '3', name: 'Rogério Nascimento', initials: 'RN', branch: 'ABC Paulista', cnhCategory: 'Cat. D', cnhNumber: '03748192014', cnhExpiry: '22/11/2027', cnhStatus: 'ok', courseStatus: 'soon', courseLabel: 'Vence em 21 dias',
      availability: 'driving', currentTrip: 'Linha L-208 · Metalúrgica Sul', schedule: ['L-208 13:30', 'L-208 22:10', 'L-208 13:30', 'Folga', 'L-208 13:30', 'L-208 22:10', 'Folga'],
      trips: [{ date: '18/12/2026', line: 'L-208 · Sacomã → Planta SBC', status: 'Em andamento' }],
      documents: [{ name: 'CNH Digital.pdf', expiry: '22/11/2027', status: 'ok' }, { name: 'Curso Res. 789.pdf', expiry: '09/01/2027', status: 'soon' }]
    },
    {
      id: '4', name: 'Anderson Pereira Costa', initials: 'AC', branch: 'SP Capital', cnhCategory: 'Cat. D', cnhNumber: '06192837455', cnhExpiry: '19/05/2028', cnhStatus: 'ok', courseStatus: 'ok', courseLabel: 'Em dia',
      availability: 'available', schedule: ['L-315 14:00', 'L-315 14:00', 'L-315 14:00', 'Folga', 'L-315 14:00', 'Folga', 'Folga'],
      trips: [{ date: '18/12/2026', line: 'L-315 · Pinheiros → Campus Berrini', status: 'Em andamento' }],
      documents: [{ name: 'CNH Digital.pdf', expiry: '19/05/2028', status: 'ok' }]
    },
    {
      id: '5', name: 'Cláudio Roberto Souza', initials: 'CS', branch: 'Campinas', cnhCategory: 'Cat. E', cnhNumber: '02938475611', cnhExpiry: '10/12/2026', cnhStatus: 'expired', courseStatus: 'ok', courseLabel: 'Em dia',
      availability: 'blocked', schedule: ['Bloqueado', 'Bloqueado', 'Bloqueado', 'Bloqueado', 'Bloqueado', 'Bloqueado', 'Bloqueado'],
      trips: [{ date: '10/12/2026', line: 'Última viagem registrada · L-402', status: 'Concluída' }],
      documents: [{ name: 'CNH Digital.pdf', expiry: '10/12/2026', status: 'expired' }]
    },
    {
      id: '6', name: 'Valdir Mendes Júnior', initials: 'VJ', branch: 'ABC Paulista', cnhCategory: 'Cat. D', cnhNumber: '07482910344', cnhExpiry: '09/03/2028', cnhStatus: 'ok', courseStatus: 'ok', courseLabel: 'Em dia',
      availability: 'day_off', schedule: ['Folga', 'Folga', 'L-402 15:00', 'L-402 15:00', 'Folga', 'L-402 15:00', 'Folga'],
      trips: [{ date: '17/12/2026', line: 'L-402 · Campinas → CD Viracopos', status: 'Concluída' }],
      documents: [{ name: 'CNH Digital.pdf', expiry: '09/03/2028', status: 'ok' }]
    }
  ];

  expiringDocs = [
    { driver: 'Cláudio Roberto Souza', file: 'CNH Digital.pdf', expiry: '10/12/2026', status: 'expired' as const, note: 'Vencida há 8 dias · condutor bloqueado' },
    { driver: 'Marcos Antônio Oliveira', file: 'CNH Digital.pdf', expiry: '02/01/2027', status: 'soon' as const, note: 'Vence em 14 dias' },
    { driver: 'Rogério Nascimento', file: 'Curso Res. 789.pdf', expiry: '09/01/2027', status: 'soon' as const, note: 'Vence em 21 dias' }
  ];

  branchOptions = [
    { label: 'Todas as filiais', value: 'all' },
    { label: 'Filial SP Capital', value: 'SP Capital' },
    { label: 'Filial Campinas', value: 'Campinas' },
    { label: 'Filial ABC Paulista', value: 'ABC Paulista' }
  ];
  availabilityOptions = [
    { label: 'Todas as disponibilidades', value: 'all' },
    { label: 'Em viagem', value: 'driving' },
    { label: 'Disponível', value: 'available' },
    { label: 'Folga programada', value: 'day_off' },
    { label: 'Bloqueado (Doc.)', value: 'blocked' }
  ];
  docOptions = [
    { label: 'Toda a documentação', value: 'all' },
    { label: 'Documentação em dia', value: 'ok' },
    { label: 'A vencer (30 dias)', value: 'soon' },
    { label: 'Vencida', value: 'expired' }
  ];

  ngOnInit() {
    if (this.initialTab) this.activeTab = this.initialTab;
  }

  get weekLabel(): string {
    if (this.weekOffset === 0) return '14/12/2026 a 20/12/2026';
    return this.weekOffset < 0 ? '07/12/2026 a 13/12/2026' : '21/12/2026 a 27/12/2026';
  }

  get filteredDrivers(): Driver[] {
    const query = this.searchQuery.trim().toLowerCase();
    return this.drivers.filter(d => {
      if (query && !`${d.name} ${d.cnhNumber}`.toLowerCase().includes(query)) return false;
      if (this.selectedBranch !== 'all' && d.branch !== this.selectedBranch) return false;
      if (this.selectedAvailability !== 'all' && d.availability !== this.selectedAvailability) return false;
      if (this.selectedDoc !== 'all') {
        const worst = [d.cnhStatus, d.courseStatus].includes('expired') ? 'expired' : [d.cnhStatus, d.courseStatus].includes('soon') ? 'soon' : 'ok';
        if (worst !== this.selectedDoc) return false;
      }
      return true;
    });
  }

  cnhStatusLabel(d: Driver): string {
    return d.cnhStatus === 'ok' ? 'Em dia' : d.cnhStatus === 'soon' ? 'Vence em 14 dias' : 'Vencida há 8 dias';
  }

  availabilityLabel(a: Availability): string {
    return { driving: 'Em viagem', available: 'Disponível', day_off: 'Folga programada', blocked: 'Bloqueado (Doc.)' }[a];
  }

  availabilitySeverity(a: Availability): 'info' | 'success' | 'secondary' | 'danger' {
    return { driving: 'info', available: 'success', day_off: 'secondary', blocked: 'danger' }[a] as 'info' | 'success' | 'secondary' | 'danger';
  }

  clearFilters() {
    this.searchQuery = '';
    this.selectedBranch = 'all';
    this.selectedAvailability = 'all';
    this.selectedDoc = 'all';
  }

  notify(message: string) {
    this.successMessage = message;
    setTimeout(() => { if (this.successMessage === message) this.successMessage = ''; }, 4500);
  }

  openDetail(driver: Driver) {
    this.selected = driver;
    this.detailVisible = true;
  }

  changeWeek(delta: number) {
    this.weekOffset = Math.max(-1, Math.min(1, this.weekOffset + delta));
  }

  resolveConflict() {
    const marcos = this.drivers.find(d => d.name.includes('Marcos'));
    if (marcos) {
      marcos.schedule = ['Folga', marcos.schedule[1], ...marcos.schedule.slice(2)];
    }
    this.drivers = [...this.drivers];
    this.notify('Conflito de interjornada resolvido: condutor substituído na escala.');
  }

  openNewModal() {
    this.newDriver = { name: '', cnhNumber: '', cnhCategory: 'Cat. D', cnhExpiry: '', branch: 'SP Capital' };
    this.newModalVisible = true;
  }

  saveDriver() {
    if (!this.newDriver.name.trim() || !this.newDriver.cnhNumber.trim() || !this.newDriver.cnhExpiry.trim()) return;
    const initials = this.newDriver.name.trim().split(' ').filter(Boolean).slice(0, 2).map(p => p[0]?.toUpperCase() ?? '').join('');
    this.drivers = [{
      id: String(Date.now()),
      name: this.newDriver.name.trim(),
      initials,
      branch: this.newDriver.branch,
      cnhCategory: this.newDriver.cnhCategory,
      cnhNumber: this.newDriver.cnhNumber.trim(),
      cnhExpiry: this.newDriver.cnhExpiry.trim(),
      cnhStatus: 'ok',
      courseStatus: 'ok',
      courseLabel: 'Em dia',
      availability: 'available',
      schedule: ['Disponível', 'Disponível', 'Disponível', 'Disponível', 'Disponível', 'Folga', 'Folga'],
      trips: [],
      documents: [{ name: 'CNH Digital.pdf', expiry: this.newDriver.cnhExpiry.trim(), status: 'ok' }]
    }, ...this.drivers];
    this.newModalVisible = false;
    this.notify(`Motorista ${this.newDriver.name.trim()} cadastrado com sucesso.`);
  }

  openAttachModal() {
    this.newDoc = { type: 'CNH renovada', expiry: '' };
    this.attachModalVisible = true;
  }

  attachDoc() {
    if (!this.selected || !this.newDoc.expiry.trim()) return;
    this.selected.documents = [...this.selected.documents, { name: `${this.newDoc.type}.pdf`, expiry: this.newDoc.expiry.trim(), status: 'ok' }];
    this.selected.cnhStatus = 'ok';
    this.attachModalVisible = false;
    this.notify(`${this.newDoc.type} anexada para ${this.selected.name}.`);
  }
}
