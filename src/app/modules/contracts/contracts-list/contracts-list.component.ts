import { Component, inject } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { Contract, ContractsService, CONTRACT_MODALITIES, CONTRACT_UNITS } from '../contracts.service';
import { downloadCsv } from '../../../core/utils/csv';

@Component({
  selector: 'app-contracts-list',
  standalone: true,
  imports: [CommonModule, FormsModule, CardModule, TableModule, ButtonModule, TagModule, DropdownModule, InputTextModule, RouterLink, CurrencyPipe],
  template: `
    <section class="page-header">
      <div>
        <h1 class="page-title">Contratos</h1>
        <p class="page-subtitle">Vigências, serviços de fretamento, regras comerciais, SLA de pontualidade e aditivos.</p>
      </div>
      <div class="header-actions">
        <button pButton pRipple label="Exportar lista" icon="pi pi-download" class="p-button-secondary" (click)="exportList()"></button>
        <a routerLink="/contratos/novo" pButton pRipple label="Novo contrato" icon="pi pi-plus" class="p-button-primary"></a>
      </div>
    </section>

    <section class="kpi-grid">
      <article class="kpi-card">
        <div class="kpi-icon"><span class="material-symbols-outlined">description</span></div>
        <div class="kpi-body">
          <span class="kpi-label">Contratos ativos</span>
          <span class="kpi-value">18</span>
          <span class="kpi-sub">14 empresas contratantes</span>
        </div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon amber"><span class="material-symbols-outlined">payments</span></div>
        <div class="kpi-body">
          <span class="kpi-label">Receita mensal contratada</span>
          <span class="kpi-value">R$ 846.400,00</span>
          <span class="kpi-sub positive">+6,2% vs nov/2026</span>
        </div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon red"><span class="material-symbols-outlined">event_upcoming</span></div>
        <div class="kpi-body">
          <span class="kpi-label">Vencimentos em 30 dias</span>
          <span class="kpi-value">2</span>
          <span class="kpi-sub">R$ 292.700,00 em renovação</span>
        </div>
      </article>
    </section>

    <section class="filters-bar contracts-filters">
      <div class="contracts-filter-grid">
        <div class="filter-group">
          <span class="material-symbols-outlined search-icon">search</span>
          <input type="search" pInputText placeholder="Buscar código ou empresa..." [(ngModel)]="searchQuery" (input)="page = 0" class="filter-input" aria-label="Buscar contratos">
        </div>
        <p-dropdown [options]="unitOptions" [(ngModel)]="selectedUnit" (onChange)="page = 0" optionLabel="label" optionValue="value" placeholder="Todas as filiais" [style]="{width:'100%'}" styleClass="tavri-dropdown"></p-dropdown>
        <p-dropdown [options]="modalityOptions" [(ngModel)]="selectedModality" (onChange)="page = 0" optionLabel="label" optionValue="value" placeholder="Todas as modalidades" [style]="{width:'100%'}" styleClass="tavri-dropdown"></p-dropdown>
        <p-dropdown [options]="statusOptions" [(ngModel)]="selectedStatus" (onChange)="page = 0" optionLabel="label" optionValue="value" placeholder="Todos os status" [style]="{width:'100%'}" styleClass="tavri-dropdown"></p-dropdown>
      </div>
      <button pButton pRipple label="Limpar filtros" icon="pi pi-filter-slash" class="p-button-text p-button-sm contracts-clear" (click)="clearFilters()"></button>
    </section>

    <article class="card-container">
      <p-table *ngIf="filteredContracts.length > 0" [value]="filteredContracts" [paginator]="filteredContracts.length > 10" [rows]="10" [showCurrentPageReport]="true" responsiveLayout="scroll">
        <ng-template pTemplate="header">
          <tr>
            <th>Contrato</th>
            <th>Empresa contratante</th>
            <th>Modalidade / Linhas</th>
            <th>Vigência</th>
            <th>Valor mensal</th>
            <th>SLA</th>
            <th>Status</th>
            <th style="text-align: right">Ações</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-contract>
          <tr>
            <td><a class="contract-code mono" [routerLink]="['/contratos', contract.id]">{{ contract.code }}</a></td>
            <td>
              <div class="cell-stack">
                <strong>{{ contract.company }}</strong>
                <span class="muted small">{{ contract.unit }}</span>
              </div>
            </td>
            <td>
              <div class="cell-stack">
                <span>{{ contract.modality }}</span>
                <span class="muted small">{{ contract.lines }} linhas · {{ contract.passengers }} passageiros</span>
              </div>
            </td>
            <td><span class="mono">{{ contract.end }}</span></td>
            <td><span class="mono">{{ contract.monthlyValue | currency: 'BRL' }}</span></td>
            <td><span class="mono">{{ contract.sla | number: '1.1-1' }}%</span></td>
            <td><p-tag [value]="getStatusLabel(contract)" [severity]="getStatusSeverity(contract.status)"></p-tag></td>
            <td style="text-align: right">
              <a [routerLink]="['/contratos', contract.id]" pButton pRipple label="Detalhes" class="p-button-text p-button-sm"></a>
            </td>
          </tr>
        </ng-template>
      </p-table>

      <div class="empty-state" *ngIf="filteredContracts.length === 0">
        <span class="material-symbols-outlined">description</span>
        <strong>Nenhum contrato encontrado</strong>
        <p>Limpe os filtros aplicados para visualizar todos os contratos cadastrados.</p>
        <button pButton pRipple label="Limpar filtros" class="p-button-secondary" (click)="clearFilters()"></button>
      </div>
      <p class="table-footer">Exibindo {{ filteredContracts.length }} de {{ contracts.length }} registros filtrados (18 contratos no total)</p>
    </article>
  `,
  styles: [`
    .page-subtitle { margin: 4px 0 0; font-size: 12px; color: var(--text-color-secondary); }
    .kpi-grid { display: grid; grid-template-columns: 1fr; gap: 14px; margin-bottom: 16px; }
    @media (min-width: 900px) { .kpi-grid { grid-template-columns: repeat(3, 1fr); } }
    .kpi-card { background: var(--surface-card); border: 1px solid var(--surface-border); border-radius: var(--border-radius-lg); padding: 16px; display: flex; gap: 12px; align-items: flex-start; }
    .kpi-icon { width: 38px; height: 38px; border-radius: var(--border-radius-md); background: #EEF3F7; color: #2B3A4A; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .kpi-icon.amber { background: #FEF6E6; color: #B45309; }
    .kpi-icon.red { background: #FEF2F2; color: #B91C1C; }
    .kpi-icon .material-symbols-outlined { font-size: 19px; }
    .kpi-body { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
    .kpi-label { font-size: 11px; font-weight: 500; color: var(--text-color-secondary); }
    .kpi-value { font-size: 22px; font-weight: 700; line-height: 28px; color: var(--text-color); font-variant-numeric: tabular-nums; }
    .kpi-sub { font-size: 11px; color: var(--text-color-secondary); }
    .kpi-sub.positive { color: var(--tavri-on-success-container); font-weight: 600; }
    .filters-bar { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; padding: 12px; background: var(--surface-card); border: 1px solid var(--surface-border); border-radius: var(--border-radius-lg); margin-bottom: 16px; }
    .contracts-filters { align-items: center; justify-content: space-between; gap: 14px; padding: 16px; background: var(--tavri-color-surface-container-low); }
    .contracts-filter-grid { display: grid; grid-template-columns: 1fr; gap: 12px; flex: 1 1 auto; width: 100%; min-width: 0; }
    @media (min-width: 1024px) { .contracts-filter-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); flex-basis: 0; width: auto; } }
    .contracts-filters .filter-group { position: relative; min-width: 0; width: 100%; }
    .contracts-filters .filter-input { padding-left: 38px; width: 100%; height: 38px; font-size: 12px; box-sizing: border-box; }
    .search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--text-color-secondary); pointer-events: none; font-size: 18px; }
    :host ::ng-deep .contracts-clear.p-button { color: var(--text-color-secondary); font-size: 12px; padding: 0 10px; height: 38px; white-space: nowrap; flex-shrink: 0; }
    :host ::ng-deep .contracts-clear.p-button .p-button-icon { font-size: 14px; }

    /* keep the previous filter style definitions intact */
    .filter-group { position: relative; flex: 1 1 220px; min-width: 200px; }
    .filter-input { padding-left: 38px; width: 100%; height: 38px; font-size: 12px; box-sizing: border-box; }
    :host ::ng-deep .p-dropdown.tavri-dropdown { width: 100%; height: 38px; align-items: center; }
    :host ::ng-deep .p-dropdown.tavri-dropdown .p-dropdown-label { padding: 0 10px; font-size: 12px; display: flex; align-items: center; }
    .card-container { background: var(--surface-card); border: 1px solid var(--surface-border); border-radius: var(--border-radius-lg); overflow: hidden; }
    :host ::ng-deep .p-datatable-thead > tr > th { background: var(--surface-card); color: var(--text-color-secondary); font-size: 11px; font-weight: 600; padding: 12px 16px; border-bottom: 1px solid var(--surface-border); }
    :host ::ng-deep .p-datatable-tbody > tr > td { padding: 12px 16px; font-size: 12px; border-bottom: 1px solid var(--surface-border); vertical-align: middle; }
    .cell-stack { display: flex; flex-direction: column; gap: 2px; }
    .muted { color: var(--text-color-secondary); }
    .small { font-size: 11px; }
    .mono { font-family: var(--tavri-font-mono); font-size: 12px; font-variant-numeric: tabular-nums; }
    .contract-code { color: var(--primary-color); font-weight: 600; text-decoration: none; }
    .contract-code:hover { text-decoration: underline; }
    .table-footer { margin: 0; padding: 10px 16px; font-size: 11px; color: var(--text-color-secondary); border-top: 1px solid var(--surface-border); }
    .empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; padding: 48px 24px; text-align: center; }
    .empty-state .material-symbols-outlined { font-size: 36px; color: var(--text-color-secondary); opacity: 0.6; }
    .empty-state strong { font-size: 14px; color: var(--text-color); }
    .empty-state p { margin: 0 0 10px; font-size: 12px; color: var(--text-color-secondary); }
  `]
})
export class ContractsListComponent {
  private store = inject(ContractsService);

  searchQuery = '';
  selectedUnit = 'all';
  selectedModality = 'all';
  selectedStatus = 'all';
  page = 0;

  get contracts(): Contract[] {
    return this.store.contracts();
  }

  get activeCount(): number {
    return this.contracts.filter(c => c.status === 'active' || c.status === 'expiring' || c.status === 'renewing').length;
  }

  get totalMonthlyRevenue(): number {
    return this.contracts
      .filter(c => c.status !== 'closed')
      .reduce((sum, c) => sum + c.monthlyValue, 0);
  }

  get filteredContracts(): Contract[] {
    const query = this.searchQuery.trim().toLowerCase();
    return this.contracts.filter(c => {
      if (query && !`${c.code} ${c.company}`.toLowerCase().includes(query)) return false;
      if (this.selectedUnit !== 'all' && c.unit !== this.selectedUnit) return false;
      if (this.selectedModality !== 'all' && c.modality !== this.selectedModality) return false;
      if (this.selectedStatus !== 'all' && c.status !== this.selectedStatus) return false;
      return true;
    });
  }

  unitOptions = [
    { label: 'Todas as filiais', value: 'all' },
    ...CONTRACT_UNITS.map(unit => ({ label: `Filial ${unit}`, value: unit }))
  ];

  modalityOptions = [
    { label: 'Todas as modalidades', value: 'all' },
    ...CONTRACT_MODALITIES.map(modality => ({ label: modality, value: modality }))
  ];

  statusOptions = [
    { label: 'Todos os status', value: 'all' },
    { label: 'Ativo', value: 'active' },
    { label: 'Vence em breve', value: 'expiring' },
    { label: 'Em renovação', value: 'renewing' },
    { label: 'Encerrado', value: 'closed' }
  ];

  clearFilters() {
    this.searchQuery = '';
    this.selectedUnit = 'all';
    this.selectedModality = 'all';
    this.selectedStatus = 'all';
  }

  getStatusLabel(contract: Contract): string {
    switch (contract.status) {
      case 'active': return 'Ativo';
      case 'expiring': return 'Vence em 18 dias';
      case 'renewing': return 'Em renovação';
      case 'closed': return 'Encerrado';
    }
  }

  getStatusSeverity(status: Contract['status']): 'success' | 'info' | 'warn' | 'secondary' {
    switch (status) {
      case 'active': return 'success';
      case 'expiring': return 'warn';
      case 'renewing': return 'info';
      case 'closed': return 'secondary';
    }
  }

  exportList() {
    downloadCsv(
      'contratos.csv',
      ['Contrato', 'Empresa contratante', 'Filial', 'Modalidade', 'Linhas', 'Passageiros', 'Vigência', 'Valor mensal', 'SLA', 'Status'],
      this.filteredContracts.map(c => [
        c.code, c.company, c.unit, c.modality, c.lines, c.passengers, c.end, c.monthlyValue, `${c.sla}%`, this.getStatusLabel(c)
      ])
    );
  }
}
