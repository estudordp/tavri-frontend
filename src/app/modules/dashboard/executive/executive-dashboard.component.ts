import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { ChartModule } from 'primeng/chart';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';
import { BadgeModule } from 'primeng/badge';
import { SkeletonModule } from 'primeng/skeleton';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

interface KPI {
  label: string;
  value: string | number;
  subValue: string;
  subLabel: string;
  trend?: string;
  icon: string;
  iconColor: string;
  bgColor: string;
  trendClass?: 'positive' | 'neutral' | 'warning';
}

interface ChartData {
  labels: string[];
  datasets: { label: string; data: number[]; backgroundColor: string }[];
}

@Component({
  selector: 'app-executive-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, CardModule, ChartModule, TableModule, ButtonModule, DropdownModule, BadgeModule, SkeletonModule],
  template: `
    <section class="dashboard-header">
      <h1 class="page-title">Visão geral executiva</h1>
      <div class="header-actions">
        <p-dropdown
          [options]="periodOptions"
          [(ngModel)]="selectedPeriod"
          optionLabel="label"
          optionValue="value"
          [style]="{ width: '220px' }"
          (onChange)="onPeriodChange()"
          styleClass="tavri-dropdown"
        ></p-dropdown>
        <button pButton pRipple label="Exportar resumo" class="p-button-secondary" icon="pi pi-download"></button>
        <a routerLink="/viagens" [queryParams]="{ nova: 1 }" pButton pRipple label="Programar viagem" icon="pi pi-plus" class="p-button-primary"></a>
      </div>
    </section>

    <section aria-label="Indicadores principais" class="kpi-grid">
      @for (kpi of kpis(); track kpi.label) {
        <article class="kpi-card">
          <header class="kpi-header">
            <div class="kpi-icon" [style.background-color]="kpi.bgColor">
              <span class="material-symbols-outlined" [style.color]="kpi.iconColor">{{ kpi.icon }}</span>
            </div>
            <span class="material-symbols-outlined chevron">chevron_right</span>
          </header>
          <div class="kpi-body">
            <span class="kpi-label">{{ kpi.label }}</span>
            <div class="kpi-value-row">
              <span class="kpi-value">{{ kpi.value }}</span>
              <span class="kpi-sub" [ngClass]="kpi.trendClass">{{ kpi.subValue }}</span>
            </div>
            <span class="kpi-sub-label">{{ kpi.subLabel }}</span>
          </div>
        </article>
      }
    </section>

    <section class="charts-grid">
      <article class="chart-card">
        <header class="chart-header">
          <div>
            <h2 class="chart-title">Taxa de conclusão de viagens</h2>
            <p class="chart-subtitle">Volume diário · {{ periodLabel }}</p>
          </div>
          <div class="chart-meta">
            <span class="chart-kpi">97,8%</span>
            <span class="trend up"><span class="material-symbols-outlined">trending_up</span>+1,4%</span>
          </div>
        </header>
        <p-chart type="bar" [data]="completionChartData" [options]="barChartOptions" class="chart-canvas"></p-chart>
      </article>

      <article class="chart-card">
        <header class="chart-header">
          <div>
            <h2 class="chart-title">Receita vs. custos (BRL)</h2>
            <p class="chart-subtitle">Alocação por filial · {{ periodLabel }}</p>
          </div>
          <span class="chart-kpi margin-badge">Margem 31,2%</span>
        </header>
        <div class="branch-bars">
          @for (branch of branchData; track branch.name) {
            <div class="branch-row">
              <div class="branch-info">
                <span class="branch-name">{{ branch.name }}</span>
                <span class="branch-values">{{ branch.revenue }} / {{ branch.cost }}</span>
              </div>
              <div class="branch-bars-container">
                <div class="bar-wrapper">
                  <div class="bar revenue" [style.width.%]="branch.revenuePct"></div>
                </div>
                <div class="bar-wrapper">
                  <div class="bar cost" [style.width.%]="branch.costPct"></div>
                </div>
              </div>
            </div>
          }
          <footer class="chart-legend">
            <span class="legend-item"><span class="legend-dot revenue"></span>Receita faturada</span>
            <span class="legend-item"><span class="legend-dot cost"></span>Custo operacional</span>
          </footer>
        </div>
      </article>
    </section>

    <section class="alerts-section">
      <div class="section-header">
        <div>
          <h2 class="section-title">Alertas de vencimento e manutenção</h2>
          <p class="section-subtitle">Contratos, documentos regulatórios e revisões programadas para os próximos 30 dias.</p>
        </div>
        <button pButton pRipple label="Ver todos" class="p-button-secondary" icon="pi pi-list"></button>
      </div>

      <p-table [value]="alerts" [paginator]="true" [rows]="5" [showCurrentPageReport]="true" responsiveLayout="scroll" class="alerts-table">
        <ng-template pTemplate="header">
          <tr>
            <th>Categoria</th>
            <th>Identificador</th>
            <th>Descrição / Entidade</th>
            <th>Vencimento</th>
            <th>Situação</th>
            <th style="text-align: right">Ação</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-alert>
          <tr>
            <td><span class="category-label">{{ alert.category }}</span></td>
            <td><span class="mono">{{ alert.id }}</span></td>
            <td>{{ alert.description }}</td>
            <td><span class="mono">{{ alert.dueDate }}</span></td>
            <td>
              <p-badge [value]="alert.statusLabel" [severity]="alert.severity" class="tavri-badge"></p-badge>
            </td>
            <td style="text-align: right">
              <a href="#" class="action-link">{{ alert.action }}</a>
            </td>
          </tr>
        </ng-template>
      </p-table>
    </section>
  `,
  styles: [`
    .dashboard-header {
      display: flex;
      flex-direction: column;
      gap: var(--tavri-space-lg);
      margin-bottom: var(--tavri-space-xl);
    }
    @media (min-width: 640px) {
      .dashboard-header {
        flex-direction: row;
        align-items: flex-start;
        justify-content: space-between;
      }
    }
    .header-actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--tavri-space-sm);
      align-items: center;
    }
    :host ::ng-deep .tavri-dropdown .p-dropdown {
      min-width: 220px;
    }

    .kpi-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--tavri-space-lg);
      margin-bottom: var(--tavri-space-xl);
    }
    @media (min-width: 640px) { .kpi-grid { grid-template-columns: repeat(2, 1fr); } }
    @media (min-width: 1024px) { .kpi-grid { grid-template-columns: repeat(4, 1fr); } }

    .kpi-card {
      background: var(--surface-card);
      border: 1px solid var(--surface-border);
      border-radius: var(--border-radius-lg);
      padding: 20px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: var(--tavri-space-md);
      min-height: 140px;
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
      transition: border-color 120ms ease, box-shadow 120ms ease;
    }
    .kpi-card:hover {
      border-color: var(--tavri-color-outline);
      box-shadow: 0 6px 18px rgba(15, 23, 42, 0.06);
    }
    .kpi-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .kpi-icon {
      width: 36px;
      height: 36px;
      border-radius: var(--border-radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      border: none;
    }
    .kpi-icon .material-symbols-outlined { font-size: 19px; }
    .chevron { color: var(--text-color-secondary); font-size: 18px; }
    .kpi-body { display: flex; flex-direction: column; gap: var(--tavri-space-xs); }
    .kpi-label {
      font-family: var(--font-family);
      font-size: 12px;
      font-weight: 500;
      color: var(--text-color-secondary);
    }
    .kpi-value-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .kpi-value {
      font-family: var(--font-family);
      font-size: 22px;
      font-weight: 700;
      line-height: 30px;
      letter-spacing: -0.4px;
      color: var(--text-color);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .kpi-sub {
      font-family: var(--tavri-font-mono);
      font-size: 11px;
      font-weight: 500;
      padding: 2px 6px;
      border-radius: var(--border-radius-full);
      white-space: nowrap;
      flex-shrink: 0;
    }
    .kpi-sub.positive { background: var(--tavri-success-container); color: var(--tavri-on-success-container); }
    .kpi-sub.neutral { background: var(--tavri-info-container); color: var(--tavri-on-info-container); }
    .kpi-sub.warning { background: var(--tavri-warning-container); color: var(--tavri-on-warning-container); }
    .kpi-sub-label {
      font-family: var(--font-family);
      font-size: 12px;
      line-height: 18px;
      color: var(--text-color-secondary);
      font-variant-numeric: tabular-nums;
    }

    .charts-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--tavri-space-lg);
      margin-bottom: var(--tavri-space-xl);
    }
    @media (min-width: 1024px) {
      .charts-grid {
        grid-template-columns: 7fr 5fr;
      }
    }
    .chart-card {
      background: var(--surface-card);
      border: 1px solid var(--surface-border);
      border-radius: var(--border-radius-lg);
      padding: var(--tavri-space-lg);
      display: flex;
      flex-direction: column;
      gap: var(--tavri-space-lg);
    }
    .chart-header {
      display: flex;
      flex-direction: column;
      gap: var(--tavri-space-sm);
    }
    @media (min-width: 640px) {
      .chart-header {
        flex-direction: row;
        align-items: flex-start;
        justify-content: space-between;
      }
    }
    .chart-title {
      font-family: var(--font-family);
      font-size: 18px;
      font-weight: 600;
      line-height: 24px;
      letter-spacing: -0.2px;
      color: var(--text-color);
      margin: 0;
    }
    .chart-subtitle {
      font-family: var(--font-family);
      font-size: 12px;
      line-height: 18px;
      color: var(--text-color-secondary);
      margin: 0;
    }
    .chart-meta { display: flex; align-items: center; gap: var(--tavri-space-sm); }
    .chart-kpi {
      font-family: var(--tavri-font-mono);
      font-size: 24px;
      font-weight: 600;
      color: var(--text-color);
    }
    .margin-badge {
      font-family: var(--tavri-font-mono);
      font-size: 12px;
      font-weight: 500;
      background: var(--tavri-success-container);
      color: var(--tavri-on-success-container);
      padding: 2px 8px;
      border-radius: var(--border-radius-full);
    }
    .trend.up {
      font-family: var(--tavri-font-mono);
      font-size: 12px;
      font-weight: 500;
      color: var(--tavri-success);
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .trend .material-symbols-outlined { font-size: 14px; }
    .chart-canvas { height: 200px; }
    :host ::ng-deep .chart-canvas .p-chart { height: 100% !important; }

    .branch-bars { display: flex; flex-direction: column; gap: var(--tavri-space-lg); }
    .branch-row { display: flex; flex-direction: column; gap: var(--tavri-space-xs); }
    @media (min-width: 640px) {
      .branch-row { flex-direction: row; align-items: center; gap: var(--tavri-space-md); }
    }
    .branch-info { display: flex; flex-direction: column; gap: 4px; min-width: 120px; }
    .branch-name {
      font-family: var(--font-family);
      font-size: 12px;
      font-weight: 500;
      color: var(--text-color);
    }
    .branch-values {
      font-family: var(--tavri-font-mono);
      font-size: 11px;
      color: var(--text-color-secondary);
    }
    .branch-bars-container {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    @media (min-width: 640px) {
      .branch-bars-container { flex-direction: row; align-items: center; gap: var(--tavri-space-sm); }
    }
    .bar-wrapper {
      height: 10px;
      background: var(--surface-container);
      border-radius: var(--border-radius-sm);
      overflow: hidden;
    }
    @media (min-width: 640px) {
      .bar-wrapper { height: 6px; width: 100%; }
    }
    .bar {
      height: 100%;
      border-radius: var(--border-radius-sm);
      transition: width 300ms ease-out;
    }
    .bar.revenue { background-color: var(--primary-color); }
    .bar.cost { background-color: var(--tavri-tertiary); }
    .chart-legend {
      display: flex;
      gap: var(--tavri-space-lg);
      padding-top: var(--tavri-space-md);
      border-top: 1px solid var(--surface-border);
    }
    .legend-item {
      display: inline-flex;
      align-items: center;
      gap: var(--tavri-space-xs);
      font-family: var(--font-family);
      font-size: 11px;
      color: var(--text-color-secondary);
    }
    .legend-dot {
      width: 10px;
      height: 10px;
      border-radius: var(--border-radius-sm);
    }
    .legend-dot.revenue { background-color: var(--primary-color); }
    .legend-dot.cost { background-color: var(--tavri-tertiary); }

    .alerts-section { background: var(--surface-card); border: 1px solid var(--surface-border); border-radius: var(--border-radius-lg); overflow: hidden; }
    .section-header {
      display: flex;
      flex-direction: column;
      gap: var(--tavri-space-sm);
      padding: var(--tavri-space-lg);
      border-bottom: 1px solid var(--surface-border);
    }
    @media (min-width: 640px) {
      .section-header { flex-direction: row; align-items: flex-start; justify-content: space-between; }
    }
    .section-title {
      font-family: var(--font-family);
      font-size: 18px;
      font-weight: 600;
      color: var(--text-color);
      margin: 0;
    }
    .section-subtitle {
      font-family: var(--font-family);
      font-size: 12px;
      line-height: 18px;
      color: var(--text-color-secondary);
      margin: 0;
    }
    .alerts-table :host ::ng-deep .p-table thead th {
      font-size: 12px;
      font-weight: 500;
      padding: var(--tavri-space-md) var(--tavri-space-lg);
    }
    .alerts-table :host ::ng-deep .p-table tbody td {
      padding: var(--tavri-space-md) var(--tavri-space-lg);
      font-size: 13px;
    }
    .category-label {
      font-family: var(--font-family);
      font-size: 12px;
      font-weight: 500;
      color: var(--text-color);
    }
    .mono {
      font-family: var(--tavri-font-mono);
      font-size: 12px;
      font-weight: 500;
      color: var(--text-color);
    }
    .tavri-badge {
      font-family: var(--font-family);
      font-size: 11px;
      font-weight: 500;
    }
    .action-link {
      font-family: var(--font-family);
      font-size: 12px;
      font-weight: 500;
      color: var(--primary-color);
      text-decoration: none;
    }
    .action-link:hover { text-decoration: underline; }

    /* Skeleton loading */
    .skeleton-kpi { height: 140px; }
    .skeleton-chart { height: 300px; }
    .skeleton-table { height: 200px; }
  `]
})
export class ExecutiveDashboardComponent implements OnInit {
  selectedPeriod = '2026-12';
  periodLabel = '12/12/2026 a 18/12/2026';
  periodOptions = [
    { label: 'Dezembro 2026 (01/12 – 18/12)', value: '2026-12' },
    { label: 'Novembro 2026', value: '2026-11' },
    { label: '4º Trimestre 2026', value: 'q4-2026' }
  ];

  kpis = signal<KPI[]>([
    { label: 'Contratos ativos', value: 42, subValue: '38 empresas', subLabel: '1.840 passageiros vinculados', icon: 'description', iconColor: '#2B3A4A', bgColor: '#EEF3F7', trendClass: 'positive' },
    { label: 'Viagens programadas hoje', value: 118, subValue: '94 concluídas', subLabel: '3 ocorrências abertas no turno', icon: 'directions_bus', iconColor: '#64849E', bgColor: '#EDF2F7', trendClass: 'neutral' },
    { label: 'Veículos disponíveis', value: '86 / 94', subValue: '91,5%', subLabel: '8 em manutenção programada', icon: 'airport_shuttle', iconColor: '#15803D', bgColor: '#ECFDF5', trendClass: 'positive' },
    { label: 'Faturamento do período', value: 'R$ 1.482.500', subValue: 'SLA 98,4%', subLabel: 'R$ 38.400,00 a receber vencido', icon: 'payments', iconColor: '#B45309', bgColor: '#FEF6E6', trendClass: 'warning' }
  ]);

  completionChartData: ChartData = {
    labels: ['12/12', '13/12', '14/12', '15/12', '16/12', '17/12', 'Hoje'],
    datasets: [
      { label: 'Viagens', data: [83, 68, 14, 8, 8, 12, 30], backgroundColor: '#CBD5E1' }
    ]
  };

  barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#506F86', font: { family: 'JetBrains Mono', size: 11 } } },
      y: { grid: { color: '#E2E8F0', borderDash: [3, 3], drawBorder: false }, ticks: { color: '#506F86', font: { family: 'JetBrains Mono', size: 11 }, stepSize: 35, max: 140 } }
    }
  };

  branchData = [
    { name: 'SP Capital', revenue: 'R$ 742.000', cost: 'R$ 504.500', revenuePct: 78, costPct: 54 },
    { name: 'Campinas', revenue: 'R$ 438.500', cost: 'R$ 298.200', revenuePct: 58, costPct: 40 },
    { name: 'ABC Paulista', revenue: 'R$ 302.000', cost: 'R$ 216.800', revenuePct: 42, costPct: 31 }
  ];

  alerts = [
    { category: 'Documento', id: 'FVN-4B82', description: 'Laudo de inspeção ARTESP · Ônibus Executivo 46L', dueDate: '21/12/2026', statusLabel: 'Vence em 3 dias', severity: 'danger', action: 'Atualizar anexo' },
    { category: 'Contrato', id: 'CTR-2025-009', description: 'Metalúrgica Sul S.A. · Renovação de vigência anual', dueDate: '31/12/2026', statusLabel: 'Vence em 13 dias', severity: 'warn', action: 'Gerar aditivo' },
    { category: 'Manutenção', id: 'GHT-9E14', description: 'Revisão preventiva 60.000 km · Micro-ônibus 28L', dueDate: '04/01/2027', statusLabel: 'Agendada', severity: 'info', action: 'Ver ordem' },
    { category: 'Documento', id: 'FVN-7A33', description: 'Licença de operação EMTU · Micro-ônibus 28L', dueDate: '15/01/2027', statusLabel: 'Vence em 28 dias', severity: 'warn', action: 'Renovar' },
    { category: 'Contrato', id: 'CTR-2025-015', description: 'TechCorp Brasil Ltda · Reajuste anual 8,5%', dueDate: '20/01/2027', statusLabel: 'Pendente assinatura', severity: 'info', action: 'Enviar para assinatura' }
  ];

  ngOnInit() {}

  onPeriodChange() {
    const opt = this.periodOptions.find(o => o.value === this.selectedPeriod);
    this.periodLabel = opt ? opt.label : '';
    // Reload charts/data for period
  }
}