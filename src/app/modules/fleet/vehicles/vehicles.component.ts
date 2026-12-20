import { Component, Input, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';

type VehicleSituation = 'available' | 'operating' | 'maintenance' | 'unavailable';

interface Vehicle {
  prefix: string;
  plate: string;
  type: string;
  capacity: number;
  model: string;
  year: number;
  unit: string;
  allocation: string;
  situation: VehicleSituation;
  nextMaintenance: string;
  nextMaintenanceDetail: string;
}

interface MaintenanceOrder {
  order: string;
  date: string;
  vehicle: string;
  type: 'Preventiva' | 'Corretiva';
  scope: string;
  garage: string;
  cost: number;
  status: 'Em execução' | 'Agendada' | 'Concluída';
}

@Component({
  selector: 'app-vehicles',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, TableModule, TagModule, DropdownModule, InputTextModule, DialogModule, CurrencyPipe],
  template: `
    <section class="page-header">
      <div>
        <h1 class="page-title">Frota</h1>
        <p class="page-subtitle">Gestão de veículos, disponibilidade operacional, agenda de manutenções e documentação obrigatória.</p>
      </div>
      <div class="header-actions">
        <button pButton pRipple label="Agendar manutenção" icon="pi pi-wrench" class="p-button-secondary" (click)="openMaintenanceModal()"></button>
        <button pButton pRipple label="Novo veículo" icon="pi pi-plus" class="p-button-primary" (click)="openVehicleModal()"></button>
      </div>
    </section>

    <div class="success-banner" *ngIf="successMessage">
      <span class="material-symbols-outlined">check_circle</span>
      <span>{{ successMessage }}</span>
    </div>

    <section class="kpi-grid">
      <article class="kpi-card">
        <div class="kpi-icon"><span class="material-symbols-outlined">airport_shuttle</span></div>
        <div class="kpi-body"><span class="kpi-label">Frota ativa</span><span class="kpi-value">48</span><span class="kpi-sub">3 filiais</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon green"><span class="material-symbols-outlined">check_circle</span></div>
        <div class="kpi-body"><span class="kpi-label">Disponíveis para escala</span><span class="kpi-value">39</span><span class="kpi-sub">81,3% da frota</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon amber"><span class="material-symbols-outlined">build</span></div>
        <div class="kpi-body"><span class="kpi-label">Em manutenção</span><span class="kpi-value">6</span><span class="kpi-sub">4 preventivas · 2 corretivas</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon red"><span class="material-symbols-outlined">assignment_late</span></div>
        <div class="kpi-body"><span class="kpi-label">Documentos a vencer</span><span class="kpi-value">3</span><span class="kpi-sub">Próx. 15 dias</span></div>
      </article>
    </section>

    <div class="tabs-bar" role="tablist">
      <button type="button" class="tab-btn" [class.active]="activeTab === 'vehicles'" (click)="activeTab = 'vehicles'">Veículos</button>
      <button type="button" class="tab-btn" [class.active]="activeTab === 'maintenance'" (click)="activeTab = 'maintenance'">Agenda de manutenção</button>
    </div>

    @if (activeTab === 'vehicles') {
      <section class="filters-bar">
        <div class="filter-group">
          <span class="material-symbols-outlined search-icon">search</span>
          <input type="search" pInputText placeholder="Buscar placa, prefixo..." [(ngModel)]="searchQuery" class="filter-input" aria-label="Buscar veículos">
        </div>
        <p-dropdown [options]="typeOptions" [(ngModel)]="selectedType" optionLabel="label" optionValue="value" placeholder="Todos os tipos" [style]="{width:'180px'}" styleClass="tavri-dropdown"></p-dropdown>
        <p-dropdown [options]="situationOptions" [(ngModel)]="selectedSituation" optionLabel="label" optionValue="value" placeholder="Todas as situações" [style]="{width:'190px'}" styleClass="tavri-dropdown"></p-dropdown>
        <p-dropdown [options]="unitOptions" [(ngModel)]="selectedUnit" optionLabel="label" optionValue="value" placeholder="Todas unidades" [style]="{width:'180px'}" styleClass="tavri-dropdown"></p-dropdown>
        <button pButton pRipple label="Limpar filtros" icon="pi pi-filter-slash" class="p-button-secondary" (click)="clearFilters()"></button>
      </section>

      <article class="card-container">
        <p-table *ngIf="filteredVehicles.length > 0" [value]="filteredVehicles" [paginator]="filteredVehicles.length > 10" [rows]="10" responsiveLayout="scroll">
          <ng-template pTemplate="header">
            <tr>
              <th>Prefixo e placa</th>
              <th>Tipo e capacidade</th>
              <th>Unidade / Alocação</th>
              <th>Situação</th>
              <th>Próxima manutenção</th>
              <th style="text-align: right">Ações</th>
            </tr>
          </ng-template>
          <ng-template pTemplate="body" let-vehicle>
            <tr>
              <td><strong class="mono">{{ vehicle.prefix }}</strong><div class="muted small mono">{{ vehicle.plate }}</div></td>
              <td><strong>{{ vehicle.type }} · {{ vehicle.capacity }} lug.</strong><div class="muted small">{{ vehicle.model }} · {{ vehicle.year }}</div></td>
              <td><strong>{{ vehicle.unit }}</strong><div class="muted small">{{ vehicle.allocation }}</div></td>
              <td><p-tag [value]="situationLabel(vehicle.situation)" [severity]="situationSeverity(vehicle.situation)"></p-tag></td>
              <td><span class="mono">{{ vehicle.nextMaintenance }}</span><div class="muted small">{{ vehicle.nextMaintenanceDetail }}</div></td>
              <td style="text-align: right">
                <button pButton pRipple label="Detalhes" class="p-button-text p-button-sm" (click)="openDetail(vehicle)"></button>
              </td>
            </tr>
          </ng-template>
        </p-table>

        <div class="empty-state" *ngIf="filteredVehicles.length === 0">
          <span class="material-symbols-outlined">airport_shuttle</span>
          <strong>Nenhum veículo encontrado</strong>
          <p>Ajuste os filtros de tipo, situação ou unidade para visualizar a frota.</p>
          <button pButton pRipple label="Limpar filtros" class="p-button-secondary" (click)="clearFilters()"></button>
        </div>
        <p class="table-footer">Exibindo {{ filteredVehicles.length }} de {{ vehicles.length }} veículos filtrados (48 na frota ativa)</p>
      </article>
    }

    @if (activeTab === 'maintenance') {
      <article class="card-container">
        <div class="card-head">
          <div>
            <h2 class="card-title">Ordens e agenda de manutenção</h2>
            <p class="card-subtitle">Acompanhamento de preventivas programadas, corretivas em execução e custos estimados.</p>
          </div>
          <button pButton pRipple label="Nova ordem de serviço" icon="pi pi-plus" class="p-button-secondary" (click)="openMaintenanceModal()"></button>
        </div>
        <p-table [value]="maintenanceOrders" responsiveLayout="scroll">
          <ng-template pTemplate="header">
            <tr>
              <th>Ordem / Data</th>
              <th>Veículo</th>
              <th>Tipo e escopo</th>
              <th>Oficina / Custo est.</th>
              <th>Status</th>
            </tr>
          </ng-template>
          <ng-template pTemplate="body" let-order>
            <tr>
              <td><strong class="mono">{{ order.order }}</strong><div class="muted small mono">{{ order.date }}</div></td>
              <td class="mono">{{ order.vehicle }}</td>
              <td><strong>{{ order.type }}</strong><div class="muted small">{{ order.scope }}</div></td>
              <td><strong>{{ order.garage }}</strong><div class="muted small mono">{{ order.cost | currency: 'BRL' }}</div></td>
              <td><p-tag [value]="order.status" [severity]="order.status === 'Em execução' ? 'warn' : order.status === 'Agendada' ? 'info' : 'success'"></p-tag></td>
            </tr>
          </ng-template>
        </p-table>
      </article>
    }

    <!-- Vehicle detail modal -->
    <p-dialog [(visible)]="detailVisible" [header]="selectedVehicle ? selectedVehicle.prefix + ' · ' + selectedVehicle.plate : 'Veículo'" [modal]="true" [style]="{ width: '620px' }" [draggable]="false" [resizable]="false">
      <div *ngIf="selectedVehicle" class="vehicle-detail">
        <div class="detail-top">
          <div>
            <strong>{{ selectedVehicle.type }} · {{ selectedVehicle.capacity }} lug.</strong>
            <p class="muted small">{{ selectedVehicle.model }} · {{ selectedVehicle.year }} · {{ selectedVehicle.unit }}</p>
          </div>
          <p-tag [value]="situationLabel(selectedVehicle.situation)" [severity]="situationSeverity(selectedVehicle.situation)"></p-tag>
        </div>
        <div class="detail-tabs">
          @for (tab of detailTabs; track tab.id) {
            <button type="button" class="tab-btn" [class.active]="detailTab === tab.id" (click)="detailTab = tab.id">{{ tab.label }}</button>
          }
        </div>
        @if (detailTab === 'docs') {
          <div class="doc-list">
            <div class="doc-row"><div><strong>CRLV · {{ selectedVehicle.plate }}</strong><span class="muted small">Validade 12/03/2027 · Válido</span></div><button pButton pRipple label="Visualizar" class="p-button-text p-button-sm"></button></div>
            <div class="doc-row"><div><strong>Certificado ANTT Fretamento</strong><span class="muted small">Validade 12/01/2027 · Vence em 24 dias</span></div><button pButton pRipple label="Atualizar documento" class="p-button-text p-button-sm" (click)="notify('Documento atualizado para ' + selectedVehicle.prefix + '.')"></button></div>
            <div class="doc-row"><div><strong>Laudo de Inspeção Veicular (LIT)</strong><span class="muted small">Validade 10/01/2027 · Vence em 22 dias</span></div><button pButton pRipple label="Visualizar" class="p-button-text p-button-sm"></button></div>
          </div>
        }
        @if (detailTab === 'maintenance') {
          <div class="doc-list">
            <div class="doc-row" *ngFor="let order of ordersForVehicle"><div><strong>{{ order.order }} · {{ order.type }}</strong><span class="muted small">{{ order.date }} · {{ order.scope }} · {{ order.garage }}</span></div><p-tag [value]="order.status" [severity]="order.status === 'Em execução' ? 'warn' : 'info'"></p-tag></div>
            <p class="muted small" *ngIf="ordersForVehicle.length === 0">Nenhuma ordem de manutenção registrada para este veículo.</p>
          </div>
        }
        @if (detailTab === 'costs') {
          <div class="costs-grid">
            <div class="cost-card"><span class="muted small">Custo mensal estimado</span><strong class="mono">R$ 18.420,00</strong></div>
            <div class="cost-card"><span class="muted small">Combustível (mês)</span><strong class="mono">R$ 9.850,00</strong></div>
            <div class="cost-card"><span class="muted small">Manutenção (mês)</span><strong class="mono">R$ 5.120,00</strong></div>
            <div class="cost-card"><span class="muted small">Última inspeção</span><strong class="mono">11/12/2026</strong></div>
          </div>
        }
        @if (detailTab === 'history') {
          <div class="timeline">
            <div class="timeline-item"><div class="timeline-marker"></div><div class="timeline-content"><span class="event-time mono">18/12/2026</span><strong>Viagem L-104 concluída</strong><span class="muted small">42 passageiros transportados</span></div></div>
            <div class="timeline-item"><div class="timeline-marker"></div><div class="timeline-content"><span class="event-time mono">16/12/2026</span><strong>Inspeção preventiva registrada</strong><span class="muted small">Checklist de 24 itens aprovado</span></div></div>
            <div class="timeline-item"><div class="timeline-marker"></div><div class="timeline-content"><span class="event-time mono">10/12/2026</span><strong>Alocação atualizada</strong><span class="muted small">{{ selectedVehicle.allocation }}</span></div></div>
          </div>
        }
        <div class="dialog-actions">
          <button pButton pRipple label="Agendar manutenção" icon="pi pi-wrench" class="p-button-secondary" (click)="openMaintenanceModal(selectedVehicle)"></button>
          <button pButton pRipple label="Fechar" class="p-button-text" (click)="detailVisible = false"></button>
        </div>
      </div>
    </p-dialog>

    <!-- New vehicle modal -->
    <p-dialog [(visible)]="vehicleModalVisible" header="Cadastrar veículo" [modal]="true" [style]="{ width: '520px' }" [draggable]="false" [resizable]="false">
      <div class="form-dialog">
        <div class="form-grid">
          <div class="form-field"><label>Prefixo <span class="required">*</span></label><input name="prefix" type="text" pInputText [(ngModel)]="newVehicle.prefix" placeholder="Ex: VN-420" /></div>
          <div class="form-field"><label>Placa <span class="required">*</span></label><input name="plate" type="text" pInputText [(ngModel)]="newVehicle.plate" placeholder="Ex: ABC-1D23" /></div>
          <div class="form-field">
            <label>Tipo</label>
            <select name="vehicleType" [(ngModel)]="newVehicle.type">
              <option value="Ônibus Executivo">Ônibus Executivo</option>
              <option value="Micro-ônibus">Micro-ônibus</option>
              <option value="Van Executiva">Van Executiva</option>
            </select>
          </div>
          <div class="form-field"><label>Capacidade (lug.)</label><input name="capacity" type="number" pInputText [(ngModel)]="newVehicle.capacity" /></div>
          <div class="form-field full">
            <label>Filial de operação</label>
            <select name="unit" [(ngModel)]="newVehicle.unit">
              <option value="SP Capital">SP Capital</option>
              <option value="ABC Paulista">ABC Paulista</option>
              <option value="Campinas">Campinas</option>
            </select>
          </div>
        </div>
        <div class="dialog-actions">
          <button pButton pRipple label="Cancelar" class="p-button-secondary" (click)="vehicleModalVisible = false"></button>
          <button pButton pRipple label="Salvar veículo" class="p-button-primary" [disabled]="!newVehicle.prefix.trim() || !newVehicle.plate.trim()" (click)="saveVehicle()"></button>
        </div>
      </div>
    </p-dialog>

    <!-- Schedule maintenance modal -->
    <p-dialog [(visible)]="maintenanceModalVisible" header="Agendar manutenção" [modal]="true" [style]="{ width: '520px' }" [draggable]="false" [resizable]="false">
      <div class="form-dialog">
        <div class="form-field">
          <label>Veículo <span class="required">*</span></label>
          <select name="maintVehicle" [(ngModel)]="newOrder.vehicle">
            <option value="" disabled>Selecione o veículo</option>
            @for (v of vehicles; track v.prefix) {
              <option [value]="v.prefix + ' · ' + v.plate">{{ v.prefix }} · {{ v.plate }} ({{ v.unit }})</option>
            }
          </select>
        </div>
        <div class="form-grid">
          <div class="form-field">
            <label>Tipo</label>
            <select name="maintType" [(ngModel)]="newOrder.type">
              <option value="Preventiva">Preventiva</option>
              <option value="Corretiva">Corretiva</option>
            </select>
          </div>
          <div class="form-field"><label>Data prevista <span class="required">*</span></label><input name="maintDate" type="text" pInputText [(ngModel)]="newOrder.date" placeholder="DD/MM/AAAA" /></div>
        </div>
        <div class="form-field">
          <label>Descrição do serviço <span class="required">*</span></label>
          <textarea name="maintScope" rows="3" [(ngModel)]="newOrder.scope" placeholder="Descreva os itens de inspeção ou reparo..."></textarea>
        </div>
        <div class="dialog-actions">
          <button pButton pRipple label="Cancelar" class="p-button-secondary" (click)="maintenanceModalVisible = false"></button>
          <button pButton pRipple label="Confirmar agendamento" class="p-button-primary" [disabled]="!newOrder.vehicle || !newOrder.date.trim() || !newOrder.scope.trim()" (click)="saveMaintenance()"></button>
        </div>
      </div>
    </p-dialog>
  `,
  styles: [`
    :host { display: block; }
    .detail-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 10px; }
    .detail-top p { margin: 2px 0 0; }
    .detail-tabs { display: flex; flex-wrap: wrap; gap: 4px 18px; border-bottom: 1px solid var(--surface-border); margin-bottom: 14px; }
    .doc-list { display: flex; flex-direction: column; gap: 8px; margin-bottom: 6px; }
    .doc-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 12px; border: 1px solid var(--surface-border); border-radius: var(--border-radius); }
    .doc-row div { display: flex; flex-direction: column; gap: 1px; }
    .doc-row strong { font-size: 12px; font-weight: 600; color: var(--text-color); }
    .costs-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 10px; }
    .cost-card { border: 1px solid var(--surface-border); border-radius: var(--border-radius); padding: 12px; display: flex; flex-direction: column; gap: 4px; }
    .cost-card strong { font-size: 16px; color: var(--text-color); }
    .timeline { display: flex; flex-direction: column; margin-bottom: 8px; }
    .timeline-item { display: flex; gap: 10px; position: relative; padding-bottom: 14px; }
    .timeline-item:not(:last-child)::before { content: ''; position: absolute; left: 4px; top: 12px; bottom: 0; width: 1px; background: var(--surface-border); }
    .timeline-marker { width: 9px; height: 9px; border-radius: 50%; background: var(--tavri-color-accent); margin-top: 4px; flex-shrink: 0; }
    .timeline-content { display: flex; flex-direction: column; gap: 2px; }
    .event-time { font-size: 11px; color: var(--text-color-secondary); }
    .timeline-content strong { font-size: 12px; }
    .form-dialog { display: flex; flex-direction: column; }
    .form-grid .form-field.full { grid-column: 1 / -1; }
    .form-dialog input, .form-dialog select, .form-dialog textarea { width: 100%; box-sizing: border-box; border: 1px solid var(--surface-border); border-radius: var(--border-radius-md); font-family: var(--font-family); font-size: 12px; padding: 0 10px; outline: none; }
    .form-dialog input, .form-dialog select { height: 38px; }
    .form-dialog textarea { padding: 8px 10px; resize: vertical; }
    .form-dialog input:focus, .form-dialog select:focus, .form-dialog textarea:focus { border-color: var(--tavri-color-primary); box-shadow: 0 0 0 3px rgba(43,58,74,0.1); }
  `]
})
export class VehiclesComponent implements OnInit {
  @Input() initialTab: 'vehicles' | 'maintenance' = 'vehicles';

  activeTab: 'vehicles' | 'maintenance' = 'vehicles';
  searchQuery = '';
  selectedType = 'all';
  selectedSituation = 'all';
  selectedUnit = 'all';
  successMessage = '';

  detailVisible = false;
  vehicleModalVisible = false;
  maintenanceModalVisible = false;
  selectedVehicle: Vehicle | null = null;
  detailTab: 'docs' | 'maintenance' | 'costs' | 'history' = 'docs';
  detailTabs = [
    { id: 'docs' as const, label: 'Documentos' },
    { id: 'maintenance' as const, label: 'Manutenções' },
    { id: 'costs' as const, label: 'Custos e inspeções' },
    { id: 'history' as const, label: 'Histórico' }
  ];

  newVehicle = { prefix: '', plate: '', type: 'Ônibus Executivo', capacity: 46, unit: 'SP Capital' };
  newOrder: { vehicle: string; type: 'Preventiva' | 'Corretiva'; date: string; scope: string } = { vehicle: '', type: 'Preventiva', date: '', scope: '' };

  vehicles: Vehicle[] = [
    { prefix: 'VN-402', plate: 'FGH-4A12', type: 'Ônibus Executivo', capacity: 46, model: 'Mercedes-Benz O-500', year: 2023, unit: 'SP Capital', allocation: 'BioFarma Labs · L-104', situation: 'operating', nextMaintenance: '28/12/2026', nextMaintenanceDetail: '145.000 km (Preventiva)' },
    { prefix: 'VN-219', plate: 'BCD-9E81', type: 'Ônibus Fretado', capacity: 44, model: 'VW Volksbus 17.230', year: 2022, unit: 'ABC Paulista', allocation: 'Metalúrgica Sul · L-208', situation: 'operating', nextMaintenance: '22/12/2026', nextMaintenanceDetail: '182.400 km (Preventiva)' },
    { prefix: 'VN-508', plate: 'KML-3C44', type: 'Micro-ônibus', capacity: 28, model: 'Marcopolo Senior', year: 2024, unit: 'SP Capital', allocation: 'Garagem Barra Funda', situation: 'available', nextMaintenance: '15/01/2027', nextMaintenanceDetail: '64.200 km (Revisão 70k)' },
    { prefix: 'VN-308', plate: 'PQR-7J19', type: 'Ônibus Executivo', capacity: 46, model: 'Scania K310', year: 2021, unit: 'Campinas', allocation: 'Oficina Central Anhanguera', situation: 'maintenance', nextMaintenance: 'Em oficina (até 19/12)', nextMaintenanceDetail: 'Sistema de freios e ar' },
    { prefix: 'VN-612', plate: 'XTZ-2B90', type: 'Van Executiva', capacity: 15, model: 'Mercedes Sprinter 417', year: 2024, unit: 'Campinas', allocation: 'Reserva técnica', situation: 'available', nextMaintenance: '04/02/2027', nextMaintenanceDetail: '38.900 km (Preventiva)' },
    { prefix: 'VN-109', plate: 'LMN-8D55', type: 'Ônibus Fretado', capacity: 44, model: 'Volvo B270F', year: 2020, unit: 'ABC Paulista', allocation: 'Bloqueio documental (Vistoria)', situation: 'unavailable', nextMaintenance: 'Vencido em 16/12', nextMaintenanceDetail: 'Aguardando laudo EMTU' }
  ];

  maintenanceOrders: MaintenanceOrder[] = [
    { order: 'OS-2026-121', date: '19/12/2026', vehicle: 'VN-308 · PQR-7J19', type: 'Preventiva', scope: 'Sistema de freios e ar', garage: 'Oficina Central Anhanguera', cost: 4850, status: 'Em execução' },
    { order: 'OS-2026-118', date: '24/12/2026', vehicle: 'VN-402 · FGH-4A12', type: 'Preventiva', scope: 'Revisão preventiva 145.000 km', garage: 'Oficina Central Anhanguera', cost: 1200, status: 'Agendada' },
    { order: 'OS-2026-115', date: '20/12/2026', vehicle: 'VN-109 · LMN-8D55', type: 'Corretiva', scope: 'Vistoria EMTU / emissão de laudo', garage: 'Unidade EMTU', cost: 350, status: 'Agendada' },
    { order: 'OS-2026-110', date: '12/12/2026', vehicle: 'VN-508 · KML-3C44', type: 'Preventiva', scope: 'Revisão 70.000 km e troca de filtros', garage: 'Oficina Central Anhanguera', cost: 890, status: 'Concluída' }
  ];

  typeOptions = [
    { label: 'Todos os tipos', value: 'all' },
    { label: 'Ônibus Executivo', value: 'Ônibus Executivo' },
    { label: 'Micro-ônibus', value: 'Micro-ônibus' },
    { label: 'Van Executiva', value: 'Van Executiva' }
  ];
  situationOptions = [
    { label: 'Todas as situações', value: 'all' },
    { label: 'Disponível', value: 'available' },
    { label: 'Em operação', value: 'operating' },
    { label: 'Em manutenção', value: 'maintenance' },
    { label: 'Indisponível', value: 'unavailable' }
  ];
  unitOptions = [
    { label: 'Todas unidades', value: 'all' },
    { label: 'SP Capital', value: 'SP Capital' },
    { label: 'ABC Paulista', value: 'ABC Paulista' },
    { label: 'Campinas', value: 'Campinas' }
  ];

  ngOnInit() {
    if (this.initialTab === 'maintenance') this.activeTab = 'maintenance';
  }

  get filteredVehicles(): Vehicle[] {
    const query = this.searchQuery.trim().toLowerCase();
    return this.vehicles.filter(v => {
      if (query && !`${v.prefix} ${v.plate} ${v.model}`.toLowerCase().includes(query)) return false;
      if (this.selectedType !== 'all' && !v.type.toLowerCase().includes(this.selectedType.toLowerCase().replace('ô', 'o').replace('executivo', 'executivo'))) return false;
      if (this.selectedSituation !== 'all' && v.situation !== this.selectedSituation) return false;
      if (this.selectedUnit !== 'all' && v.unit !== this.selectedUnit) return false;
      return true;
    });
  }

  get ordersForVehicle(): MaintenanceOrder[] {
    if (!this.selectedVehicle) return [];
    return this.maintenanceOrders.filter(o => o.vehicle.startsWith(this.selectedVehicle!.prefix));
  }

  situationLabel(s: VehicleSituation): string {
    return { available: 'Disponível', operating: 'Em operação', maintenance: 'Em manutenção', unavailable: 'Indisponível' }[s];
  }

  situationSeverity(s: VehicleSituation): 'success' | 'info' | 'warn' | 'danger' {
    return { available: 'success', operating: 'info', maintenance: 'warn', unavailable: 'danger' }[s] as 'success' | 'info' | 'warn' | 'danger';
  }

  clearFilters() {
    this.searchQuery = '';
    this.selectedType = 'all';
    this.selectedSituation = 'all';
    this.selectedUnit = 'all';
  }

  notify(message: string) {
    this.successMessage = message;
    setTimeout(() => { if (this.successMessage === message) this.successMessage = ''; }, 4500);
  }

  openDetail(vehicle: Vehicle) {
    this.selectedVehicle = vehicle;
    this.detailTab = 'docs';
    this.detailVisible = true;
  }

  openVehicleModal() {
    this.newVehicle = { prefix: '', plate: '', type: 'Ônibus Executivo', capacity: 46, unit: 'SP Capital' };
    this.vehicleModalVisible = true;
  }

  saveVehicle() {
    if (!this.newVehicle.prefix.trim() || !this.newVehicle.plate.trim()) return;
    this.vehicles = [{
      prefix: this.newVehicle.prefix.trim().toUpperCase(),
      plate: this.newVehicle.plate.trim().toUpperCase(),
      type: this.newVehicle.type,
      capacity: Number(this.newVehicle.capacity) || 46,
      model: 'Modelo a definir',
      year: new Date().getFullYear(),
      unit: this.newVehicle.unit,
      allocation: 'Reserva técnica',
      situation: 'available',
      nextMaintenance: 'A definir',
      nextMaintenanceDetail: 'Sem manutenção programada'
    }, ...this.vehicles];
    this.vehicleModalVisible = false;
    this.notify(`Veículo ${this.newVehicle.prefix} cadastrado com sucesso.`);
  }

  openMaintenanceModal(vehicle?: Vehicle) {
    this.newOrder = { vehicle: vehicle ? `${vehicle.prefix} · ${vehicle.plate}` : '', type: 'Preventiva', date: '', scope: '' };
    this.maintenanceModalVisible = true;
  }

  saveMaintenance() {
    if (!this.newOrder.vehicle || !this.newOrder.date.trim() || !this.newOrder.scope.trim()) return;
    const parts = this.newOrder.vehicle.split(' · ');
    this.maintenanceOrders = [{
      order: `OS-2026-${122 + this.maintenanceOrders.length}`,
      date: this.newOrder.date.trim(),
      vehicle: `${parts[0]} · ${parts[1] ?? ''}`,
      type: this.newOrder.type,
      scope: this.newOrder.scope.trim(),
      garage: 'Oficina Central Anhanguera',
      cost: 0,
      status: 'Agendada'
    }, ...this.maintenanceOrders];
    this.maintenanceModalVisible = false;
    this.notify('Manutenção agendada com sucesso.');
  }
}
