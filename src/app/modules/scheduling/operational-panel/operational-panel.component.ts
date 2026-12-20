import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { BadgeModule } from 'primeng/badge';
import { DialogModule } from 'primeng/dialog';
import { SidebarModule } from 'primeng/sidebar';
import { TextareaModule } from 'primeng/textarea';
import { TooltipModule } from 'primeng/tooltip';

interface TripEvent {
  time: string;
  title: string;
  description?: string;
}

interface Trip {
  id: string;
  code: string;
  line: string;
  contract: string;
  company: string;
  branch: string;
  branchLabel: string;
  schedule: string;
  actualSchedule: string;
  delay?: number;
  vehicle: string;
  capacity: number;
  driver: string;
  passengers: number;
  status: 'scheduled' | 'confirmed' | 'in_progress' | 'delayed' | 'completed' | 'cancelled' | 'incident';
  events: TripEvent[];
}

interface KPI {
  label: string;
  value: string;
  sub: string;
  icon: string;
  color: string;
  bgColor: string;
}

@Component({
  selector: 'app-operational-panel',
  standalone: true,
  imports: [CommonModule, FormsModule, CardModule, TableModule, ButtonModule, DropdownModule, InputTextModule, BadgeModule, DialogModule, SidebarModule, TextareaModule, TooltipModule],
  template: `
    <section class="page-header">
      <div>
        <h1 class="page-title">Painel operacional</h1>
        <p class="page-subtitle">Operação do dia 18/12/2026: acompanhamento de viagens por turno, pontualidade, frota e ocorrências.</p>
      </div>
      <div class="header-actions">
        <button pButton pRipple label="Registrar ocorrência" icon="pi pi-exclamation-triangle" class="p-button-secondary" (click)="openIncidentModal()"></button>
        <button pButton pRipple label="Nova viagem" icon="pi pi-plus" class="p-button-primary" (click)="newTrip()"></button>
      </div>
    </section>

    <div class="success-banner" *ngIf="successMessage">
      <span class="material-symbols-outlined">check_circle</span>
      <span>{{ successMessage }}</span>
      <button type="button" class="banner-close" (click)="successMessage = ''" aria-label="Fechar aviso">
        <span class="material-symbols-outlined">close</span>
      </button>
    </div>

    <!-- Active Alert Banner -->
    <section class="alert-banner" *ngIf="activeAlert">
      <div class="alert-content">
        <span class="material-symbols-outlined alert-icon">warning</span>
        <div class="alert-text">
          <strong>{{ activeAlert.title }}</strong>
          <span>{{ activeAlert.message }}</span>
        </div>
      </div>
      <button pButton pRipple label="Substituir alocação" class="p-button-secondary" icon="pi pi-arrow-right-arrow-left" (click)="openReplaceModal(trips[1])"></button>
    </section>

    <!-- Day Summary KPIs -->
    <section class="day-summary">
      @for (kpi of dayKpis(); track kpi.label) {
        <article class="summary-card">
          <div class="summary-icon" [style.background-color]="kpi.bgColor">
            <span class="material-symbols-outlined" [style.color]="kpi.color">{{ kpi.icon }}</span>
          </div>
          <div class="summary-info">
            <span class="summary-label">{{ kpi.label }}</span>
            <span class="summary-value">{{ kpi.value }}</span>
            <span class="summary-sub">{{ kpi.sub }}</span>
          </div>
        </article>
      }
    </section>

    <!-- Filters -->
    <section class="filters-bar">
      <div class="filter-group">
        <span class="material-symbols-outlined search-icon">search</span>
        <input type="search" pInputText placeholder="Buscar linha, placa ou motorista..." [(ngModel)]="searchQuery" class="filter-input" aria-label="Buscar viagens">
      </div>
      <p-dropdown [options]="shiftOptions" [(ngModel)]="selectedShift" optionLabel="label" optionValue="value" placeholder="Todos os turnos" [style]="{width:'200px'}" styleClass="tavri-dropdown"></p-dropdown>
      <p-dropdown [options]="branchOptions" [(ngModel)]="selectedBranch" optionLabel="label" optionValue="value" placeholder="Todas as unidades" [style]="{width:'190px'}" styleClass="tavri-dropdown"></p-dropdown>
      <p-dropdown [options]="statusOptions" [(ngModel)]="selectedStatus" optionLabel="label" optionValue="value" placeholder="Todos os status" [style]="{width:'190px'}" styleClass="tavri-dropdown"></p-dropdown>
      <button pButton pRipple label="Limpar filtros" icon="pi pi-filter-slash" class="p-button-secondary" (click)="clearFilters()"></button>
    </section>

    <!-- Trips Table -->
    <section class="trips-section">
      <p-table
        *ngIf="filteredTrips.length > 0"
        [value]="filteredTrips"
        [paginator]="filteredTrips.length > 10"
        [rows]="10"
        [showCurrentPageReport]="true"
        responsiveLayout="scroll"
        class="trips-table"
        dataKey="id"
      >
        <ng-template pTemplate="header">
          <tr>
            <th>Horário (Prev. / Real.)</th>
            <th>Linha / Contrato / Empresa</th>
            <th>Veículo e motorista</th>
            <th>Passageiros</th>
            <th>Status</th>
            <th style="text-align: right">Ações rápidas</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-trip>
          <tr [class.highlight-row]="trip.status === 'delayed' || trip.status === 'incident'">
            <td>
              <div class="cell-stack">
                <span class="mono strong">{{ trip.schedule }}</span>
                <span class="muted small">Real. {{ trip.actualSchedule }}</span>
              </div>
            </td>
            <td>
              <div class="cell-stack">
                <strong>{{ trip.line }} · {{ trip.company }}</strong>
                <span class="muted small">{{ trip.contract }} · {{ trip.branchLabel }}</span>
              </div>
            </td>
            <td>
              <div class="cell-stack">
                <strong class="mono">{{ trip.vehicle }} <span class="muted regular">({{ trip.capacity }} lug.)</span></strong>
                <span class="muted small">{{ trip.driver }}</span>
              </div>
            </td>
            <td><span class="mono">{{ trip.passengers }} / {{ trip.capacity }}</span></td>
            <td>
              <p-badge [value]="getStatusLabel(trip.status)" [severity]="getStatusSeverity(trip.status)" class="tavri-badge"></p-badge>
            </td>
            <td>
              <div class="action-buttons">
                <button pButton pRipple label="Abrir" class="p-button-text p-button-sm" (click)="openTripDrawer(trip)"></button>
                <button
                  *ngIf="trip.status !== 'completed' && trip.status !== 'cancelled'"
                  pButton
                  pRipple
                  icon="pi pi-arrow-right-arrow-left"
                  class="p-button-text p-button-sm"
                  (click)="openReplaceModal(trip)"
                  pTooltip="Substituir alocação"
                  tooltipPosition="top"
                  aria-label="Substituir alocação"
                ></button>
                <button
                  *ngIf="trip.status === 'in_progress' || trip.status === 'delayed' || trip.status === 'confirmed'"
                  pButton
                  pRipple
                  icon="pi pi-exclamation-triangle"
                  class="p-button-text p-button-sm"
                  (click)="openIncidentModal(trip)"
                  pTooltip="Registrar ocorrência"
                  tooltipPosition="top"
                  aria-label="Registrar ocorrência"
                ></button>
              </div>
            </td>
          </tr>
        </ng-template>
      </p-table>

      <div class="empty-state" *ngIf="filteredTrips.length === 0">
        <span class="material-symbols-outlined">search_off</span>
        <strong>Nenhuma viagem encontrada</strong>
        <p>Ajuste os filtros de turno, unidade ou status para visualizar as viagens do dia.</p>
        <button pButton pRipple label="Limpar filtros" class="p-button-secondary" (click)="clearFilters()"></button>
      </div>
      <p class="table-footer">Exibindo {{ filteredTrips.length }} de {{ trips.length }} viagens filtradas · 64 viagens programadas no dia</p>
    </section>

    <!-- Trip Detail Drawer -->
    <p-sidebar [(visible)]="tripDrawerVisible" position="right" styleClass="trip-drawer" [style]="{ width: '480px' }" [showCloseIcon]="true" header="Detalhes da viagem" [baseZIndex]="10000" [closeOnEscape]="true">
      <div *ngIf="selectedTrip" class="trip-detail">
        <div class="drawer-title">
          <div>
            <h3>{{ selectedTrip.line }} · {{ selectedTrip.company }}</h3>
            <span class="muted small">{{ selectedTrip.contract }} · {{ selectedTrip.branchLabel }}</span>
          </div>
          <p-badge [value]="getStatusLabel(selectedTrip.status)" [severity]="getStatusSeverity(selectedTrip.status)"></p-badge>
        </div>

        <div class="detail-grid">
          <div class="detail-row"><span class="detail-label">Horário previsto / real</span><span class="detail-value mono">{{ selectedTrip.schedule }} / {{ selectedTrip.actualSchedule }}</span></div>
          <div class="detail-row"><span class="detail-label">Veículo / lotação</span><span class="detail-value mono">{{ selectedTrip.vehicle }} · {{ selectedTrip.passengers }}/{{ selectedTrip.capacity }}</span></div>
          <div class="detail-row"><span class="detail-label">Motorista</span><span class="detail-value">{{ selectedTrip.driver }}</span></div>
        </div>

        <hr class="detail-divider">
        <h4 class="detail-section">Timeline da viagem</h4>
        <div class="timeline">
          <div class="timeline-item" *ngFor="let evt of selectedTrip.events">
            <div class="timeline-marker"></div>
            <div class="timeline-content">
              <span class="event-time mono">{{ evt.time }}</span>
              <strong>{{ evt.title }}</strong>
              <span class="muted small" *ngIf="evt.description">{{ evt.description }}</span>
            </div>
          </div>
        </div>

        <div class="detail-actions">
          <button pButton pRipple label="Iniciar viagem" icon="pi pi-play" class="p-button-primary" [disabled]="selectedTrip.status !== 'confirmed' && selectedTrip.status !== 'scheduled'" (click)="startTrip()"></button>
          <button pButton pRipple label="Concluir viagem" icon="pi pi-check" class="p-button-success" [disabled]="selectedTrip.status !== 'in_progress' && selectedTrip.status !== 'delayed'" (click)="completeTrip()"></button>
        </div>
      </div>
    </p-sidebar>

    <!-- Replace Vehicle/Driver Modal -->
    <p-dialog [(visible)]="replaceModalVisible" header="Substituir alocação" [modal]="true" [style]="{ width: '480px' }" [draggable]="false" [resizable]="false">
      <div *ngIf="replaceTrip" class="replace-form">
        <p class="replace-header">Viagem: <strong>{{ replaceTrip.line }} · {{ replaceTrip.schedule }} · {{ replaceTrip.company }}</strong></p>
        <div class="form-field">
          <label>Substituir</label>
          <p-dropdown [options]="replaceOptions" [(ngModel)]="replaceType" optionLabel="label" optionValue="value" placeholder="Selecione" [style]="{width:'100%'}"></p-dropdown>
        </div>
        <div class="form-field" *ngIf="replaceType === 'vehicle'">
          <label>Novo veículo disponível</label>
          <p-dropdown [options]="availableVehicles" [(ngModel)]="newVehicle" optionLabel="label" optionValue="value" placeholder="Selecione veículo disponível" [style]="{width:'100%'}"></p-dropdown>
        </div>
        <div class="form-field" *ngIf="replaceType === 'driver'">
          <label>Novo motorista disponível</label>
          <p-dropdown [options]="availableDrivers" [(ngModel)]="newDriver" optionLabel="label" optionValue="value" placeholder="Selecione motorista disponível" [style]="{width:'100%'}"></p-dropdown>
        </div>
        <div class="form-field">
          <label>Motivo <span class="required">*</span></label>
          <textarea rows="3" pInputTextarea [(ngModel)]="replaceReason" placeholder="Justificativa da substituição..." class="full-width"></textarea>
        </div>
        <div class="dialog-actions">
          <button pButton pRipple label="Cancelar" class="p-button-secondary" (click)="replaceModalVisible = false"></button>
          <button pButton pRipple label="Confirmar troca" class="p-button-primary" (click)="confirmReplace()" [disabled]="!replaceReason || (replaceType === 'vehicle' && !newVehicle) || (replaceType === 'driver' && !newDriver)"></button>
        </div>
      </div>
    </p-dialog>

    <!-- Incident Modal -->
    <p-dialog [(visible)]="incidentModalVisible" header="Registrar ocorrência operacional" [modal]="true" [style]="{ width: '520px' }" [draggable]="false" [resizable]="false">
      <div class="incident-form">
        <div class="form-field">
          <label>Viagem</label>
          <span class="muted small">{{ incidentTrip ? (incidentTrip.line + ' · ' + incidentTrip.company + ' · ' + incidentTrip.contract) : 'Ocorrência geral da operação' }}</span>
        </div>
        <div class="form-field">
          <label>Tipo de ocorrência <span class="required">*</span></label>
          <p-dropdown [options]="incidentCategories" [(ngModel)]="incidentCategory" optionLabel="label" optionValue="value" placeholder="Selecione o tipo" [style]="{width:'100%'}"></p-dropdown>
        </div>
        <div class="form-field">
          <label>Descrição resumida <span class="required">*</span></label>
          <textarea rows="4" pInputTextarea [(ngModel)]="incidentDescription" placeholder="Descreva o ocorrido e a ação imediata..." class="full-width"></textarea>
        </div>
        <div class="dialog-actions">
          <button pButton pRipple label="Cancelar" class="p-button-secondary" (click)="incidentModalVisible = false"></button>
          <button pButton pRipple label="Registrar" class="p-button-primary" (click)="confirmIncident()" [disabled]="!incidentCategory || !incidentDescription"></button>
        </div>
      </div>
    </p-dialog>
  `,
  styles: [`
    .page-subtitle {
      margin: 4px 0 0;
      font-family: var(--font-family);
      font-size: 12px;
      color: var(--text-color-secondary);
    }
    .success-banner {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 14px;
      margin-bottom: var(--tavri-space-lg);
      background: var(--tavri-success-container);
      border: 1px solid #BBF7D0;
      color: var(--tavri-on-success-container);
      border-radius: var(--border-radius);
      font-size: 12px;
      font-weight: 500;
    }
    .success-banner .material-symbols-outlined { font-size: 18px; }
    .banner-close {
      margin-left: auto;
      border: none;
      background: transparent;
      color: inherit;
      cursor: pointer;
      display: inline-flex;
      padding: 2px;
    }
    .banner-close .material-symbols-outlined { font-size: 16px; }

    .alert-banner {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--tavri-space-lg);
      padding: 14px 18px;
      background: var(--tavri-warning-container);
      border: 1px solid #FBD9A5;
      border-radius: var(--border-radius-lg);
      margin-bottom: var(--tavri-space-lg);
    }
    .alert-content { display: flex; align-items: flex-start; gap: 10px; }
    .alert-icon { font-size: 22px; color: var(--tavri-warning); flex-shrink: 0; }
    .alert-text { display: flex; flex-direction: column; gap: 2px; }
    .alert-text strong { font-family: var(--font-family); font-size: 13px; color: var(--tavri-on-warning-container); }
    .alert-text span { font-family: var(--font-family); font-size: 12px; color: var(--tavri-on-warning-container); }

    .day-summary {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: var(--tavri-space-md);
      margin-bottom: var(--tavri-space-lg);
    }
    @media (min-width: 900px) { .day-summary { grid-template-columns: repeat(4, 1fr); } }
    .summary-card {
      background: var(--surface-card);
      border: 1px solid var(--surface-border);
      border-radius: var(--border-radius-lg);
      padding: 16px;
      display: flex;
      align-items: flex-start;
      gap: 12px;
    }
    .summary-icon {
      width: 38px;
      height: 38px;
      border-radius: var(--border-radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .summary-icon .material-symbols-outlined { font-size: 19px; }
    .summary-info { display: flex; flex-direction: column; min-width: 0; }
    .summary-label { font-family: var(--font-family); font-size: 11px; font-weight: 500; color: var(--text-color-secondary); }
    .summary-value {
      font-family: var(--font-family);
      font-size: 22px;
      font-weight: 700;
      line-height: 28px;
      color: var(--text-color);
      font-variant-numeric: tabular-nums;
    }
    .summary-sub { font-family: var(--font-family); font-size: 11px; color: var(--text-color-secondary); }

    .filters-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      align-items: center;
      padding: 12px;
      background: var(--surface-card);
      border: 1px solid var(--surface-border);
      border-radius: var(--border-radius-lg);
      margin-bottom: var(--tavri-space-lg);
    }
    .filter-group {
      position: relative;
      flex: 1 1 240px;
      min-width: 220px;
    }
    .search-icon {
      position: absolute;
      left: 12px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--text-color-secondary);
      pointer-events: none;
      font-size: 18px;
    }
    .filter-input {
      padding-left: 38px;
      width: 100%;
      height: 38px;
      font-size: 12px;
      box-sizing: border-box;
    }
    :host ::ng-deep .tavri-dropdown .p-dropdown { width: 100%; height: 38px; align-items: center; }
    :host ::ng-deep .tavri-dropdown .p-dropdown-label { padding: 0 10px; font-size: 12px; display: flex; align-items: center; }

    .trips-section { background: var(--surface-card); border: 1px solid var(--surface-border); border-radius: var(--border-radius-lg); overflow: hidden; }
    :host ::ng-deep .trips-table .p-datatable-thead > tr > th {
      background: var(--surface-card);
      color: var(--text-color-secondary);
      font-size: 11px;
      font-weight: 600;
      padding: 12px 16px;
      border-bottom: 1px solid var(--surface-border);
    }
    :host ::ng-deep .trips-table .p-datatable-tbody > tr > td {
      padding: 12px 16px;
      font-size: 12px;
      border-bottom: 1px solid var(--surface-border);
      vertical-align: middle;
    }
    :host ::ng-deep .trips-table .p-datatable-tbody > tr.highlight-row {
      background: #FFFBF3;
    }
    .cell-stack { display: flex; flex-direction: column; gap: 2px; }
    .muted { color: var(--text-color-secondary); }
    .small { font-size: 11px; }
    .strong { font-weight: 600; }
    .regular { font-weight: 400; }
    .mono { font-family: var(--tavri-font-mono); font-size: 12px; font-variant-numeric: tabular-nums; }
    .tavri-badge { font-family: var(--font-family); font-size: 11px; font-weight: 600; }
    .action-buttons { display: flex; gap: 2px; justify-content: flex-end; align-items: center; }
    :host ::ng-deep .action-buttons .p-button { width: auto; min-width: 32px; height: 32px; }
    .table-footer { margin: 0; padding: 10px 16px; font-size: 11px; color: var(--text-color-secondary); border-top: 1px solid var(--surface-border); }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 48px 24px;
      text-align: center;
    }
    .empty-state .material-symbols-outlined { font-size: 36px; color: var(--text-color-secondary); opacity: 0.6; }
    .empty-state strong { font-size: 14px; color: var(--text-color); }
    .empty-state p { margin: 0 0 10px; font-size: 12px; color: var(--text-color-secondary); max-width: 380px; }

    .trip-detail { padding: 4px 0; }
    .drawer-title { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
    .drawer-title h3 { margin: 0 0 2px; font-size: 15px; font-weight: 600; color: var(--text-color); }
    .detail-row { display: flex; justify-content: space-between; gap: 12px; padding: 8px 0; border-bottom: 1px solid var(--surface-border); }
    .detail-label { font-size: 12px; color: var(--text-color-secondary); }
    .detail-value { font-size: 12px; font-weight: 500; color: var(--text-color); text-align: right; }
    .detail-divider { margin: 16px 0; border: none; border-top: 1px solid var(--surface-border); }
    .detail-section { font-size: 13px; font-weight: 600; margin: 0 0 12px; color: var(--text-color); }
    .timeline { display: flex; flex-direction: column; gap: 0; margin-bottom: 18px; }
    .timeline-item { display: flex; gap: 10px; position: relative; padding-bottom: 16px; }
    .timeline-item:not(:last-child)::before {
      content: '';
      position: absolute;
      left: 4px;
      top: 12px;
      bottom: 0;
      width: 1px;
      background: var(--surface-border);
    }
    .timeline-marker {
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: var(--tavri-color-accent);
      border: 2px solid var(--surface-card);
      box-shadow: 0 0 0 1px var(--tavri-color-accent);
      margin-top: 4px;
      flex-shrink: 0;
    }
    .timeline-content { display: flex; flex-direction: column; gap: 2px; }
    .timeline-content strong { font-size: 12px; font-weight: 600; color: var(--text-color); }
    .event-time { color: var(--text-color-secondary); font-size: 11px; }
    .detail-actions { display: flex; gap: 8px; margin-top: 16px; }
    .detail-actions .p-button { flex: 1; }

    .replace-form, .incident-form { padding: 4px 0; }
    .replace-header { font-size: 13px; margin: 0 0 16px; color: var(--text-color); }
    .form-field { margin-bottom: 14px; display: flex; flex-direction: column; gap: 5px; }
    .form-field label { font-size: 12px; font-weight: 600; color: var(--text-color); }
    .required { color: var(--tavri-error); }
    .full-width { width: 100%; box-sizing: border-box; font-size: 12px; }
    :host ::ng-deep .form-field .p-dropdown { width: 100%; }
    .dialog-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 16px; }
  `]
})
export class OperationalPanelComponent {
  private router = inject(Router);

  searchQuery = '';
  selectedShift = 'all';
  selectedBranch = 'all';
  selectedStatus = 'all';

  tripDrawerVisible = false;
  replaceModalVisible = false;
  incidentModalVisible = false;
  selectedTrip: Trip | null = null;
  replaceTrip: Trip | null = null;
  incidentTrip: Trip | null = null;
  replaceType = '';
  replaceReason = '';
  newVehicle = '';
  newDriver = '';
  incidentCategory = '';
  incidentDescription = '';
  successMessage = '';

  dayKpis = signal<KPI[]>([
    { label: 'Em andamento', value: '14', sub: '92,8% no horário', icon: 'directions_bus', color: '#64849E', bgColor: '#EDF2F7' },
    { label: 'Concluídas hoje', value: '38', sub: 'de 64 programadas', icon: 'check_circle', color: '#15803D', bgColor: '#ECFDF5' },
    { label: 'Em atraso', value: '2', sub: 'Acima de 10 min', icon: 'schedule', color: '#B45309', bgColor: '#FEF6E6' },
    { label: 'Ocorrências abertas', value: '3', sub: '1 crítica · 2 moderadas', icon: 'warning', color: '#B91C1C', bgColor: '#FEF2F2' }
  ]);

  activeAlert = {
    title: 'Atraso +14 min na Linha L-208 · Metalúrgica Sul S.A. (CTR-2025-008)',
    message: 'Congestionamento na Rod. Anchieta km 22. Veículo VN-219 · Motorista Rogério Nascimento · 41 passageiros a bordo.'
  };

  trips: Trip[] = [
    {
      id: 't1', code: 'VG-1912-01', line: 'L-104', contract: 'CTR-2026-014', company: 'BioFarma Labs', branch: 'sp', branchLabel: 'SP Capital',
      schedule: '06:00', actualSchedule: '06:02', vehicle: 'VN-402', capacity: 46, driver: 'João Carlos Silva', passengers: 42, status: 'completed',
      events: [
        { time: '06:00', title: 'Viagem programada', description: 'Linha L-104 · Turno Manhã' },
        { time: '06:02', title: 'Início da viagem', description: '2 min de atraso na saída' },
        { time: '06:35', title: 'Viagem concluída', description: '42 passageiros embarcados' }
      ]
    },
    {
      id: 't2', code: 'VG-1912-04', line: 'L-208', contract: 'CTR-2025-008', company: 'Metalúrgica Sul S.A.', branch: 'abc', branchLabel: 'ABC Paulista',
      schedule: '13:30', actualSchedule: '13:44 (+14m)', delay: 14, vehicle: 'VN-219', capacity: 44, driver: 'Rogério Nascimento', passengers: 41, status: 'delayed',
      events: [
        { time: '13:30', title: 'Viagem programada', description: 'Linha L-208 · Turno Tarde' },
        { time: '13:38', title: 'Trânsito intenso', description: 'Congestionamento na Rod. Anchieta km 22' },
        { time: '13:44', title: 'Saída registrada', description: '+14 min de atraso' }
      ]
    },
    {
      id: 't3', code: 'VG-1912-11', line: 'L-315', contract: 'CTR-2026-022', company: 'TechPark Corporativo', branch: 'sp', branchLabel: 'SP Capital',
      schedule: '14:00', actualSchedule: '14:00', vehicle: 'VN-508', capacity: 28, driver: 'Anderson Pereira Costa', passengers: 24, status: 'in_progress',
      events: [
        { time: '14:00', title: 'Viagem programada', description: 'Linha L-315 · Turno Tarde' },
        { time: '14:00', title: 'Início da viagem', description: 'Saída no horário previsto' }
      ]
    },
    {
      id: 't4', code: 'VG-1912-14', line: 'L-402', contract: 'CTR-2026-019', company: 'Grupo Logística Paulista', branch: 'campinas', branchLabel: 'Campinas',
      schedule: '15:00', actualSchedule: '15:01', vehicle: 'VN-114', capacity: 46, driver: 'Marcos Antônio Oliveira', passengers: 38, status: 'in_progress',
      events: [
        { time: '15:00', title: 'Viagem programada', description: 'Linha L-402 · Turno Tarde' },
        { time: '15:01', title: 'Início da viagem', description: '1 min de atraso na saída' }
      ]
    },
    {
      id: 't5', code: 'VG-1912-17', line: 'L-104', contract: 'CTR-2026-014', company: 'BioFarma Labs', branch: 'sp', branchLabel: 'SP Capital',
      schedule: '18:30', actualSchedule: 'Previsto', vehicle: 'VN-405', capacity: 46, driver: 'João Carlos Silva', passengers: 40, status: 'confirmed',
      events: [
        { time: '18:30', title: 'Viagem programada', description: 'Linha L-104 · Retorno' },
        { time: '18:10', title: 'Veículo e motorista confirmados', description: 'VN-405 · João Carlos Silva' }
      ]
    },
    {
      id: 't6', code: 'VG-1912-18', line: 'L-210', contract: 'CTR-2025-008', company: 'Metalúrgica Sul S.A.', branch: 'abc', branchLabel: 'ABC Paulista',
      schedule: '22:00', actualSchedule: 'Previsto', vehicle: 'VN-301', capacity: 44, driver: 'Valdir Mendes Júnior', passengers: 35, status: 'scheduled',
      events: [
        { time: '22:00', title: 'Viagem programada', description: 'Linha L-210 · Turno Noite' },
        { time: '21:40', title: 'Aguardando alocação', description: 'Veículo e motorista previstos' }
      ]
    }
  ];

  shiftOptions = [
    { label: 'Todos os turnos', value: 'all' },
    { label: 'Manhã (05:00–12:59)', value: 'morning' },
    { label: 'Tarde (13:00–18:59)', value: 'afternoon' },
    { label: 'Noite (19:00–04:59)', value: 'night' }
  ];

  branchOptions = [
    { label: 'Todas as unidades', value: 'all' },
    { label: 'Filial SP Capital', value: 'sp' },
    { label: 'Filial Campinas', value: 'campinas' },
    { label: 'Filial ABC Paulista', value: 'abc' }
  ];

  statusOptions = [
    { label: 'Todos os status', value: 'all' },
    { label: 'Em andamento', value: 'in_progress' },
    { label: 'Atrasada', value: 'delayed' },
    { label: 'Confirmada', value: 'confirmed' },
    { label: 'Concluída', value: 'completed' },
    { label: 'Planejada', value: 'scheduled' }
  ];

  replaceOptions = [
    { label: 'Veículo', value: 'vehicle' },
    { label: 'Motorista', value: 'driver' }
  ];

  availableVehicles = [
    { label: 'VN-412 · Ônibus 46 lugares (Disponível)', value: 'VN-412', capacity: 46 },
    { label: 'VN-309 · Ônibus 44 lugares (Disponível)', value: 'VN-309', capacity: 44 }
  ];

  availableDrivers = [
    { label: 'Anderson Pereira Costa (CNH D · Disponível)', value: 'Anderson Pereira Costa' },
    { label: 'Marcos Antônio Oliveira (CNH E · Disponível)', value: 'Marcos Antônio Oliveira' }
  ];

  incidentCategories = [
    { label: 'Atraso por trânsito / via', value: 'delay' },
    { label: 'Falha mecânica preventiva', value: 'mechanical' },
    { label: 'Desvio de itinerário', value: 'route_deviation' },
    { label: 'Ocorrência com passageiro', value: 'passenger' }
  ];

  get filteredTrips(): Trip[] {
    const query = this.searchQuery.trim().toLowerCase();
    return this.trips.filter(t => {
      if (query) {
        const haystack = `${t.line} ${t.company} ${t.vehicle} ${t.driver} ${t.contract}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      if (this.selectedShift !== 'all') {
        const hour = parseInt(t.schedule.split(':')[0], 10);
        if (this.selectedShift === 'morning' && (hour < 5 || hour > 12)) return false;
        if (this.selectedShift === 'afternoon' && (hour < 13 || hour > 18)) return false;
        if (this.selectedShift === 'night' && hour >= 5 && hour <= 18) return false;
      }
      if (this.selectedBranch !== 'all' && t.branch !== this.selectedBranch) return false;
      if (this.selectedStatus !== 'all' && t.status !== this.selectedStatus) return false;
      return true;
    });
  }

  newTrip() {
    this.router.navigate(['/viagens'], { queryParams: { nova: 1 } });
  }

  clearFilters() {
    this.searchQuery = '';
    this.selectedShift = 'all';
    this.selectedBranch = 'all';
    this.selectedStatus = 'all';
  }

  openTripDrawer(trip?: Trip) {
    this.selectedTrip = trip ?? this.filteredTrips[0] ?? this.trips[0];
    this.tripDrawerVisible = true;
  }

  startTrip() {
    if (!this.selectedTrip) return;
    this.selectedTrip.status = 'in_progress';
    this.selectedTrip.events = [...this.selectedTrip.events, { time: this.nowTime(), title: 'Viagem iniciada', description: 'Início registrado pelo operador' }];
    this.notify(`Viagem ${this.selectedTrip.line} iniciada.`);
  }

  completeTrip() {
    if (!this.selectedTrip) return;
    this.selectedTrip.status = 'completed';
    this.selectedTrip.actualSchedule = this.nowTime();
    this.selectedTrip.events = [...this.selectedTrip.events, { time: this.nowTime(), title: 'Viagem concluída', description: `${this.selectedTrip.passengers} passageiros transportados` }];
    this.notify(`Viagem ${this.selectedTrip.line} concluída.`);
    this.tripDrawerVisible = false;
  }

  openReplaceModal(trip?: Trip) {
    this.replaceTrip = trip ?? null;
    this.replaceType = '';
    this.replaceReason = '';
    this.newVehicle = '';
    this.newDriver = '';
    this.replaceModalVisible = true;
  }

  openIncidentModal(trip?: Trip) {
    this.incidentTrip = trip ?? null;
    this.incidentCategory = '';
    this.incidentDescription = '';
    this.incidentModalVisible = true;
  }

  confirmReplace() {
    if (!this.replaceTrip || !this.replaceReason) return;
    if (this.replaceType === 'vehicle' && this.newVehicle) {
      const selected = this.availableVehicles.find(v => v.value === this.newVehicle);
      this.replaceTrip.vehicle = this.newVehicle;
      this.replaceTrip.capacity = selected?.capacity ?? this.replaceTrip.capacity;
    }
    if (this.replaceType === 'driver' && this.newDriver) {
      this.replaceTrip.driver = this.newDriver;
    }
    this.replaceTrip.events = [
      ...this.replaceTrip.events,
      { time: this.nowTime(), title: this.replaceType === 'vehicle' ? `Veículo substituído por ${this.newVehicle}` : `Motorista substituído por ${this.newDriver}`, description: `Motivo: ${this.replaceReason}` }
    ];
    this.notify('Substituição registrada com sucesso.');
    this.replaceModalVisible = false;
  }

  confirmIncident() {
    if (!this.incidentCategory || !this.incidentDescription) return;
    const label = this.incidentCategories.find(c => c.value === this.incidentCategory)?.label ?? this.incidentCategory;
    if (this.incidentTrip) {
      this.incidentTrip.status = 'incident';
      this.incidentTrip.events = [
        ...this.incidentTrip.events,
        { time: this.nowTime(), title: `Ocorrência registrada: ${label}`, description: this.incidentDescription }
      ];
    }
    this.notify(`Ocorrência registrada: ${label}.`);
    this.incidentModalVisible = false;
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      scheduled: 'Planejada',
      confirmed: 'Confirmada',
      in_progress: 'Em andamento',
      delayed: 'Atrasada',
      completed: 'Concluída',
      cancelled: 'Cancelada',
      incident: 'Em ocorrência'
    };
    return labels[status] || status;
  }

  getStatusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' {
    const map: Record<string, 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast'> = {
      scheduled: 'secondary',
      confirmed: 'info',
      in_progress: 'info',
      delayed: 'warn',
      completed: 'success',
      cancelled: 'contrast',
      incident: 'danger'
    };
    return map[status] || 'secondary';
  }

  private notify(message: string) {
    this.successMessage = message;
    setTimeout(() => {
      if (this.successMessage === message) this.successMessage = '';
    }, 4500);
  }

  private nowTime(): string {
    return new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }
}
