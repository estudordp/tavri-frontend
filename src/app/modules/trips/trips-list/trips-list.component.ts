import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { downloadCsv } from '../../../core/utils/csv';

type TripStatus = 'in_progress' | 'confirmed' | 'scheduled' | 'completed' | 'cancelled' | 'not_done';

interface ProgramTrip {
  id: string;
  code: string;
  line: string;
  routeName: string;
  time: string;
  shift: 'Manhã' | 'Tarde' | 'Noite';
  kind: 'Recorrente' | 'Avulsa';
  company: string;
  contract: string;
  vehicle: string;
  vehicleType: string;
  driver: string;
  passengers: number;
  capacity: number;
  status: TripStatus;
  conflict?: boolean;
  events: { time: string; title: string; description?: string }[];
}

@Component({
  selector: 'app-trips-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, TableModule, TagModule, DropdownModule, InputTextModule, DialogModule],
  template: `
    <section class="page-header">
      <div>
        <h1 class="page-title">Programação e viagens</h1>
        <p class="page-subtitle">Grade diária por turno, calendário semanal, alocação de veículos e motoristas e controle de execução.</p>
      </div>
      <div class="header-actions">
        <button pButton pRipple label="Exportar grade" icon="pi pi-download" class="p-button-secondary" (click)="exportGrade()"></button>
        <button pButton pRipple label="Nova viagem" icon="pi pi-plus" class="p-button-primary" (click)="openNewTripModal()"></button>
      </div>
    </section>

    <div class="success-banner" *ngIf="successMessage">
      <span class="material-symbols-outlined">check_circle</span>
      <span>{{ successMessage }}</span>
    </div>

    <section class="kpi-grid">
      <article class="kpi-card">
        <div class="kpi-icon"><span class="material-symbols-outlined">event_note</span></div>
        <div class="kpi-body"><span class="kpi-label">Programadas (19/12)</span><span class="kpi-value">48 viagens</span><span class="kpi-sub">32 confirmadas · 16 planejadas</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon green"><span class="material-symbols-outlined">directions_bus</span></div>
        <div class="kpi-body"><span class="kpi-label">Em andamento agora</span><span class="kpi-value">14 viagens</span><span class="kpi-sub">100% na janela prevista</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon amber"><span class="material-symbols-outlined">task_alt</span></div>
        <div class="kpi-body"><span class="kpi-label">Concluídas / Não realizadas</span><span class="kpi-value">29 / 1</span><span class="kpi-sub">96,7% de cumprimento</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon red"><span class="material-symbols-outlined">warning</span></div>
        <div class="kpi-body"><span class="kpi-label">Conflitos de alocação</span><span class="kpi-value">{{ conflictCount }} alertas</span><span class="kpi-sub">1 veículo · 1 motorista</span></div>
      </article>
    </section>

    <div class="conflict-banner" *ngIf="conflictCount > 0">
      <span class="material-symbols-outlined">error</span>
      <div>
        <strong>Conflito de disponibilidade</strong>
        <span>Veículo VGN-4821 está alocado simultaneamente na linha L-104 (06:30) e L-208 (06:45).</span>
      </div>
      <button pButton pRipple label="Resolver conflito" class="p-button-secondary p-button-sm" (click)="resolveVehicleConflict()"></button>
    </div>

    <div class="tabs-bar" role="tablist">
      <button type="button" class="tab-btn" [class.active]="activeTab === 'daily'" (click)="activeTab = 'daily'">Grade diária</button>
      <button type="button" class="tab-btn" [class.active]="activeTab === 'week'" (click)="activeTab = 'week'">Calendário semanal</button>
      <button type="button" class="tab-btn" [class.active]="activeTab === 'conflicts'" (click)="activeTab = 'conflicts'">Alocações e conflitos ({{ conflictCount }})</button>
    </div>

    @if (activeTab === 'daily') {
      <section class="filters-bar">
        <div class="filter-group">
          <span class="material-symbols-outlined search-icon">search</span>
          <input type="search" pInputText placeholder="Buscar viagem, linha, placa ou motorista..." [(ngModel)]="searchQuery" class="filter-input" aria-label="Buscar viagens">
        </div>
        <p-dropdown [options]="shiftOptions" [(ngModel)]="selectedShift" optionLabel="label" optionValue="value" placeholder="Todos os turnos" [style]="{width:'170px'}" styleClass="tavri-dropdown"></p-dropdown>
        <p-dropdown [options]="statusOptions" [(ngModel)]="selectedStatus" optionLabel="label" optionValue="value" placeholder="Todos os status" [style]="{width:'180px'}" styleClass="tavri-dropdown"></p-dropdown>
        <button pButton pRipple label="Limpar filtros" icon="pi pi-filter-slash" class="p-button-secondary" (click)="clearFilters()"></button>
      </section>

      <article class="card-container">
        <p-table *ngIf="filteredTrips.length > 0" [value]="filteredTrips" [paginator]="filteredTrips.length > 10" [rows]="10" responsiveLayout="scroll">
          <ng-template pTemplate="header">
            <tr>
              <th>Horário / Turno</th>
              <th>Viagem / Linha</th>
              <th>Contrato / Empresa</th>
              <th>Veículo / Motorista</th>
              <th>Lotação</th>
              <th>Status</th>
              <th style="text-align: right">Ação</th>
            </tr>
          </ng-template>
          <ng-template pTemplate="body" let-trip>
            <tr>
              <td><strong class="mono">{{ trip.time }}</strong><div class="muted small">{{ trip.shift }} · {{ trip.kind }}</div></td>
              <td><strong>{{ trip.code }} · {{ trip.line }}</strong><div class="muted small">{{ trip.routeName }}</div></td>
              <td><strong>{{ trip.company }}</strong><div class="muted small">{{ trip.contract }}</div></td>
              <td><strong><span class="mono">{{ trip.vehicle }}</span> <span class="muted small">({{ trip.vehicleType }})</span></strong><div class="muted small" [class.conflict-text]="trip.conflict">{{ trip.driver }}</div></td>
              <td class="mono">{{ trip.passengers }} / {{ trip.capacity }} lug.</td>
              <td><p-tag [value]="statusLabel(trip.status)" [severity]="statusSeverity(trip.status)"></p-tag></td>
              <td style="text-align: right"><button pButton pRipple label="Abrir detalhe" class="p-button-text p-button-sm" (click)="openDetail(trip)"></button></td>
            </tr>
          </ng-template>
        </p-table>

        <div class="empty-state" *ngIf="filteredTrips.length === 0">
          <span class="material-symbols-outlined">event_busy</span>
          <strong>Nenhuma viagem encontrada</strong>
          <p>Ajuste os filtros de turno ou status para visualizar a programação.</p>
          <button pButton pRipple label="Limpar filtros" class="p-button-secondary" (click)="clearFilters()"></button>
        </div>
        <p class="table-footer">Exibindo {{ filteredTrips.length }} de {{ trips.length }} viagens filtradas · 312 viagens programadas na semana</p>
      </article>
    }

    @if (activeTab === 'week') {
      <article class="card-container">
        <div class="card-head">
          <div>
            <h2 class="card-title">Semana de 14/12/2026 a 20/12/2026</h2>
            <p class="card-subtitle">312 viagens programadas · toque em um dia para filtrar a grade diária</p>
          </div>
        </div>
        <div class="week-grid">
          @for (day of weekDays; track day.label) {
            <button type="button" class="day-card" [class.today]="day.today" (click)="selectDay(day)">
              <span class="day-name">{{ day.label }}{{ day.today ? ' (Hoje)' : '' }}</span>
              <strong class="mono">{{ day.count }} viagens</strong>
              <span class="day-note" [class.today-note]="day.today">{{ day.note }}</span>
            </button>
          }
        </div>
      </article>
    }

    @if (activeTab === 'conflicts') {
      <div class="panel-stack">
        <article class="card-container" *ngIf="conflictCount > 0">
          <div class="conflict-item">
            <span class="material-symbols-outlined conflict-icon">error</span>
            <div>
              <strong>Conflito de veículo: VGN-4821</strong>
              <p class="muted small">Alocado em VG-1912-01 (L-104) e VG-1912-04 (L-208) com sobreposição de horário às 06:30.</p>
            </div>
            <div class="conflict-actions">
              <button pButton pRipple label="Alocar veículo reserva (VGN-4829)" class="p-button-secondary p-button-sm" (click)="resolveVehicleConflict()"></button>
            </div>
          </div>
        </article>
        <article class="card-container" *ngIf="driverConflict">
          <div class="conflict-item">
            <span class="material-symbols-outlined conflict-icon">warning</span>
            <div>
              <strong>Motorista sem escala: VG-1912-07 (L-104)</strong>
              <p class="muted small">Motorista titular em folga compensatória. Necessário indicar substituto para o próximo ciclo.</p>
            </div>
            <div class="conflict-actions">
              <button pButton pRipple label="Atribuir motorista" class="p-button-secondary p-button-sm" (click)="resolveDriverConflict()"></button>
            </div>
          </div>
        </article>
        <article class="card-container" *ngIf="conflictCount === 0">
          <div class="empty-state">
            <span class="material-symbols-outlined">check_circle</span>
            <strong>Nenhum conflito pendente</strong>
            <p>Todas as alocações de veículos e motoristas estão regulares.</p>
          </div>
        </article>
      </div>
    }

    <!-- Trip detail modal -->
    <p-dialog [(visible)]="detailVisible" [header]="selectedTrip ? selectedTrip.code + ' · ' + selectedTrip.line + ' · ' + selectedTrip.company : 'Viagem'" [modal]="true" [style]="{ width: '560px' }" [draggable]="false" [resizable]="false">
      <div *ngIf="selectedTrip" class="trip-detail">
        <div class="detail-head">
          <div>
            <h3>{{ selectedTrip.code }} · {{ selectedTrip.line }} · {{ selectedTrip.company }}</h3>
            <p class="muted small">{{ selectedTrip.routeName }} · {{ selectedTrip.shift }} · {{ selectedTrip.kind }}</p>
          </div>
          <p-tag [value]="statusLabel(selectedTrip.status)" [severity]="statusSeverity(selectedTrip.status)"></p-tag>
        </div>

        <h4 class="section-title">Previsto vs. Realizado</h4>
        <div class="prev-real">
          <div><span class="muted small">Previsto</span><strong class="mono">{{ selectedTrip.time }}</strong></div>
        </div>

        <h4 class="section-title">Timeline de execução</h4>
        <div class="timeline">
          @for (evt of selectedTrip.events; track evt.time + evt.title) {
            <div class="timeline-item">
              <div class="timeline-marker"></div>
              <div class="timeline-content">
                <span class="event-time mono">{{ evt.time }}</span>
                <strong>{{ evt.title }}</strong>
                <span class="muted small" *ngIf="evt.description">{{ evt.description }}</span>
              </div>
            </div>
          }
        </div>
        <div class="dialog-actions">
          <button pButton pRipple label="Fechar" class="p-button-secondary" (click)="detailVisible = false"></button>
        </div>
      </div>
    </p-dialog>

    <!-- New trip modal -->
    <p-dialog [(visible)]="newTripVisible" header="Programar nova viagem" [modal]="true" [style]="{ width: '540px' }" [draggable]="false" [resizable]="false">
      <div class="form-dialog">
        <div class="form-field">
          <label>Tipo de programação <span class="required">*</span></label>
          <select name="newTripKind" [(ngModel)]="newTrip.kind">
            <option value="Recorrente">Viagem recorrente</option>
            <option value="Avulsa">Viagem avulsa</option>
          </select>
        </div>
        <div class="form-field">
          <label>Linha / Contrato <span class="required">*</span></label>
          <select name="newTripLine" [(ngModel)]="newTrip.line">
            <option value="" disabled>Selecione</option>
            <option value="L-104|BioFarma Labs Ltda|CTR-2026-014|Barra Funda → Jaguaré">L-104 · BioFarma Labs Ltda</option>
            <option value="L-208|Metalúrgica Sul S.A.|CTR-2025-008|Santo André → Planta Sul">L-208 · Metalúrgica Sul S.A.</option>
            <option value="L-315|Grupo Logística Paulista|CTR-2026-019|Campinas → Centro Logístico">L-315 · Grupo Logística Paulista</option>
          </select>
        </div>
        <div class="form-grid">
          <div class="form-field">
            <label>Veículo <span class="required">*</span></label>
            <select name="newTripVehicle" [(ngModel)]="newTrip.vehicle">
              <option value="" disabled>Selecione</option>
              <option value="VGN-4829|Ônibus">VGN-4829 · Ônibus 46 lug. (Livre)</option>
              <option value="VGN-3109|Micro-ônibus">VGN-3109 · Micro-ônibus 28 lug.</option>
            </select>
          </div>
          <div class="form-field">
            <label>Motorista <span class="required">*</span></label>
            <select name="newTripDriver" [(ngModel)]="newTrip.driver">
              <option value="" disabled>Selecione</option>
              <option value="Carlos Eduardo Silva">Carlos Eduardo Silva (Disponível)</option>
              <option value="Rafael Pereira Costa">Rafael Pereira Costa (Disponível)</option>
            </select>
          </div>
        </div>
        <div class="dialog-actions">
          <button pButton pRipple label="Cancelar" class="p-button-secondary" (click)="newTripVisible = false"></button>
          <button pButton pRipple label="Confirmar programação" class="p-button-primary" [disabled]="!newTrip.line || !newTrip.vehicle || !newTrip.driver" (click)="createTrip()"></button>
        </div>
      </div>
    </p-dialog>
  `,
  styles: [`
    :host { display: block; }
    .conflict-banner { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 12px 16px; margin-bottom: 14px; border: 1px solid #FECACA; background: var(--tavri-error-container); border-radius: var(--border-radius-lg); color: var(--tavri-on-error-container); font-size: 12px; }
    .conflict-banner > .material-symbols-outlined { font-size: 20px; color: var(--tavri-error); }
    .conflict-banner div { display: flex; flex-direction: column; gap: 2px; flex: 1; min-width: 240px; }
    .conflict-banner strong { font-size: 12px; font-weight: 700; }
    .conflict-text { color: var(--tavri-error); font-weight: 600; }
    .week-grid { display: grid; grid-template-columns: repeat(7, minmax(110px, 1fr)); gap: 10px; overflow-x: auto; }
    .day-card { border: 1px solid var(--surface-border); border-radius: var(--border-radius-lg); background: var(--surface-card); padding: 12px; display: flex; flex-direction: column; gap: 3px; align-items: center; cursor: pointer; font-family: var(--font-family); }
    .day-card:hover { border-color: var(--tavri-color-primary); }
    .day-card.today { border-color: var(--tavri-color-primary); background: #EEF3F7; }
    .day-name { font-size: 10px; font-weight: 700; color: var(--text-color-secondary); text-transform: uppercase; letter-spacing: 0.04em; text-align: center; }
    .day-card strong { font-size: 14px; color: var(--text-color); }
    .day-note { font-size: 10px; color: var(--tavri-on-success-container); text-align: center; line-height: 1.35; }
    .day-note.today-note { color: var(--tavri-on-info-container); font-weight: 600; }
    .prev-real { display: flex; gap: 10px; margin-bottom: 12px; }
    .prev-real div { display: flex; flex-direction: column; gap: 2px; padding: 8px 10px; border: 1px solid var(--surface-border); border-radius: var(--border-radius); flex: 1; }
    .panel-stack { display: flex; flex-direction: column; gap: 12px; }
    .conflict-item { display: flex; align-items: flex-start; gap: 12px; flex-wrap: wrap; }
    .conflict-icon { font-size: 22px; color: var(--tavri-color-error); flex-shrink: 0; }
    .conflict-item > div:nth-child(2) { flex: 1; min-width: 220px; }
    .conflict-item strong { font-size: 13px; color: var(--text-color); }
    .conflict-item p { margin: 3px 0 0; }
    .conflict-actions { display: flex; gap: 8px; }
    .detail-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 12px; }
    .detail-head h3 { margin: 0 0 2px; font-size: 15px; font-weight: 700; color: var(--text-color); }
    .detail-head p { margin: 0; }
    .detail-info { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 12px; }
    .detail-info div { display: flex; flex-direction: column; gap: 2px; padding: 8px 10px; border: 1px solid var(--surface-border); border-radius: var(--border-radius); }
    .detail-info strong { font-size: 12px; }
    .section-title { margin: 8px 0 8px; font-size: 12px; font-weight: 700; color: var(--text-color); }
    .timeline { display: flex; flex-direction: column; margin-bottom: 4px; }
    .timeline-item { display: flex; gap: 10px; position: relative; padding-bottom: 14px; }
    .timeline-item:not(:last-child)::before { content: ''; position: absolute; left: 4px; top: 12px; bottom: 0; width: 1px; background: var(--surface-border); }
    .timeline-marker { width: 9px; height: 9px; border-radius: 50%; background: var(--tavri-color-accent); margin-top: 4px; flex-shrink: 0; }
    .timeline-content { display: flex; flex-direction: column; gap: 2px; }
    .event-time { font-size: 11px; color: var(--text-color-secondary); }
    .timeline-content strong { font-size: 12px; font-weight: 600; color: var(--text-color); }
    .form-dialog { display: flex; flex-direction: column; }
    .form-dialog input, .form-dialog select { width: 100%; box-sizing: border-box; height: 38px; border: 1px solid var(--surface-border); border-radius: var(--border-radius-md); font-family: var(--font-family); font-size: 12px; padding: 0 10px; outline: none; }
    .form-dialog input:focus, .form-dialog select:focus { border-color: var(--tavri-color-primary); box-shadow: 0 0 0 3px rgba(43,58,74,0.1); }
  `]
})
export class TripsListComponent implements OnInit {
  private route = inject(ActivatedRoute);

  activeTab: 'daily' | 'week' | 'conflicts' = 'daily';
  searchQuery = '';
  selectedShift = 'all';
  selectedStatus = 'all';
  successMessage = '';
  conflictCount = 2;
  driverConflict = true;
  detailVisible = false;
  newTripVisible = false;
  selectedTrip: ProgramTrip | null = null;
  newTrip = { kind: 'Recorrente', line: '', vehicle: '', driver: '' };

  weekDays = [
    { label: 'Seg · 14/12', count: 52, note: '100% concluídas', day: '14/12', today: false },
    { label: 'Ter · 15/12', count: 52, note: '100% concluídas', day: '15/12', today: false },
    { label: 'Qua · 16/12', count: 52, note: '51 concl. · 1 canc.', day: '16/12', today: false },
    { label: 'Qui · 17/12', count: 52, note: '100% concluídas', day: '17/12', today: false },
    { label: 'Sex · 18/12', count: 50, note: '100% concluídas', day: '18/12', today: false },
    { label: 'Sáb · 19/12', count: 48, note: '14 em andamento', day: '19/12', today: true },
    { label: 'Dom · 20/12', count: 6, note: 'Plantão industrial', day: '20/12', today: false }
  ];

  trips: ProgramTrip[] = [
    {
      id: '1', code: 'VG-1912-01', line: 'L-104', routeName: 'Barra Funda → Jaguaré', time: '05:40 → 06:35', shift: 'Manhã', kind: 'Recorrente',
      company: 'BioFarma Labs Ltda', contract: 'CTR-2026-014', vehicle: 'VGN-4821', vehicleType: 'Ônibus', driver: 'Carlos Eduardo Silva', passengers: 42, capacity: 46, status: 'completed',
      events: [
        { time: '05:15', title: 'Checklist de saída aprovado', description: 'Garagem Lapa' },
        { time: '05:41', title: 'Início do embarque', description: 'Parada Barra Funda (22 passageiros)' },
        { time: '06:33', title: 'Desembarque concluído', description: 'BioFarma Unidade Jaguaré' }
      ]
    },
    {
      id: '2', code: 'VG-1912-04', line: 'L-208', routeName: 'Santo André → Planta Sul', time: '06:30 → 07:45', shift: 'Manhã', kind: 'Recorrente',
      company: 'Metalúrgica Sul S.A.', contract: 'CTR-2025-008', vehicle: 'VGN-4821', vehicleType: 'Conflito', driver: 'Marcos Vinícius Lima', passengers: 38, capacity: 46, status: 'in_progress', conflict: true,
      events: [{ time: '06:30', title: 'Viagem iniciada', description: 'Em rota com 38 passageiros' }, { time: '06:45', title: 'Alerta de conflito de alocação', description: 'Veículo também alocado na L-104' }]
    },
    {
      id: '3', code: 'VG-1912-11', line: 'L-315', routeName: 'Campinas → Centro Logístico', time: '13:20 → 14:25', shift: 'Tarde', kind: 'Recorrente',
      company: 'Grupo Logística Paulista', contract: 'CTR-2026-019', vehicle: 'VGN-3109', vehicleType: 'Micro-ônibus', driver: 'Rafael Pereira Costa', passengers: 24, capacity: 28, status: 'confirmed',
      events: [{ time: '13:20', title: 'Viagem confirmada', description: 'Veículo e motorista alocados' }]
    },
    {
      id: '4', code: 'VG-1912-18', line: 'L-402', routeName: 'TechPark → Metrô Butantã', time: '22:10 → 23:05', shift: 'Noite', kind: 'Avulsa',
      company: 'TechPark Corporativo', contract: 'CTR-2026-022', vehicle: 'VGN-2204', vehicleType: 'Van', driver: 'Juliana Mendes', passengers: 14, capacity: 15, status: 'scheduled',
      events: [{ time: '22:10', title: 'Viagem programada', description: 'Aguardando início do turno noturno' }]
    },
    {
      id: '5', code: 'VG-1912-07', line: 'L-104', routeName: 'Osasco → Jaguaré', time: '07:15 → 08:10', shift: 'Manhã', kind: 'Avulsa',
      company: 'BioFarma Labs Ltda', contract: 'CTR-2026-014', vehicle: 'VGN-1102', vehicleType: 'Van', driver: 'Sem motorista alocado', passengers: 0, capacity: 15, status: 'not_done',
      events: [{ time: '07:15', title: 'Viagem não realizada', description: 'Sem motorista alocado' }]
    }
  ];

  shiftOptions = [
    { label: 'Todos os turnos', value: 'all' },
    { label: 'Turno Manhã', value: 'Manhã' },
    { label: 'Turno Tarde', value: 'Tarde' },
    { label: 'Turno Noite', value: 'Noite' }
  ];

  statusOptions = [
    { label: 'Todos os status', value: 'all' },
    { label: 'Em andamento', value: 'in_progress' },
    { label: 'Confirmada', value: 'confirmed' },
    { label: 'Planejada', value: 'scheduled' },
    { label: 'Concluída', value: 'completed' },
    { label: 'Cancelada', value: 'cancelled' },
    { label: 'Não realizada', value: 'not_done' }
  ];

  get filteredTrips(): ProgramTrip[] {
    const query = this.searchQuery.trim().toLowerCase();
    return this.trips.filter(t => {
      if (query && !`${t.code} ${t.line} ${t.company} ${t.vehicle} ${t.driver}`.toLowerCase().includes(query)) return false;
      if (this.selectedShift !== 'all' && t.shift !== this.selectedShift) return false;
      if (this.selectedStatus !== 'all' && t.status !== this.selectedStatus) return false;
      return true;
    });
  }

  statusLabel(status: TripStatus): string {
    return { in_progress: 'Em andamento', confirmed: 'Confirmada', scheduled: 'Planejada', completed: 'Concluída', cancelled: 'Cancelada', not_done: 'Não realizada' }[status];
  }

  statusSeverity(status: TripStatus): 'info' | 'success' | 'secondary' | 'contrast' | 'danger' {
    return { in_progress: 'info', confirmed: 'info', scheduled: 'secondary', completed: 'success', cancelled: 'contrast', not_done: 'danger' }[status] as 'info' | 'success' | 'secondary' | 'contrast' | 'danger';
  }

  ngOnInit() {
    if (this.route.snapshot.queryParamMap.get('nova')) {
      this.openNewTripModal();
    }
  }

  clearFilters() {
    this.searchQuery = '';
    this.selectedShift = 'all';
    this.selectedStatus = 'all';
  }

  resolveVehicleConflict() {
    const conflicted = this.trips.find(t => t.conflict);
    if (conflicted) {
      conflicted.vehicle = 'VGN-4829';
      conflicted.vehicleType = 'Ônibus';
      conflicted.conflict = false;
      conflicted.events = [...conflicted.events, { time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }), title: 'Veículo reserva alocado', description: 'VGN-4829 atribuído à viagem' }];
      this.trips = [...this.trips];
    }
    this.conflictCount = Math.max(0, this.conflictCount - 1);
    this.successMessage = 'Conflito de veículo resolvido com a alocação do veículo reserva VGN-4829.';
  }

  resolveDriverConflict() {
    const unassigned = this.trips.find(t => t.code === 'VG-1912-07');
    if (unassigned) {
      unassigned.driver = 'Rafael Pereira Costa';
      unassigned.status = 'scheduled';
      unassigned.events = [...unassigned.events, { time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }), title: 'Motorista substituto atribuído', description: 'Rafael Pereira Costa' }];
      this.trips = [...this.trips];
    }
    this.driverConflict = false;
    this.conflictCount = Math.max(0, this.conflictCount - 1);
    this.successMessage = 'Motorista substituto atribuído à viagem VG-1912-07 (L-104).';
  }

  selectDay(day: { label: string; day: string }) {
    this.activeTab = 'daily';
    this.successMessage = `Grade filtrada para ${day.day}/2026.`;
  }

  openDetail(trip: ProgramTrip) {
    this.selectedTrip = trip;
    this.detailVisible = true;
  }

  openNewTripModal() {
    this.newTrip = { kind: 'Recorrente', line: '', vehicle: '', driver: '' };
    this.newTripVisible = true;
  }

  createTrip() {
    if (!this.newTrip.line || !this.newTrip.vehicle || !this.newTrip.driver) return;
    const [line, company, contract, routeName] = this.newTrip.line.split('|');
    const [vehicle, vehicleType] = this.newTrip.vehicle.split('|');
    const created: ProgramTrip = {
      id: String(Date.now()),
      code: `VG-1912-${String(20 + this.trips.length).padStart(2, '0')}`,
      line,
      routeName,
      time: '08:00 → 08:55',
      shift: 'Manhã',
      kind: this.newTrip.kind as ProgramTrip['kind'],
      company,
      contract,
      vehicle,
      vehicleType,
      driver: this.newTrip.driver,
      passengers: 0,
      capacity: vehicleType === 'Micro-ônibus' ? 28 : 46,
      status: 'scheduled',
      events: [{ time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }), title: 'Viagem programada', description: `${company} · ${line}` }]
    };
    this.trips = [created, ...this.trips];
    this.newTripVisible = false;
    this.activeTab = 'daily';
    this.successMessage = `Viagem ${created.code} programada com sucesso.`;
  }

  exportGrade() {
    downloadCsv(
      'programacao_viagens.csv',
      ['Viagem', 'Linha', 'Itinerário', 'Horário', 'Turno', 'Tipo', 'Empresa', 'Contrato', 'Veículo', 'Motorista', 'Lotação', 'Status'],
      this.filteredTrips.map(t => [t.code, t.line, t.routeName, t.time, t.shift, t.kind, t.company, t.contract, t.vehicle, t.driver, `${t.passengers}/${t.capacity}`, this.statusLabel(t.status)])
    );
  }
}
