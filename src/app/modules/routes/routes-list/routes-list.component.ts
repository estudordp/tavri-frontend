import { Component } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { downloadCsv } from '../../../core/utils/csv';

interface RouteStop {
  order: number;
  name: string;
  type: 'Origem' | 'Parada intermediária' | 'Destino final';
  boardings: string;
  time: string;
}

interface TransportRoute {
  id: string;
  line: string;
  name: string;
  version: string;
  since: string;
  company: string;
  contract: string;
  unit: string;
  days: string;
  times: string;
  stopsCount: number;
  distance: number;
  duration: string;
  capacity: number;
  linked: number;
  shift: 'Manhã' | 'Tarde' | 'Noite';
  status: 'Em edição' | 'Vigente';
  daysOfWeek: string[];
  stops: RouteStop[];
  history: { version: string; description: string; date: string; active?: boolean }[];
}

@Component({
  selector: 'app-routes-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, TableModule, TagModule, DropdownModule, InputTextModule, DialogModule, DecimalPipe],
  template: `
    <section class="page-header">
      <div>
        <h1 class="page-title">Linhas e itinerários</h1>
        <p class="page-subtitle">Cadastro de linhas contratadas, sequência de paradas, capacidade planejada e histórico de versões.</p>
      </div>
      <div class="header-actions">
        <button pButton pRipple label="Exportar grade" icon="pi pi-download" class="p-button-secondary" (click)="exportGrade()"></button>
        <button pButton pRipple label="Nova linha" icon="pi pi-plus" class="p-button-primary" (click)="openNewRouteModal()"></button>
      </div>
    </section>

    <div class="success-banner" *ngIf="successMessage">
      <span class="material-symbols-outlined">check_circle</span>
      <span>{{ successMessage }}</span>
    </div>

    <section class="kpi-grid">
      <article class="kpi-card">
        <div class="kpi-icon"><span class="material-symbols-outlined">route</span></div>
        <div class="kpi-body"><span class="kpi-label">Linhas ativas</span><span class="kpi-value">18</span><span class="kpi-sub">4 contratos ativos</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon amber"><span class="material-symbols-outlined">pin_drop</span></div>
        <div class="kpi-body"><span class="kpi-label">Paradas mapeadas</span><span class="kpi-value">142</span><span class="kpi-sub">Média 7,9 por linha</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon green"><span class="material-symbols-outlined">event_seat</span></div>
        <div class="kpi-body"><span class="kpi-label">Ocupação planejada</span><span class="kpi-value">86,4%</span><span class="kpi-sub">2.840 / 3.286 lug.</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon"><span class="material-symbols-outlined">history</span></div>
        <div class="kpi-body"><span class="kpi-label">Versão vigente</span><span class="kpi-value">v2026.12</span><span class="kpi-sub">04/12/2026</span></div>
      </article>
    </section>

    <section class="filters-bar">
      <div class="filter-group">
        <span class="material-symbols-outlined search-icon">search</span>
        <input type="search" pInputText placeholder="Buscar código, nome da linha ou empresa..." [(ngModel)]="searchQuery" class="filter-input" aria-label="Buscar linhas">
      </div>
      <p-dropdown [options]="companyOptions" [(ngModel)]="selectedCompany" optionLabel="label" optionValue="value" placeholder="Todas as empresas" [style]="{width:'200px'}" styleClass="tavri-dropdown"></p-dropdown>
      <p-dropdown [options]="shiftOptions" [(ngModel)]="selectedShift" optionLabel="label" optionValue="value" placeholder="Todos os turnos" [style]="{width:'170px'}" styleClass="tavri-dropdown"></p-dropdown>
      <button pButton pRipple label="Limpar filtros" icon="pi pi-filter-slash" class="p-button-secondary" (click)="clearFilters()"></button>
    </section>

    <article class="card-container">
      <p-table [value]="filteredRoutes" [paginator]="false" responsiveLayout="scroll">
        <ng-template pTemplate="header">
          <tr>
            <th>Linha / Vigência</th>
            <th>Empresa / Contrato</th>
            <th>Dias e horários</th>
            <th>Capacidade / Vinculados</th>
            <th>Itinerário</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-route>
          <tr>
            <td><strong>{{ route.line }} · {{ route.name }}</strong><div class="muted small">{{ route.version }} · Vigente desde {{ route.since }}</div></td>
            <td><strong>{{ route.company }}</strong><div class="muted small">{{ route.contract }} · {{ route.unit }}</div></td>
            <td>{{ route.days }} · {{ route.times }}</td>
            <td><div class="cell-stack"><span>{{ route.stopsCount }} paradas · {{ route.distance }} km</span><span class="muted small">{{ route.linked }} / {{ route.capacity }} lug. ({{ occupancy(route) }}%)</span></div></td>
            <td>
              <button pButton pRipple [label]="route.status === 'Em edição' ? 'Em edição' : 'Editar itinerário'" class="p-button-text p-button-sm" (click)="selectRoute(route)"></button>
            </td>
          </tr>
        </ng-template>
      </p-table>
    </article>

    @if (selectedRoute) {
      <article class="card-container editor-card">
        <div class="editor-head">
          <div>
            <div class="editor-title"><h2>{{ selectedRoute.line }} · {{ selectedRoute.name }}</h2><p-tag value="Vigente" severity="success"></p-tag></div>
            <p class="card-subtitle">{{ selectedRoute.company }} ({{ selectedRoute.contract }}) · {{ selectedRoute.linked }}/{{ selectedRoute.capacity }} passageiros · {{ selectedRoute.distance }} km · {{ selectedRoute.duration }}</p>
          </div>
          <div class="editor-actions">
            <button pButton pRipple label="Adicionar parada" icon="pi pi-plus" class="p-button-secondary" (click)="openStopModal()"></button>
            <button pButton pRipple label="Salvar versão" icon="pi pi-save" class="p-button-primary" (click)="saveVersion()"></button>
          </div>
        </div>

        <div class="editor-grid">
          <section>
            <h3 class="section-title">Dias de operação</h3>
            <div class="days-row">
              @for (day of weekDays; track day) {
                <button type="button" class="day-chip" [class.active]="selectedRoute.daysOfWeek.includes(day)" (click)="toggleDay(day)">{{ day }}</button>
              }
            </div>
            <h3 class="section-title">Paradas do itinerário</h3>
            <div class="stops-list">
              @for (stop of selectedRoute.stops; track stop.order) {
                <div class="stop-item">
                  <span class="stop-order mono">{{ stop.order | number: '2.0' }}</span>
                  <div class="stop-info">
                    <strong>{{ stop.name }}</strong>
                    <span class="muted small">{{ stop.type }} · {{ stop.boardings }}</span>
                  </div>
                  <span class="mono stop-time">{{ stop.time }}</span>
                </div>
              }
            </div>
          </section>

          <section>
            <h3 class="section-title">Esquema ilustrativo do trajeto</h3>
            <div class="route-map">
              <div class="route-map-line"></div>
              <div class="route-map-stops">
                <span class="map-stop">01 Origem</span>
                <span class="map-stop">03 Lapa</span>
                <span class="map-stop">05 Planta</span>
              </div>
              <span class="muted small">{{ selectedRoute.distance }} km · {{ selectedRoute.duration }}</span>
            </div>
            <h3 class="section-title">Histórico de versões e vigência</h3>
            <div class="version-list">
              @for (version of selectedRoute.history; track version.version) {
                <div class="version-item">
                  <div class="version-head"><strong class="mono">{{ version.version }}</strong><p-tag *ngIf="version.active" value="Vigente" severity="success"></p-tag><span class="muted small">{{ version.date }}</span></div>
                  <span class="muted small">{{ version.description }}</span>
                </div>
              }
            </div>
          </section>
        </div>
      </article>
    }

    <p-dialog [(visible)]="newRouteModalVisible" header="Nova linha contratual" [modal]="true" [style]="{ width: '520px' }" [draggable]="false" [resizable]="false">
      <div class="form-dialog">
        <div class="form-grid">
          <div class="form-field"><label>Código <span class="required">*</span></label><input name="lineCode" type="text" pInputText [(ngModel)]="newRoute.line" placeholder="Ex: L-112" /></div>
          <div class="form-field"><label>Capacidade (lug.) <span class="required">*</span></label><input name="lineCapacity" type="number" pInputText [(ngModel)]="newRoute.capacity" /></div>
          <div class="form-field full"><label>Nome do itinerário <span class="required">*</span></label><input name="lineName" type="text" pInputText [(ngModel)]="newRoute.name" placeholder="Ex: Terminal Tietê → Planta Jaguaré" /></div>
          <div class="form-field full">
            <label>Empresa / Contrato <span class="required">*</span></label>
            <select name="lineContract" [(ngModel)]="newRoute.contract">
              <option value="" disabled>Selecione</option>
              <option value="CTR-2026-014|BioFarma Labs Ltda">BioFarma Labs Ltda · CTR-2026-014</option>
              <option value="CTR-2025-008|Metalúrgica Sul S.A.">Metalúrgica Sul S.A. · CTR-2025-008</option>
              <option value="CTR-2026-022|TechPark Corporativo">TechPark Corporativo · CTR-2026-022</option>
            </select>
          </div>
        </div>
        <div class="dialog-actions">
          <button pButton pRipple label="Cancelar" class="p-button-secondary" (click)="newRouteModalVisible = false"></button>
          <button pButton pRipple label="Criar linha" class="p-button-primary" [disabled]="!newRoute.line.trim() || !newRoute.name.trim() || !newRoute.contract || !newRoute.capacity" (click)="createRoute()"></button>
        </div>
      </div>
    </p-dialog>

    <p-dialog [(visible)]="stopModalVisible" header="Adicionar parada" [modal]="true" [style]="{ width: '480px' }" [draggable]="false" [resizable]="false">
      <div class="form-dialog">
        <div class="form-field"><label>Nome da parada <span class="required">*</span></label><input name="stopName" type="text" pInputText [(ngModel)]="newStop.name" placeholder="Ex: Terminal Tietê" /></div>
        <div class="form-grid">
          <div class="form-field">
            <label>Tipo</label>
            <select name="stopType" [(ngModel)]="newStop.type">
              <option value="Parada intermediária">Parada intermediária</option>
              <option value="Origem">Origem</option>
              <option value="Destino final">Destino final</option>
            </select>
          </div>
          <div class="form-field"><label>Horário previsto <span class="required">*</span></label><input name="stopTime" type="text" pInputText [(ngModel)]="newStop.time" placeholder="HH:MM" /></div>
        </div>
        <div class="form-field"><label>Embarques previstos</label><input name="stopBoardings" type="text" pInputText [(ngModel)]="newStop.boardings" placeholder="Ex: 8 embarques previstos" /></div>
        <div class="dialog-actions">
          <button pButton pRipple label="Cancelar" class="p-button-secondary" (click)="stopModalVisible = false"></button>
          <button pButton pRipple label="Adicionar parada" class="p-button-primary" [disabled]="!newStop.name.trim() || !newStop.time.trim()" (click)="addStop()"></button>
        </div>
      </div>
    </p-dialog>
  `,
  styles: [`
    :host { display: block; }
    .editor-card { border-color: var(--tavri-color-primary); }
    .editor-head { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 8px; }
    .editor-title { display: flex; align-items: center; gap: 8px; }
    .editor-title h2 { margin: 0; font-size: 15px; font-weight: 700; color: var(--text-color); }
    .editor-head .card-subtitle { margin: 4px 0 0; }
    .editor-actions { display: flex; gap: 8px; flex-wrap: wrap; }
    .editor-grid { display: grid; grid-template-columns: 1fr; gap: 24px; }
    @media (min-width: 1000px) { .editor-grid { grid-template-columns: 1.3fr 1fr; } }
    .section-title { margin: 16px 0 8px; font-size: 12px; font-weight: 700; color: var(--text-color); }
    .days-row { display: flex; flex-wrap: wrap; gap: 6px; }
    .day-chip { width: 38px; height: 30px; border: 1px solid var(--surface-border); background: var(--surface-card); border-radius: var(--border-radius-sm); font-family: var(--font-family); font-size: 11px; font-weight: 600; color: var(--text-color-secondary); cursor: pointer; }
    .day-chip.active { background: var(--tavri-color-primary); border-color: var(--tavri-color-primary); color: #fff; }
    .stops-list { display: flex; flex-direction: column; gap: 8px; }
    .stop-item { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border: 1px solid var(--surface-border); border-radius: var(--border-radius); }
    .stop-order { width: 24px; height: 24px; border-radius: 50%; background: var(--tavri-color-primary); color: #fff; display: inline-flex; align-items: center; justify-content: center; font-size: 10px; flex-shrink: 0; }
    .stop-info { display: flex; flex-direction: column; gap: 1px; flex: 1; }
    .stop-info strong { font-size: 12px; font-weight: 600; color: var(--text-color); }
    .stop-time { color: var(--text-color); font-weight: 600; }
    .route-map { position: relative; border: 1px solid var(--surface-border); border-radius: var(--border-radius-lg); padding: 22px 16px 14px; background: var(--surface-container-low); display: flex; flex-direction: column; gap: 10px; margin-bottom: 8px; }
    .route-map-line { height: 2px; background: linear-gradient(90deg, #2B3A4A, #94B0C4); border-radius: 999px; }
    .route-map-stops { display: flex; justify-content: space-between; font-size: 10px; font-weight: 600; color: var(--text-color-secondary); }
    .version-list { display: flex; flex-direction: column; gap: 8px; }
    .version-item { border: 1px solid var(--surface-border); border-radius: var(--border-radius); padding: 10px 12px; display: flex; flex-direction: column; gap: 2px; }
    .version-head { display: flex; align-items: center; gap: 8px; }
    .form-dialog { display: flex; flex-direction: column; }
    .form-grid .form-field.full { grid-column: 1 / -1; }
    .form-dialog input, .form-dialog select { width: 100%; box-sizing: border-box; height: 38px; border: 1px solid var(--surface-border); border-radius: var(--border-radius-md); font-family: var(--font-family); font-size: 12px; padding: 0 10px; outline: none; }
    .form-dialog input:focus, .form-dialog select:focus { border-color: var(--tavri-color-primary); box-shadow: 0 0 0 3px rgba(43,58,74,0.1); }
  `]
})
export class RoutesListComponent {
  searchQuery = '';
  selectedCompany = 'all';
  selectedShift = 'all';
  successMessage = '';
  selectedRoute: TransportRoute | null = null;

  newRouteModalVisible = false;
  stopModalVisible = false;
  newRoute = { line: '', name: '', capacity: null as number | null, contract: '' };
  newStop: { name: string; type: RouteStop['type']; time: string; boardings: string } = { name: '', type: 'Parada intermediária', time: '', boardings: '' };

  weekDays = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

  routes: TransportRoute[] = [
    {
      id: '1', line: 'L-104', name: 'Barra Funda → Jaguaré', version: 'v3.2', since: '01/11/2026',
      company: 'BioFarma Labs Ltda', contract: 'CTR-2026-014', unit: 'SP Capital', days: 'Seg–Sex', times: '06:00 / 17:30',
      stopsCount: 5, distance: 18.4, duration: '50 min', capacity: 46, linked: 42, shift: 'Manhã', status: 'Em edição',
      daysOfWeek: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex'],
      stops: [
        { order: 1, name: 'Metrô Barra Funda (Plataforma B)', type: 'Origem', boardings: '14 embarques previstos', time: '06:00' },
        { order: 2, name: 'Av. Marquês de São Vicente, 1200', type: 'Parada intermediária', boardings: '9 embarques', time: '06:12' },
        { order: 3, name: 'Estação Lapa (Acesso Sul)', type: 'Parada intermediária', boardings: '11 embarques', time: '06:24' },
        { order: 4, name: 'Av. Queiroz Filho, 850', type: 'Parada intermediária', boardings: '8 embarques', time: '06:38' },
        { order: 5, name: 'Planta BioFarma Jaguaré (Portaria 1)', type: 'Destino final', boardings: '42 desembarques', time: '06:50' }
      ],
      history: [
        { version: 'v3.2', description: 'Inclusão da Plat. B (Barra Funda)', date: 'Vigente desde 01/11/2026', active: true },
        { version: 'v3.1', description: 'Ajuste de horário da parada Estação Lapa', date: '10/09/2026' },
        { version: 'v3.0', description: 'Revisão completa do itinerário', date: '01/06/2026' }
      ]
    },
    {
      id: '2', line: 'L-208', name: 'Sacomã → Planta SBC', version: 'v2.4', since: '15/10/2026',
      company: 'Metalúrgica Sul S.A.', contract: 'CTR-2025-008', unit: 'ABC Paulista', days: 'Seg–Sáb', times: '13:30 / 22:10',
      stopsCount: 6, distance: 22.0, duration: '58 min', capacity: 44, linked: 41, shift: 'Tarde', status: 'Vigente',
      daysOfWeek: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
      stops: [
        { order: 1, name: 'Terminal Sacomã (Baia 04)', type: 'Origem', boardings: '16 embarques previstos', time: '13:30' },
        { order: 2, name: 'Av. dos Estados, 1200', type: 'Parada intermediária', boardings: '9 embarques', time: '13:42' },
        { order: 3, name: 'Santo André Centro', type: 'Parada intermediária', boardings: '8 embarques', time: '13:54' },
        { order: 4, name: 'Av. Industrial, 500', type: 'Parada intermediária', boardings: '8 embarques', time: '14:06' },
        { order: 5, name: 'Planta SBC (Portaria 2)', type: 'Destino final', boardings: '41 desembarques', time: '14:28' }
      ],
      history: [
        { version: 'v2.4', description: 'Novo ponto na Av. Industrial', date: 'Vigente desde 15/10/2026', active: true },
        { version: 'v2.3', description: 'Ajuste de turno noturno', date: '02/08/2026' }
      ]
    },
    {
      id: '3', line: 'L-315', name: 'Pinheiros → Campus Berrini', version: 'v1.8', since: '04/12/2026',
      company: 'TechPark Corporativo', contract: 'CTR-2026-022', unit: 'SP Capital', days: 'Seg–Sex', times: '14:00 / 20:00',
      stopsCount: 4, distance: 11.5, duration: '38 min', capacity: 28, linked: 24, shift: 'Tarde', status: 'Vigente',
      daysOfWeek: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex'],
      stops: [
        { order: 1, name: 'Estação Pinheiros', type: 'Origem', boardings: '10 embarques previstos', time: '14:00' },
        { order: 2, name: 'Av. Rebouças, 1400', type: 'Parada intermediária', boardings: '6 embarques', time: '14:12' },
        { order: 3, name: 'Av. Brigadeiro Faria Lima, 2100', type: 'Parada intermediária', boardings: '8 embarques', time: '14:24' },
        { order: 4, name: 'Campus Berrini (Torre B)', type: 'Destino final', boardings: '24 desembarques', time: '14:40' }
      ],
      history: [
        { version: 'v1.8', description: 'Ajuste do ponto Pinheiros', date: 'Vigente desde 04/12/2026', active: true }
      ]
    }
  ];

  companyOptions = [
    { label: 'Todas as empresas', value: 'all' },
    { label: 'BioFarma Labs Ltda', value: 'BioFarma Labs Ltda' },
    { label: 'Metalúrgica Sul S.A.', value: 'Metalúrgica Sul S.A.' },
    { label: 'TechPark Corporativo', value: 'TechPark Corporativo' },
    { label: 'Grupo Logística Paulista', value: 'Grupo Logística Paulista' }
  ];
  shiftOptions = [
    { label: 'Todos os turnos', value: 'all' },
    { label: 'Manhã (06:00)', value: 'Manhã' },
    { label: 'Tarde (13:30–15:00)', value: 'Tarde' },
    { label: 'Noite (22:00)', value: 'Noite' }
  ];

  get filteredRoutes(): TransportRoute[] {
    const query = this.searchQuery.trim().toLowerCase();
    return this.routes.filter(r => {
      if (query && !`${r.line} ${r.name} ${r.company}`.toLowerCase().includes(query)) return false;
      if (this.selectedCompany !== 'all' && r.company !== this.selectedCompany) return false;
      if (this.selectedShift !== 'all' && r.shift !== this.selectedShift) return false;
      return true;
    });
  }

  occupancy(route: TransportRoute): number {
    return Math.round((route.linked / route.capacity) * 100);
  }

  clearFilters() {
    this.searchQuery = '';
    this.selectedCompany = 'all';
    this.selectedShift = 'all';
  }

  selectRoute(route: TransportRoute) {
    this.selectedRoute = route;
  }

  toggleDay(day: string) {
    if (!this.selectedRoute) return;
    const days = this.selectedRoute.daysOfWeek;
    this.selectedRoute.daysOfWeek = days.includes(day) ? days.filter(d => d !== day) : [...days, day];
  }

  openStopModal() {
    this.newStop = { name: '', type: 'Parada intermediária', time: '', boardings: '' };
    this.stopModalVisible = true;
  }

  addStop() {
    if (!this.selectedRoute || !this.newStop.name.trim() || !this.newStop.time.trim()) return;
    const stops = [...this.selectedRoute.stops];
    const order = stops.length + 1;
    stops.push({
      order,
      name: this.newStop.name.trim(),
      type: this.newStop.type,
      boardings: this.newStop.boardings || 'Embarques a confirmar',
      time: this.newStop.time.trim()
    });
    this.selectedRoute.stops = stops;
    this.selectedRoute.stopsCount = stops.length;
    // keep references updated
    this.routes = [...this.routes];
    this.stopModalVisible = false;
    this.successMessage = `Parada adicionada ao itinerário ${this.selectedRoute.line}.`;
  }

  saveVersion() {
    if (!this.selectedRoute) return;
    const current = this.selectedRoute.version.replace('v', '');
    const parts = current.split('.').map(Number);
    const next = `v${parts[0]}.${(parts[1] || 0) + 1}`;
    this.selectedRoute.version = next;
    this.selectedRoute.history = [{ version: next, description: 'Versão salva com ajustes de paradas e dias de operação', date: `Vigente desde ${new Date().toLocaleDateString('pt-BR')}`, active: true }, ...this.selectedRoute.history.map(h => ({ ...h, active: false }))];
    this.routes = [...this.routes];
    this.successMessage = `Versão ${next} da linha ${this.selectedRoute.line} salva com sucesso.`;
  }

  openNewRouteModal() {
    this.newRoute = { line: '', name: '', capacity: null, contract: '' };
    this.newRouteModalVisible = true;
  }

  createRoute() {
    if (!this.newRoute.line.trim() || !this.newRoute.name.trim() || !this.newRoute.contract || !this.newRoute.capacity) return;
    const [contract, company] = this.newRoute.contract.split('|');
    const created: TransportRoute = {
      id: String(Date.now()),
      line: this.newRoute.line.trim().toUpperCase(),
      name: this.newRoute.name.trim(),
      version: 'v1.0',
      since: new Date().toLocaleDateString('pt-BR'),
      company,
      contract,
      unit: 'SP Capital',
      days: 'Seg–Sex',
      times: '06:00 / 17:30',
      stopsCount: 2,
      distance: 12,
      duration: '35 min',
      capacity: Number(this.newRoute.capacity),
      linked: 0,
      shift: 'Manhã',
      status: 'Vigente',
      daysOfWeek: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex'],
      stops: [
        { order: 1, name: 'Origem a definir', type: 'Origem', boardings: 'Embarques a confirmar', time: '06:00' },
        { order: 2, name: 'Destino a definir', type: 'Destino final', boardings: 'Desembarques a confirmar', time: '06:35' }
      ],
      history: [{ version: 'v1.0', description: 'Linha criada', date: `Vigente desde ${new Date().toLocaleDateString('pt-BR')}`, active: true }]
    };
    this.routes = [created, ...this.routes];
    this.newRouteModalVisible = false;
    this.selectedRoute = created;
    this.successMessage = `Linha ${created.line} criada com sucesso.`;
  }

  exportGrade() {
    downloadCsv(
      'linhas_itinerarios.csv',
      ['Linha', 'Itinerário', 'Versão', 'Empresa', 'Contrato', 'Dias', 'Horários', 'Paradas', 'Distância', 'Capacidade', 'Vinculados'],
      this.filteredRoutes.map(r => [r.line, r.name, r.version, r.company, r.contract, r.days, r.times, r.stopsCount, r.distance, r.capacity, r.linked])
    );
  }
}
