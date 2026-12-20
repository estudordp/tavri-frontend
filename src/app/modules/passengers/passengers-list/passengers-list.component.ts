import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { Passenger, PASSENGER_COMPANIES, PASSENGER_LINES, PASSENGER_STOPS, PassengersService } from '../passengers.service';
import { maskCpf } from '../../../core/utils/csv';

@Component({
  selector: 'app-passengers-list',
  standalone: true,
  imports: [CommonModule, FormsModule, CardModule, TableModule, ButtonModule, TagModule, DropdownModule, InputTextModule, DialogModule, RouterLink],
  template: `
    <section class="page-header">
      <div>
        <h1 class="page-title">Passageiros</h1>
        <p class="page-subtitle">Colaboradores vinculados a contratos ativos, pontos de embarque e importação em lote com proteção LGPD.</p>
      </div>
      <div class="header-actions">
        <a routerLink="/passageiros/importar" pButton pRipple label="Importar em lote" icon="pi pi-upload" class="p-button-secondary"></a>
        <button pButton pRipple label="Novo passageiro" icon="pi pi-user-plus" class="p-button-primary" (click)="openNewModal()"></button>
      </div>
    </section>

    <div class="success-banner" *ngIf="successMessage">
      <span class="material-symbols-outlined">check_circle</span>
      <span>{{ successMessage }}</span>
    </div>

    <section class="kpi-grid">
      <article class="kpi-card">
        <div class="kpi-icon"><span class="material-symbols-outlined">how_to_reg</span></div>
        <div class="kpi-body"><span class="kpi-label">Passageiros ativos</span><span class="kpi-value">2.840</span><span class="kpi-sub">4 empresas</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon amber"><span class="material-symbols-outlined">pin_drop</span></div>
        <div class="kpi-body"><span class="kpi-label">Pendentes de parada</span><span class="kpi-value">18</span><span class="kpi-sub">Aguardando roteirização</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon red"><span class="material-symbols-outlined">person_off</span></div>
        <div class="kpi-body"><span class="kpi-label">Bloqueados / Inativos</span><span class="kpi-value">12</span><span class="kpi-sub">Afastamento ou desligamento</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon green"><span class="material-symbols-outlined">shield</span></div>
        <div class="kpi-body"><span class="kpi-label">Proteção de dados (LGPD)</span><span class="kpi-value ok">Ativa</span><span class="kpi-sub">CPF e contato mascarados</span></div>
      </article>
    </section>

    <section class="filters-bar">
      <div class="filter-group">
        <span class="material-symbols-outlined search-icon">search</span>
        <input type="search" pInputText placeholder="Buscar por nome, matrícula ou parada..." [(ngModel)]="searchQuery" class="filter-input" aria-label="Buscar passageiros">
      </div>
      <p-dropdown [options]="companyOptions" [(ngModel)]="selectedCompany" optionLabel="label" optionValue="value" placeholder="Todas as empresas" [style]="{width:'200px'}" styleClass="tavri-dropdown"></p-dropdown>
      <p-dropdown [options]="lineOptions" [(ngModel)]="selectedLine" optionLabel="label" optionValue="value" placeholder="Todas as linhas" [style]="{width:'170px'}" styleClass="tavri-dropdown"></p-dropdown>
      <p-dropdown [options]="statusOptions" [(ngModel)]="selectedStatus" optionLabel="label" optionValue="value" placeholder="Todos status" [style]="{width:'160px'}" styleClass="tavri-dropdown"></p-dropdown>
      <button pButton pRipple label="Limpar filtros" icon="pi pi-filter-slash" class="p-button-secondary" (click)="clearFilters()"></button>
    </section>

    <article class="card-container">
      <p-table *ngIf="filteredPassengers.length > 0" [value]="filteredPassengers" [paginator]="filteredPassengers.length > 10" [rows]="10" responsiveLayout="scroll">
        <ng-template pTemplate="header">
          <tr>
            <th>Passageiro (Dados LGPD)</th>
            <th>Empresa / Contrato</th>
            <th>Linha e parada</th>
            <th>Status</th>
            <th style="text-align: right">Ações</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-passenger>
          <tr>
            <td>
              <div class="cell-stack">
                <strong>{{ passenger.name }}</strong>
                <span class="muted small mono">CPF {{ maskCpf(passenger.cpf) }} · {{ passenger.matricula }}</span>
              </div>
            </td>
            <td>
              <div class="cell-stack">
                <span>{{ passenger.company }}</span>
                <span class="muted small">{{ passenger.unit }} · {{ passenger.contract }}</span>
              </div>
            </td>
            <td>
              <div class="cell-stack">
                <span><strong>{{ passenger.line }}</strong> · {{ passenger.shift }}</span>
                <span class="muted small">{{ passenger.stop }}</span>
              </div>
            </td>
            <td><p-tag [value]="statusLabel(passenger.status)" [severity]="statusSeverity(passenger.status)"></p-tag></td>
            <td style="text-align: right">
              <a [routerLink]="['/passageiros', passenger.id]" pButton pRipple label="Detalhes" class="p-button-text p-button-sm"></a>
            </td>
          </tr>
        </ng-template>
      </p-table>

      <div class="empty-state" *ngIf="filteredPassengers.length === 0">
        <span class="material-symbols-outlined">person_search</span>
        <strong>Nenhum passageiro encontrado</strong>
        <p>Ajuste os filtros de empresa, linha ou status para visualizar os cadastros.</p>
        <button pButton pRipple label="Limpar filtros" class="p-button-secondary" (click)="clearFilters()"></button>
      </div>
      <p class="table-footer">Exibindo {{ filteredPassengers.length }} de {{ passengers.length }} passageiros filtrados (2.840 ativos)</p>
    </article>

    <p-dialog [(visible)]="newModalVisible" header="Cadastrar passageiro" [modal]="true" [style]="{ width: '520px' }" [draggable]="false" [resizable]="false">
      <form (ngSubmit)="saveNew()" class="passenger-form">
        <div class="form-grid">
          <div class="form-field full">
            <label>Nome completo <span class="required">*</span></label>
            <input name="name" type="text" pInputText [(ngModel)]="newPassenger.name" placeholder="Ex: Lucas Pereira da Silva" />
          </div>
          <div class="form-field">
            <label>CPF <span class="required">*</span></label>
            <input name="cpf" type="text" pInputText [(ngModel)]="newPassenger.cpf" placeholder="000.000.000-00" />
          </div>
          <div class="form-field">
            <label>Matrícula <span class="required">*</span></label>
            <input name="matricula" type="text" pInputText [(ngModel)]="newPassenger.matricula" placeholder="MAT-10540" />
          </div>
          <div class="form-field">
            <label>Empresa / Contrato <span class="required">*</span></label>
            <p-dropdown name="company" [options]="companyFormOptions" [(ngModel)]="newPassenger.company" optionLabel="label" optionValue="value" placeholder="Selecione" [style]="{width:'100%'}" styleClass="tavri-dropdown"></p-dropdown>
          </div>
          <div class="form-field">
            <label>Linha e parada de embarque <span class="required">*</span></label>
            <p-dropdown name="stop" [options]="stopFormOptions" [(ngModel)]="newPassenger.stop" optionLabel="label" optionValue="value" placeholder="Selecione a linha e parada" [style]="{width:'100%'}" styleClass="tavri-dropdown"></p-dropdown>
          </div>
        </div>
        <p class="form-hint">Os dados pessoais são armazenados de forma protegida e exibidos mascarados para usuários sem permissão LGPD.</p>
        <div class="dialog-actions">
          <button type="button" pButton pRipple label="Cancelar" class="p-button-secondary" (click)="newModalVisible = false"></button>
          <button type="submit" pButton pRipple label="Salvar passageiro" class="p-button-primary" [disabled]="!canSaveNew"></button>
        </div>
      </form>
    </p-dialog>
  `,
  styles: [`
    .page-subtitle { margin: 4px 0 0; font-size: 12px; color: var(--text-color-secondary); }
    .success-banner { display: flex; align-items: center; gap: 8px; padding: 10px 14px; margin-bottom: 14px; background: var(--tavri-success-container); border: 1px solid #BBF7D0; color: var(--tavri-on-success-container); border-radius: var(--border-radius); font-size: 12px; font-weight: 500; }
    .success-banner .material-symbols-outlined { font-size: 18px; }
    .kpi-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-bottom: 16px; }
    @media (min-width: 1000px) { .kpi-grid { grid-template-columns: repeat(4, 1fr); } }
    .kpi-card { background: var(--surface-card); border: 1px solid var(--surface-border); border-radius: var(--border-radius-lg); padding: 14px; display: flex; gap: 10px; align-items: flex-start; }
    .kpi-icon { width: 36px; height: 36px; border-radius: var(--border-radius-md); background: #EEF3F7; color: #2B3A4A; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .kpi-icon.amber { background: #FEF6E6; color: #B45309; }
    .kpi-icon.red { background: #FEF2F2; color: #B91C1C; }
    .kpi-icon.green { background: #ECFDF5; color: #15803D; }
    .kpi-icon .material-symbols-outlined { font-size: 18px; }
    .kpi-body { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
    .kpi-label { font-size: 11px; font-weight: 500; color: var(--text-color-secondary); }
    .kpi-value { font-size: 21px; font-weight: 700; line-height: 26px; color: var(--text-color); font-variant-numeric: tabular-nums; }
    .kpi-value.ok { font-size: 16px; color: var(--tavri-on-success-container); padding: 4px 0; }
    .kpi-sub { font-size: 11px; color: var(--text-color-secondary); }
    .filters-bar { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; padding: 12px; background: var(--surface-card); border: 1px solid var(--surface-border); border-radius: var(--border-radius-lg); margin-bottom: 16px; }
    .filter-group { position: relative; flex: 1 1 220px; min-width: 200px; }
    .search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--text-color-secondary); pointer-events: none; font-size: 18px; }
    .filter-input { padding-left: 38px; width: 100%; height: 38px; font-size: 12px; box-sizing: border-box; }
    :host ::ng-deep .tavri-dropdown .p-dropdown { width: 100%; height: 38px; align-items: center; }
    :host ::ng-deep .tavri-dropdown .p-dropdown-label { padding: 0 10px; font-size: 12px; display: flex; align-items: center; }
    .card-container { background: var(--surface-card); border: 1px solid var(--surface-border); border-radius: var(--border-radius-lg); overflow: hidden; }
    :host ::ng-deep .p-datatable-thead > tr > th { background: var(--surface-card); color: var(--text-color-secondary); font-size: 11px; font-weight: 600; padding: 12px 16px; border-bottom: 1px solid var(--surface-border); }
    :host ::ng-deep .p-datatable-tbody > tr > td { padding: 12px 16px; font-size: 12px; border-bottom: 1px solid var(--surface-border); vertical-align: middle; }
    .cell-stack { display: flex; flex-direction: column; gap: 2px; }
    .muted { color: var(--text-color-secondary); }
    .small { font-size: 11px; }
    .mono { font-family: var(--tavri-font-mono); font-variant-numeric: tabular-nums; }
    .table-footer { margin: 0; padding: 10px 16px; font-size: 11px; color: var(--text-color-secondary); border-top: 1px solid var(--surface-border); }
    .empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; padding: 48px 24px; text-align: center; }
    .empty-state .material-symbols-outlined { font-size: 36px; color: var(--text-color-secondary); opacity: 0.6; }
    .empty-state strong { font-size: 14px; color: var(--text-color); }
    .empty-state p { margin: 0 0 10px; font-size: 12px; color: var(--text-color-secondary); }
    .passenger-form { display: flex; flex-direction: column; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .form-field { display: flex; flex-direction: column; gap: 5px; }
    .form-field.full { grid-column: 1 / -1; }
    .form-field label { font-size: 12px; font-weight: 600; color: var(--text-color); }
    .form-field input { height: 38px; font-size: 12px; box-sizing: border-box; width: 100%; }
    .required { color: var(--tavri-error); }
    .form-hint { margin: 12px 0 0; padding: 10px 12px; border-radius: var(--border-radius); background: var(--tavri-info-container); color: var(--tavri-on-info-container); font-size: 11px; line-height: 1.5; }
    .dialog-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 16px; }
  `]
})
export class PassengersListComponent {
  private store = inject(PassengersService);

  searchQuery = '';
  selectedCompany = 'all';
  selectedLine = 'all';
  selectedStatus = 'all';
  successMessage = '';

  newModalVisible = false;
  newPassenger = { name: '', cpf: '', matricula: '', company: '', stop: '' };

  companyOptions = [
    { label: 'Todas as empresas', value: 'all' },
    ...PASSENGER_COMPANIES.map(company => ({ label: company, value: company }))
  ];

  lineOptions = [
    { label: 'Todas as linhas', value: 'all' },
    ...[['L-104', 'Linha L-104'], ['L-208', 'Linha L-208'], ['L-315', 'Linha L-315'], ['L-402', 'Linha L-402']].map(([value, label]) => ({ label, value }))
  ];

  statusOptions = [
    { label: 'Todos status', value: 'all' },
    { label: 'Ativo', value: 'active' },
    { label: 'Pendente', value: 'pending' },
    { label: 'Bloqueado', value: 'blocked' }
  ];

  companyFormOptions = PASSENGER_COMPANIES.map(company => ({ label: company, value: company }));
  stopFormOptions = PASSENGER_STOPS.map(stop => ({ label: stop, value: stop }));

  get passengers(): Passenger[] {
    return this.store.passengers();
  }

  get filteredPassengers(): Passenger[] {
    const query = this.searchQuery.trim().toLowerCase();
    return this.passengers.filter(p => {
      if (query && !`${p.name} ${p.matricula} ${p.stop}`.toLowerCase().includes(query)) return false;
      if (this.selectedCompany !== 'all' && p.company !== this.selectedCompany) return false;
      if (this.selectedLine !== 'all' && p.line !== this.selectedLine) return false;
      if (this.selectedStatus !== 'all' && p.status !== this.selectedStatus) return false;
      return true;
    });
  }

  get canSaveNew(): boolean {
    return Boolean(
      this.newPassenger.name.trim() &&
      this.newPassenger.cpf.replace(/\D/g, '').length >= 11 &&
      this.newPassenger.matricula.trim() &&
      this.newPassenger.company &&
      this.newPassenger.stop
    );
  }

  maskCpf(cpf: string): string {
    return maskCpf(cpf);
  }

  statusLabel(status: Passenger['status']): string {
    return status === 'active' ? 'Ativo' : status === 'pending' ? 'Pendente' : 'Bloqueado';
  }

  statusSeverity(status: Passenger['status']): 'success' | 'warn' | 'danger' {
    return status === 'active' ? 'success' : status === 'pending' ? 'warn' : 'danger';
  }

  clearFilters() {
    this.searchQuery = '';
    this.selectedCompany = 'all';
    this.selectedLine = 'all';
    this.selectedStatus = 'all';
  }

  openNewModal() {
    this.newPassenger = { name: '', cpf: '', matricula: '', company: '', stop: '' };
    this.newModalVisible = true;
  }

  saveNew() {
    if (!this.canSaveNew) return;
    const company = this.newPassenger.company;
    const contract = company === 'BioFarma Labs Ltda' ? 'CTR-2026-014'
      : company === 'Metalúrgica Sul S.A.' ? 'CTR-2025-008'
      : company === 'TechPark Corporativo' ? 'CTR-2026-022' : 'CTR-2026-019';
    this.store.add({
      name: this.newPassenger.name.trim(),
      cpf: this.newPassenger.cpf,
      matricula: this.newPassenger.matricula.trim(),
      company,
      contract,
      unit: 'Unidade principal',
      line: this.newPassenger.stop.split(' · ')[0],
      stop: this.newPassenger.stop,
      status: 'pending'
    });
    this.newModalVisible = false;
    this.successMessage = `Passageiro ${this.newPassenger.name.trim()} cadastrado com sucesso.`;
  }
}
