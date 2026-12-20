import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';

type FinanceTab = 'cash' | 'measurements' | 'accounts' | 'profit';

interface Measurement {
  id: string;
  shortPeriod: string;
  fullPeriod: string;
  periodRange: string;
  company: string;
  contract: string;
  contractLabel: string;
  tripsLabel: string;
  tripCount: number;
  unitValue: number;
  value: number;
  status: 'review' | 'approved';
}

interface FinanceEntry {
  title: string;
  nature: string;
  dueDate: string;
  value: number;
  status: 'overdue' | 'pending' | 'paid';
}

interface ProfitRow {
  contract: string;
  revenue: number;
  cost: number;
  margin: number;
}

interface CashBar {
  month: string;
  entradas: number;
  saidas: number;
  entradasHeight: number;
  saidasHeight: number;
  current?: boolean;
}

@Component({
  selector: 'app-finance-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule],
  template: `
    <section class="page-header">
      <div>
        <h1 class="page-title">Financeiro</h1>
        <p class="page-subtitle">Medições contratuais por período, contas a receber e pagar, fluxo de caixa e rentabilidade por contrato.</p>
      </div>
      <div class="header-actions">
        <button pButton pRipple label="Exportar demonstrativo" icon="pi pi-download" class="p-button-secondary" (click)="exportDemo()"></button>
        <button pButton pRipple label="Novo lançamento" icon="pi pi-plus" class="p-button-primary" (click)="openEntryModal()"></button>
      </div>
    </section>

    <section class="fin-kpi-grid" aria-label="Indicadores financeiros">
      <article class="fin-kpi">
        <div class="fin-kpi-top">
          <span class="fin-kpi-label">Receita prevista (Dez/26)</span>
          <span class="material-symbols-outlined fin-kpi-icon ok" aria-hidden="true">trending_up</span>
        </div>
        <div class="fin-kpi-body">
          <span class="fin-kpi-value">R$ 482.600,00</span>
          <span class="fin-kpi-sub ok">+6,4% vs nov/2026</span>
        </div>
      </article>
      <article class="fin-kpi">
        <div class="fin-kpi-top">
          <span class="fin-kpi-label">Medições em revisão</span>
          <span class="material-symbols-outlined fin-kpi-icon warn" aria-hidden="true">fact_check</span>
        </div>
        <div class="fin-kpi-body">
          <span class="fin-kpi-value">R$ 138.400,00</span>
          <span class="fin-kpi-sub">3 medições aguardando aprovação</span>
        </div>
      </article>
      <article class="fin-kpi">
        <div class="fin-kpi-top">
          <span class="fin-kpi-label">Contas a receber vencidas</span>
          <span class="material-symbols-outlined fin-kpi-icon danger" aria-hidden="true">warning</span>
        </div>
        <div class="fin-kpi-body">
          <span class="fin-kpi-value">R$ 19.850,00</span>
          <span class="fin-kpi-sub danger">2 títulos em atraso</span>
        </div>
      </article>
      <article class="fin-kpi">
        <div class="fin-kpi-top">
          <span class="fin-kpi-label">Saldo líquido projetado</span>
          <span class="material-symbols-outlined fin-kpi-icon info" aria-hidden="true">account_balance_wallet</span>
        </div>
        <div class="fin-kpi-body">
          <span class="fin-kpi-value">R$ 164.220,00</span>
          <span class="fin-kpi-sub">Margem operacional 34,0%</span>
        </div>
      </article>
    </section>

    <div class="tabs-bar" role="tablist">
      <button type="button" role="tab" class="tab-btn" [class.active]="activeTab === 'cash'" [attr.aria-selected]="activeTab === 'cash'" (click)="activeTab = 'cash'">Fluxo de caixa</button>
      <button type="button" role="tab" class="tab-btn" [class.active]="activeTab === 'measurements'" [attr.aria-selected]="activeTab === 'measurements'" (click)="activeTab = 'measurements'">Medições contratuais</button>
      <button type="button" role="tab" class="tab-btn" [class.active]="activeTab === 'accounts'" [attr.aria-selected]="activeTab === 'accounts'" (click)="activeTab = 'accounts'">Contas e despesas</button>
      <button type="button" role="tab" class="tab-btn" [class.active]="activeTab === 'profit'" [attr.aria-selected]="activeTab === 'profit'" (click)="activeTab = 'profit'">Rentabilidade</button>
    </div>

    @if (activeTab === 'cash') {
      <div class="cash-layout">
        <article class="fin-card cash-chart-card">
          <div class="chart-head">
            <div>
              <h2 class="fin-card-title">Fluxo de caixa (Jul–Dez/2026)</h2>
              <p class="fin-card-sub">Entradas realizadas/previstas vs. saídas operacionais (em R$ mil)</p>
            </div>
            <div class="chart-legend">
              <span><i class="legend-dot entradas"></i> Entradas</span>
              <span><i class="legend-dot saidas"></i> Saídas</span>
            </div>
          </div>
          <div class="cash-bars-wrap">
            @for (bar of cashBars; track bar.month) {
              <div class="cash-col">
                <div class="cash-bars">
                  <div class="bar bar-in" [style.height.px]="bar.entradasHeight" [attr.title]="'Entradas ' + bar.month + ': R$ ' + bar.entradas + 'k'"></div>
                  <div class="bar bar-out" [style.height.px]="bar.saidasHeight" [attr.title]="'Saídas ' + bar.month + ': R$ ' + bar.saidas + 'k'"></div>
                </div>
                <span class="cash-month" [class.current]="bar.current">{{ bar.month }}</span>
              </div>
            }
          </div>
        </article>

        <article class="fin-card summary-card">
          <h2 class="fin-card-title">Resumo de Dezembro/2026</h2>
          <div class="summary-lines">
            <div class="summary-line"><span>Entradas previstas</span><strong>R$ 482.600,00</strong></div>
            <div class="summary-line"><span>Saídas (Frota + Pessoal)</span><strong>R$ 318.380,00</strong></div>
            <div class="summary-line result"><span>Resultado líquido</span><strong>R$ 164.220,00</strong></div>
          </div>
          <p class="fin-note">Status de faturamento representado de forma neutra para controle interno.</p>
        </article>
      </div>

      <div class="fin-section">
        <h2 class="fin-section-title">Medições pendentes de revisão e aprovação</h2>
        <div class="fin-table-wrap">
          <table class="fin-table">
            <thead>
              <tr>
                <th>Medição / Período</th>
                <th>Contrato / Empresa</th>
                <th>Viagens executadas</th>
                <th>Valor apurado</th>
                <th>Status</th>
                <th class="right">Ação</th>
              </tr>
            </thead>
            <tbody>
              @for (m of pendingMeasurements; track m.id; let i = $index) {
                <tr>
                  <td>
                    <div class="cell-stack">
                      <span class="mono">{{ m.id }}</span>
                      <span class="mono muted">{{ m.shortPeriod }}</span>
                    </div>
                  </td>
                  <td>
                    <div class="cell-stack">
                      <span class="fin-company">{{ m.company }}</span>
                      <span class="mono muted">{{ m.contract }}</span>
                    </div>
                  </td>
                  <td><span class="mono">{{ m.tripsLabel }}</span></td>
                  <td><span class="mono value-md">{{ brl(m.value) }}</span></td>
                  <td>
                    <span class="fin-pill warn">
                      <span class="material-symbols-outlined" aria-hidden="true">rate_review</span>
                      {{ m.status === 'review' ? 'Em revisão' : 'Aprovada · A faturar' }}
                    </span>
                  </td>
                  <td class="right">
                    <button type="button" class="fin-action-btn" [class.primary]="i === 0" (click)="openMeasurement(m)">Revisar medição</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    }

    @if (activeTab === 'measurements') {
      <div class="fin-table-wrap">
        <table class="fin-table">
          <thead>
            <tr>
              <th>Medição</th>
              <th>Contrato</th>
              <th>Valor apurado</th>
              <th>Faturamento</th>
              <th class="right">Memória</th>
            </tr>
          </thead>
          <tbody>
            @for (m of measurementRows; track m.id) {
              <tr>
                <td><span class="mono">{{ m.periodRange }}</span></td>
                <td>{{ m.contractLabel }}</td>
                <td><span class="mono">{{ brl(m.value) }}</span></td>
                <td>
                  <span class="fin-pill" [class.warn]="m.status === 'review'" [class.success]="m.status === 'approved'">
                    {{ m.status === 'review' ? 'Em revisão' : 'Aprovada · A faturar' }}
                  </span>
                </td>
                <td class="right">
                  <button type="button" class="fin-action-btn" (click)="openMeasurement(m)">Abrir memória</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }

    @if (activeTab === 'accounts') {
      <div class="fin-table-wrap">
        <table class="fin-table">
          <thead>
            <tr>
              <th>Lançamento / Categoria</th>
              <th>Natureza</th>
              <th>Vencimento</th>
              <th>Valor</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            @for (e of entries; track $index) {
              <tr>
                <td><span class="fin-entry-title">{{ e.title }}</span></td>
                <td>
                  <span [class.nature-receivable]="e.nature === 'Conta a receber'" [class.nature-muted]="e.nature !== 'Conta a receber'">{{ e.nature }}</span>
                </td>
                <td><span class="mono">{{ e.dueDate }}</span></td>
                <td><span class="mono">{{ brl(e.value) }}</span></td>
                <td>
                  <span class="fin-pill" [class.danger]="e.status === 'overdue'" [class.info]="e.status === 'pending'" [class.success]="e.status === 'paid'">
                    {{ e.status === 'overdue' ? 'Vencido' : e.status === 'pending' ? 'A vencer' : 'Pago' }}
                  </span>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }

    @if (activeTab === 'profit') {
      <div class="fin-table-wrap">
        <table class="fin-table">
          <thead>
            <tr>
              <th>Contrato / Cliente</th>
              <th>Receita (Dez/26)</th>
              <th>Custo direto</th>
              <th>Margem líquida</th>
            </tr>
          </thead>
          <tbody>
            @for (p of profitability; track p.contract) {
              <tr>
                <td>{{ p.contract }}</td>
                <td><span class="mono">{{ brl(p.revenue) }}</span></td>
                <td><span class="mono">{{ brl(p.cost) }}</span></td>
                <td><span class="mono margin-positive">{{ brl(marginValue(p)) }} ({{ formatMargin(p.margin) }}%)</span></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }

    @if (measurementVisible && selectedMeasurement) {
      <div class="fin-overlay drawer-overlay" role="dialog" aria-modal="true" aria-labelledby="drawer-med-title" (click)="closeMeasurement()">
        <div class="med-drawer" (click)="$event.stopPropagation()">
          <div class="drawer-top">
            <div class="drawer-head">
              <div>
                <h2 id="drawer-med-title" class="drawer-title">{{ selectedMeasurement.id }} · {{ selectedMeasurement.company }}</h2>
                <p class="drawer-sub">Período: {{ selectedMeasurement.fullPeriod }} · Conferência de viagens e SLA</p>
              </div>
              <button type="button" class="icon-close-btn" aria-label="Fechar revisão de medição" (click)="closeMeasurement()">
                <span class="material-symbols-outlined" aria-hidden="true">close</span>
              </button>
            </div>

            <div class="memory-section">
              <h3>Memória de cálculo</h3>
              <div class="memory-row highlight">
                <span>{{ selectedMeasurement.tripCount }} viagens executadas × {{ brl(selectedMeasurement.unitValue) }}</span>
                <span>{{ brl(selectedMeasurement.value) }}</span>
              </div>
              <div class="memory-row">
                <span>Franquia extra de km (0 km excedente)</span>
                <span>R$ 0,00</span>
              </div>
              <div class="memory-row">
                <span>Glosas / penalidades de SLA</span>
                <span>R$ 0,00</span>
              </div>
              <div class="memory-row total">
                <span>Total líquido apurado</span>
                <span>{{ brl(selectedMeasurement.value) }}</span>
              </div>
            </div>
          </div>

          <div class="drawer-footer">
            <button type="button" class="btn-outline" (click)="requestAdjustment()">Solicitar ajuste</button>
            <button type="button" class="btn-primary" (click)="approveMeasurement()">Aprovar medição</button>
          </div>
        </div>
      </div>
    }

    @if (entryModalVisible) {
      <div class="fin-overlay modal-overlay" role="dialog" aria-modal="true" aria-labelledby="entry-modal-title" (click)="entryModalVisible = false">
        <div class="entry-modal" (click)="$event.stopPropagation()">
          <div class="entry-modal-head">
            <div>
              <h2 id="entry-modal-title">Novo lançamento financeiro</h2>
              <p>Registre uma receita, conta a pagar ou despesa.</p>
            </div>
            <button type="button" class="icon-close-btn" aria-label="Fechar" (click)="entryModalVisible = false">
              <span class="material-symbols-outlined" aria-hidden="true">close</span>
            </button>
          </div>

          <div class="entry-form">
            <div class="entry-field">
              <label for="entry-type">Tipo de lançamento *</label>
              <select id="entry-type" name="entryType" [(ngModel)]="newEntry.type">
                <option value="expense">Despesa operacional</option>
                <option value="payable">Conta a pagar</option>
                <option value="receivable">Conta a receber</option>
              </select>
            </div>
            <div class="entry-field">
              <label for="entry-description">Descrição *</label>
              <input id="entry-description" name="entryDescription" type="text" placeholder="Ex: Pedágio Rod. Anchieta (Dez/26)" [(ngModel)]="newEntry.description" />
            </div>
            <div class="entry-grid">
              <div class="entry-field">
                <label for="entry-value">Valor (R$) *</label>
                <input id="entry-value" name="entryValue" type="text" class="mono-input" placeholder="0,00" [(ngModel)]="newEntry.value" />
              </div>
              <div class="entry-field">
                <label for="entry-due">Vencimento *</label>
                <input id="entry-due" name="entryDue" type="text" class="mono-input" value="28/12/2026" [(ngModel)]="newEntry.dueDate" />
              </div>
            </div>
            <div class="entry-actions">
              <button type="button" class="btn-outline" (click)="entryModalVisible = false">Cancelar</button>
              <button type="button" class="btn-primary" (click)="saveEntry()">Salvar lançamento</button>
            </div>
          </div>
        </div>
      </div>
    }

    @if (toastMessage) {
      <div class="fin-toast" role="status">
        <span class="material-symbols-outlined" aria-hidden="true">check_circle</span>
        <span>{{ toastMessage }}</span>
      </div>
    }
  `,
  styles: [`
    :host { display: block; }

    .fin-kpi-grid { display: grid; grid-template-columns: 1fr; gap: 14px; margin-bottom: 20px; }
    @media (min-width: 640px) { .fin-kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (min-width: 1024px) { .fin-kpi-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
    .fin-kpi {
      background: var(--surface-card);
      border: 1px solid var(--surface-border);
      border-radius: var(--border-radius-md);
      padding: 18px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 12px;
      min-height: 112px;
    }
    .fin-kpi-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
    .fin-kpi-label { font-size: 12px; font-weight: 500; color: var(--text-color-secondary); }
    .fin-kpi-icon { font-size: 18px !important; flex-shrink: 0; }
    .fin-kpi-icon.ok { color: var(--tavri-on-success-container); }
    .fin-kpi-icon.warn { color: var(--tavri-color-warning); }
    .fin-kpi-icon.danger { color: var(--tavri-color-error); }
    .fin-kpi-icon.info { color: var(--tavri-color-info); }
    .fin-kpi-body { display: flex; flex-direction: column; gap: 2px; }
    .fin-kpi-value { font-size: 24px; line-height: 30px; font-weight: 700; color: var(--text-color); font-variant-numeric: tabular-nums; letter-spacing: -0.01em; }
    .fin-kpi-sub { font-size: 12px; color: var(--text-color-secondary); }
    .fin-kpi-sub.ok { color: var(--tavri-on-success-container); font-weight: 500; }
    .fin-kpi-sub.danger { color: var(--tavri-color-error); }

    .fin-card {
      background: var(--surface-card);
      border: 1px solid var(--surface-border);
      border-radius: var(--border-radius-md);
      padding: 18px;
    }
    .fin-card-title { margin: 0; font-size: 16px; line-height: 22px; font-weight: 700; color: var(--text-color); }
    .fin-card-sub { margin: 2px 0 0; font-size: 12px; color: var(--text-color-secondary); }

    .cash-layout { display: grid; grid-template-columns: 1fr; gap: 16px; }
    @media (min-width: 1024px) {
      .cash-layout { grid-template-columns: repeat(12, minmax(0, 1fr)); }
      .cash-chart-card { grid-column: span 8; }
      .summary-card { grid-column: span 4; }
    }
    .cash-chart-card { display: flex; flex-direction: column; gap: 18px; }
    .chart-head { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 12px; }
    .chart-legend { display: flex; align-items: center; gap: 16px; font-size: 11px; font-weight: 600; color: var(--text-color); }
    .chart-legend span { display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
    .chart-legend span:last-child { color: var(--text-color-secondary); }
    .legend-dot { width: 10px; height: 10px; border-radius: 2px; display: inline-block; }
    .legend-dot.entradas { background: var(--tavri-color-primary); }
    .legend-dot.saidas { background: var(--tavri-color-surface-container-high); border: 1px solid var(--surface-border); }

    .cash-bars-wrap {
      display: grid;
      grid-template-columns: repeat(6, minmax(0, 1fr));
      gap: 12px;
      align-items: end;
      height: 192px;
      padding-top: 12px;
      padding-bottom: 8px;
      border-bottom: 1px solid var(--surface-border);
    }
    .cash-col { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 4px; height: 100%; }
    .cash-bars { display: flex; align-items: flex-end; gap: 4px; height: 144px; }
    .bar { width: 16px; border-radius: 4px 4px 0 0; }
    .bar-in { background: var(--tavri-color-primary); }
    .bar-out { background: var(--tavri-color-surface-container-high); border: 1px solid var(--surface-border); }
    .cash-month { font-family: var(--tavri-font-mono); font-size: 11px; color: var(--text-color-secondary); }
    .cash-month.current { color: var(--text-color); }

    .summary-card { display: flex; flex-direction: column; justify-content: space-between; gap: 14px; background: var(--tavri-color-surface-container-low); }
    .summary-lines { display: flex; flex-direction: column; gap: 12px; }
    .summary-line { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-bottom: 12px; border-bottom: 1px solid var(--surface-border); }
    .summary-line span { font-size: 12px; color: var(--text-color-secondary); }
    .summary-line strong { font-family: var(--tavri-font-mono); font-size: 12px; font-weight: 500; color: var(--text-color); font-variant-numeric: tabular-nums; white-space: nowrap; }
    .summary-line.result { border-bottom: none; padding-bottom: 0; }
    .summary-line.result span { font-size: 12px; font-weight: 600; color: var(--text-color); }
    .summary-line.result strong { font-family: var(--font-family); font-size: 17px; font-weight: 700; color: var(--tavri-on-success-container); }
    .fin-note { margin: 0; font-size: 12px; line-height: 1.5; color: var(--text-color-secondary); }

    .fin-section { display: flex; flex-direction: column; gap: 12px; margin-top: 24px; }
    .fin-section-title { margin: 0; font-size: 16px; line-height: 22px; font-weight: 700; color: var(--text-color); }

    .fin-table-wrap {
      background: var(--surface-card);
      border: 1px solid var(--surface-border);
      border-radius: var(--border-radius-md);
      overflow-x: auto;
    }
    .fin-table { width: 100%; min-width: 760px; border-collapse: collapse; text-align: left; }
    .fin-table thead tr { background: var(--tavri-color-surface-container-low); border-bottom: 1px solid var(--surface-border); }
    .fin-table th {
      padding: 12px 16px;
      font-size: 12px;
      font-weight: 600;
      color: var(--text-color-secondary);
      white-space: nowrap;
    }
    .fin-table td {
      padding: 12px 16px;
      font-size: 12px;
      color: var(--text-color);
      vertical-align: middle;
      border-bottom: 1px solid var(--surface-border);
    }
    .fin-table tbody tr:last-child td { border-bottom: none; }
    .fin-table tbody tr:hover { background: var(--tavri-color-surface-container-low); }
    .fin-table th.right, .fin-table td.right { text-align: right; }
    .fin-table .mono { font-family: var(--tavri-font-mono); font-size: 11px; font-variant-numeric: tabular-nums; }
    .fin-table .mono.value-md { font-size: 12px; }
    .fin-table .muted { color: var(--text-color-secondary); }
    .fin-company { font-size: 12px; font-weight: 600; color: var(--text-color); white-space: nowrap; }
    .fin-entry-title { font-size: 12px; font-weight: 600; color: var(--text-color); }
    .nature-receivable { color: var(--tavri-color-success); font-size: 12px; }
    .nature-muted { color: var(--text-color-secondary); font-size: 12px; }
    .margin-positive { color: var(--tavri-on-success-container); }

    .fin-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 10px;
      font-weight: 600;
      line-height: 1.4;
      white-space: nowrap;
    }
    .fin-pill .material-symbols-outlined { font-size: 14px; }
    .fin-pill.warn { background: var(--tavri-warning-container); color: var(--tavri-on-warning-container); }
    .fin-pill.success { background: var(--tavri-success-container); color: var(--tavri-on-success-container); }
    .fin-pill.danger { background: var(--tavri-error-container); color: var(--tavri-on-error-container); }
    .fin-pill.info { background: var(--tavri-info-container); color: var(--tavri-on-info-container); }

    .fin-action-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      padding: 4px 12px;
      border: 1px solid var(--surface-border);
      border-radius: 8px;
      background: var(--surface-card);
      color: var(--text-color);
      font-family: var(--font-family);
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
    }
    .fin-action-btn:hover { background: var(--tavri-color-surface-container-low); }
    .fin-action-btn.primary {
      background: var(--tavri-color-primary);
      border-color: var(--tavri-color-primary);
      color: var(--tavri-color-on-primary);
    }
    .fin-action-btn.primary:hover { opacity: 0.92; background: var(--tavri-color-primary); }

    /* Drawer / modals */
    .fin-overlay { position: fixed; inset: 0; z-index: 1000; background: rgba(43, 58, 74, 0.4); display: flex; }
    .drawer-overlay { justify-content: flex-end; }
    .modal-overlay { align-items: center; justify-content: center; padding: 20px; }
    .med-drawer {
      width: 100%;
      max-width: 512px;
      min-height: 100vh;
      background: var(--surface-card);
      border-left: 1px solid var(--surface-border);
      padding: 24px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 24px;
      overflow-y: auto;
      box-shadow: -8px 0 24px rgba(0, 0, 0, 0.08);
      box-sizing: border-box;
    }
    .drawer-top { display: flex; flex-direction: column; gap: 20px; }
    .drawer-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; padding-bottom: 18px; border-bottom: 1px solid var(--surface-border); }
    .drawer-title { margin: 0 0 4px; font-size: 18px; line-height: 24px; font-weight: 700; color: var(--text-color); }
    .drawer-sub { margin: 0; font-size: 12px; line-height: 1.5; color: var(--text-color-secondary); }
    .icon-close-btn {
      width: 32px;
      height: 32px;
      border-radius: 8px;
      border: none;
      background: transparent;
      color: var(--text-color-secondary);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      flex-shrink: 0;
    }
    .icon-close-btn:hover { background: var(--tavri-color-surface-container); color: var(--text-color); }
    .icon-close-btn .material-symbols-outlined { font-size: 20px; }
    .memory-section { display: flex; flex-direction: column; gap: 8px; }
    .memory-section h3 { margin: 0 0 2px; font-size: 15px; line-height: 21px; font-weight: 700; color: var(--text-color); }
    .memory-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px;
      border: 1px solid var(--surface-border);
      border-radius: 6px;
      background: var(--surface-card);
      font-size: 12px;
    }
    .memory-row span:first-child { color: var(--text-color); }
    .memory-row span:last-child { font-family: var(--tavri-font-mono); font-size: 11px; color: var(--text-color-secondary); white-space: nowrap; }
    .memory-row.highlight { background: var(--tavri-color-surface-container-low); }
    .memory-row.highlight span:last-child { color: var(--text-color); }
    .memory-row.total { border-color: var(--tavri-color-primary); background: var(--tavri-color-surface-container); }
    .memory-row.total span:first-child { font-size: 13px; font-weight: 600; }
    .memory-row.total span:last-child { font-family: var(--font-family); font-size: 16px; font-weight: 700; color: var(--text-color); }
    .drawer-footer { display: flex; align-items: center; justify-content: flex-end; gap: 8px; padding-top: 16px; border-top: 1px solid var(--surface-border); }

    .btn-outline, .btn-primary {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 9px 16px;
      border-radius: 8px;
      border: 1px solid var(--surface-border);
      background: var(--surface-card);
      color: var(--text-color);
      font-family: var(--font-family);
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
    }
    .btn-outline:hover { background: var(--tavri-color-surface-container-low); }
    .btn-primary { background: var(--tavri-color-primary); border-color: var(--tavri-color-primary); color: var(--tavri-color-on-primary); }
    .btn-primary:hover { opacity: 0.92; }

    .entry-modal {
      width: 100%;
      max-width: 448px;
      background: var(--surface-card);
      border: 1px solid var(--surface-border);
      border-radius: 14px;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 18px;
      box-shadow: 0 18px 48px rgba(0, 0, 0, 0.16);
      box-sizing: border-box;
    }
    .entry-modal-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
    .entry-modal-head h2 { margin: 0 0 4px; font-size: 18px; line-height: 24px; font-weight: 700; color: var(--text-color); }
    .entry-modal-head p { margin: 0; font-size: 12px; color: var(--text-color-secondary); }
    .entry-form { display: flex; flex-direction: column; gap: 14px; }
    .entry-field { display: flex; flex-direction: column; gap: 5px; }
    .entry-field label { font-size: 12px; font-weight: 600; color: var(--text-color); }
    .entry-field input, .entry-field select {
      width: 100%;
      height: 38px;
      padding: 0 12px;
      border: 1px solid var(--surface-border);
      border-radius: 8px;
      background: var(--surface-card);
      color: var(--text-color);
      font-family: var(--font-family);
      font-size: 12px;
      outline: none;
      box-sizing: border-box;
    }
    .entry-field input.mono-input { font-family: var(--tavri-font-mono); }
    .entry-field input:focus, .entry-field select:focus { border-color: var(--primary-color); box-shadow: 0 0 0 3px rgba(43, 58, 74, 0.1); }
    .entry-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    .entry-actions { display: flex; align-items: center; justify-content: flex-end; gap: 8px; padding-top: 12px; border-top: 1px solid var(--surface-border); }

    .fin-toast {
      position: fixed;
      right: 24px;
      bottom: 24px;
      z-index: 1100;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 16px;
      border-radius: 8px;
      background: var(--tavri-color-primary);
      color: var(--tavri-color-on-primary);
      border: 1px solid var(--surface-border);
      font-size: 12px;
      font-weight: 600;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
    }
    .fin-toast .material-symbols-outlined { font-size: 18px; }
  `]
})
export class FinanceDashboardComponent implements OnInit, OnDestroy {
  private _tab: FinanceTab = 'cash';
  @Input() set tab(value: FinanceTab) {
    if (value) {
      this._tab = value;
      this.activeTab = value;
    }
  }
  get tab(): FinanceTab { return this._tab; }

  activeTab: FinanceTab = 'cash';
  toastMessage = '';
  measurementVisible = false;
  entryModalVisible = false;
  selectedMeasurement: Measurement | null = null;
  newEntry = { type: 'expense', description: '', value: '', dueDate: '28/12/2026' };
  private toastTimer?: ReturnType<typeof setTimeout>;

  cashBars: CashBar[] = [
    { month: 'Jul', entradas: 418, saidas: 285, entradasHeight: 112, saidasHeight: 80 },
    { month: 'Ago', entradas: 435, saidas: 292, entradasHeight: 128, saidasHeight: 80 },
    { month: 'Set', entradas: 442, saidas: 310, entradasHeight: 128, saidasHeight: 96 },
    { month: 'Out', entradas: 449, saidas: 304, entradasHeight: 128, saidasHeight: 96 },
    { month: 'Nov', entradas: 453, saidas: 309, entradasHeight: 128, saidasHeight: 96 },
    { month: 'Dez', entradas: 482, saidas: 318, entradasHeight: 144, saidasHeight: 96, current: true }
  ];

  measurements: Measurement[] = [
    {
      id: 'MED-2026-1201',
      shortPeriod: '01/12 a 15/12/2026',
      fullPeriod: '01/12/2026 a 15/12/2026',
      periodRange: 'MED-2026-1201 · 01/12–15/12',
      company: 'BioFarma Labs Ltda',
      contract: 'CTR-2026-014',
      contractLabel: 'BioFarma Labs Ltda (CTR-2026-014)',
      tripsLabel: '180 / 180 viagens (100%)',
      tripCount: 180,
      unitValue: 380,
      value: 68400,
      status: 'review'
    },
    {
      id: 'MED-2026-1202',
      shortPeriod: '01/12 a 15/12/2026',
      fullPeriod: '01/12/2026 a 15/12/2026',
      periodRange: 'MED-2026-1202 · 01/12–15/12',
      company: 'Metalúrgica Sul S.A.',
      contract: 'CTR-2025-008',
      contractLabel: 'Metalúrgica Sul S.A. (CTR-2025-008)',
      tripsLabel: '138 / 140 viagens (98,6%)',
      tripCount: 138,
      unitValue: 320.29,
      value: 44200,
      status: 'review'
    },
    {
      id: 'MED-2026-1104',
      shortPeriod: '16/11 a 30/11/2026',
      fullPeriod: '16/11/2026 a 30/11/2026',
      periodRange: 'MED-2026-1104 · 16/11–30/11',
      company: 'Grupo Logística Paulista',
      contract: 'CTR-2026-019',
      contractLabel: 'Grupo Logística Paulista (CTR-2026-019)',
      tripsLabel: '144 / 144 viagens (100%)',
      tripCount: 144,
      unitValue: 381.25,
      value: 54900,
      status: 'approved'
    }
  ];

  pendingMeasurements: Measurement[] = [this.measurements[0], this.measurements[1]];
  measurementRows: Measurement[] = [this.measurements[0], this.measurements[2]];

  entries: FinanceEntry[] = [
    { title: 'Fatura Medição Nov/26 · TechPark Corporativo', nature: 'Conta a receber', dueDate: '10/12/2026', value: 19850, status: 'overdue' },
    { title: 'Abastecimento Diesel S10 · Rede Paulista', nature: 'Despesa · Combustível', dueDate: '20/12/2026', value: 42180, status: 'pending' },
    { title: 'OS-2026-118 · Oficina Central Anhanguera', nature: 'Conta a pagar · Manutenção', dueDate: '24/12/2026', value: 4850, status: 'pending' }
  ];

  profitability: ProfitRow[] = [
    { contract: 'BioFarma Labs Ltda · CTR-2026-014 (Linha L-104)', revenue: 136800, cost: 86184, margin: 37.0 },
    { contract: 'Metalúrgica Sul S.A. · CTR-2025-008 (Linha L-208)', revenue: 88400, cost: 60112, margin: 32.0 }
  ];

  ngOnInit(): void {
    // Input setter keeps the active tab in sync when navigating between financeiro routes.
  }

  ngOnDestroy(): void {
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }
  }

  brl(value: number): string {
    return 'R$ ' + value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  marginValue(p: ProfitRow): number {
    return p.revenue - p.cost;
  }

  formatMargin(margin: number): string {
    return margin.toFixed(1).replace('.', ',');
  }

  openMeasurement(m: Measurement): void {
    this.selectedMeasurement = m;
    this.measurementVisible = true;
  }

  closeMeasurement(): void {
    this.measurementVisible = false;
    this.selectedMeasurement = null;
  }

  approveMeasurement(): void {
    this.closeMeasurement();
    this.showToast('Medição aprovada e liberada para faturamento.');
  }

  requestAdjustment(): void {
    this.closeMeasurement();
    this.showToast('Solicitação de ajuste enviada ao gestor do contrato.');
  }

  openEntryModal(): void {
    this.newEntry = { type: 'expense', description: '', value: '', dueDate: '28/12/2026' };
    this.entryModalVisible = true;
  }

  saveEntry(): void {
    const description = this.newEntry.description.trim();
    if (!description || !this.newEntry.value.trim()) {
      return;
    }
    const rawValue = this.newEntry.value.replace(/\./g, '').replace(',', '.').trim();
    const numericValue = Number(rawValue);
    if (!numericValue || Number.isNaN(numericValue)) {
      return;
    }
    const natureMap: Record<string, string> = {
      expense: 'Despesa operacional',
      payable: 'Conta a pagar',
      receivable: 'Conta a receber'
    };
    this.entries = [{
      title: description,
      nature: natureMap[this.newEntry.type] ?? 'Despesa operacional',
      dueDate: this.newEntry.dueDate,
      value: numericValue,
      status: 'pending'
    }, ...this.entries];
    this.entryModalVisible = false;
    this.showToast('Lançamento financeiro registrado.');
  }

  exportDemo(): void {
    this.showToast('Demonstrativo financeiro preparado para exportação.');
  }

  private showToast(message: string): void {
    this.toastMessage = message;
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }
    this.toastTimer = setTimeout(() => {
      this.toastMessage = '';
    }, 3200);
  }
}
