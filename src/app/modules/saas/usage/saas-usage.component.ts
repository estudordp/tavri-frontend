import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { downloadCsv } from '../../../core/utils/csv';

interface UsageRow {
  name: string;
  trips: number;
  vehicles: number;
  storage: string;
  usage: number;
}

@Component({
  selector: 'app-saas-usage',
  standalone: true,
  imports: [CommonModule, ButtonModule, TableModule],
  template: `
    <section class="page-header">
      <div>
        <h1 class="page-title">Uso da Plataforma</h1>
        <p class="page-subtitle">Telemetria agregada de viagens, armazenamento documental e chamadas de API.</p>
      </div>
      <div class="header-actions">
        <button pButton pRipple label="Exportar telemetria" icon="pi pi-download" class="p-button-secondary" (click)="exportTelemetry()"></button>
      </div>
    </section>

    <div class="success-banner" *ngIf="successMessage">
      <span class="material-symbols-outlined">check_circle</span>
      <span>{{ successMessage }}</span>
    </div>

    <section class="kpi-grid">
      <article class="kpi-card">
        <div class="kpi-icon"><span class="material-symbols-outlined">data_usage</span></div>
        <div class="kpi-body"><span class="kpi-label">Uso mensal (viagens)</span><span class="kpi-value">48.920</span><span class="kpi-sub">+12% vs nov/2026</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon amber"><span class="material-symbols-outlined">directions_bus</span></div>
        <div class="kpi-body"><span class="kpi-label">Veículos monitorados</span><span class="kpi-value">1.840</span><span class="kpi-sub">128 tenants ativos</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon green"><span class="material-symbols-outlined">cloud</span></div>
        <div class="kpi-body"><span class="kpi-label">Armazenamento documental</span><span class="kpi-value">2,4 TB / 5 TB</span><span class="kpi-sub">48% da capacidade</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon red"><span class="material-symbols-outlined">speed</span></div>
        <div class="kpi-body"><span class="kpi-label">Consumo médio da franquia</span><span class="kpi-value">71%</span><span class="kpi-sub">18 tenants acima de 85% do limite</span></div>
      </article>
    </section>

    <article class="card-container">
      <h2 class="card-title">Consumo por transportadora</h2>
      <p-table [value]="rows" responsiveLayout="scroll">
        <ng-template pTemplate="header">
          <tr><th>Transportadora</th><th>Viagens no mês</th><th>Veículos ativos</th><th>Armazenamento</th><th>Consumo da franquia</th></tr>
        </ng-template>
        <ng-template pTemplate="body" let-row>
          <tr>
            <td><strong>{{ row.name }}</strong></td>
            <td class="mono">{{ row.trips }}</td>
            <td class="mono">{{ row.vehicles }}</td>
            <td class="mono">{{ row.storage }}</td>
            <td>
              <div class="usage-row">
                <div class="usage-bar"><div class="usage-fill" [style.width.%]="row.usage"></div></div>
                <span class="mono">{{ row.usage }}%</span>
              </div>
            </td>
          </tr>
        </ng-template>
      </p-table>
    </article>
  `,
  styles: [`
    .usage-row { display: flex; align-items: center; gap: 8px; }
    .usage-bar { flex: 1; height: 6px; border-radius: 999px; background: var(--surface-container); overflow: hidden; min-width: 80px; }
    .usage-fill { height: 100%; border-radius: 999px; background: var(--tavri-color-secondary); }
  `]
})
export class SaasUsageComponent {
  successMessage = '';
  private successTimer?: ReturnType<typeof setTimeout>;

  rows: UsageRow[] = [
    { name: 'TAVRI Transportes Ltda', trips: 12840, vehicles: 48, storage: '420 GB', usage: 80 },
    { name: 'Expresso Sul Fretamento', trips: 10220, vehicles: 74, storage: '680 GB', usage: 74 },
    { name: 'TransCorp Paulista S.A.', trips: 9640, vehicles: 29, storage: '310 GB', usage: 84 },
    { name: 'RotaSegura Mobilidade', trips: 2480, vehicles: 11, storage: '96 GB', usage: 73 }
  ];

  exportTelemetry(): void {
    downloadCsv(
      'telemetria_plataforma.csv',
      ['Transportadora', 'Viagens no mês', 'Veículos ativos', 'Armazenamento', 'Consumo da franquia (%)'],
      this.rows.map(row => [row.name, row.trips, row.vehicles, row.storage, row.usage])
    );
    this.notify('Telemetria exportada em CSV.');
  }

  private notify(message: string): void {
    this.successMessage = message;
    if (this.successTimer) {
      clearTimeout(this.successTimer);
    }
    this.successTimer = setTimeout(() => {
      this.successMessage = '';
    }, 4000);
  }
}
