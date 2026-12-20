import { Component, Input, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { downloadCsv } from '../../core/utils/csv';

interface SlaRow {
  client: string;
  trips: string;
  punctuality: string;
  revenue: number;
}

interface ProfitRow {
  client: string;
  revenue: number;
  cost: number;
  margin: string;
}

interface DocumentRow {
  name: string;
  category: string;
  entity: string;
  expiry: string;
  status: 'valid' | 'soon' | 'expired';
}

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, TableModule, TagModule, DialogModule, InputTextModule, CurrencyPipe],
  template: `
    <section class="page-header">
      <div>
        <h1 class="page-title">Relatórios e documentos</h1>
        <p class="page-subtitle">Catálogo de relatórios gerenciais e biblioteca documental com alertas de vencimento.</p>
      </div>
      <div class="header-actions">
        <button pButton pRipple label="Exportar CSV" icon="pi pi-download" class="p-button-secondary" (click)="exportCurrent()"></button>
        <button pButton pRipple label="Enviar documento" icon="pi pi-upload" class="p-button-primary" (click)="openUploadModal()"></button>
      </div>
    </section>

    <div class="success-banner" *ngIf="successMessage">
      <span class="material-symbols-outlined">check_circle</span>
      <span>{{ successMessage }}</span>
    </div>

    <section class="kpi-grid">
      <article class="kpi-card">
        <div class="kpi-icon"><span class="material-symbols-outlined">analytics</span></div>
        <div class="kpi-body"><span class="kpi-label">Relatórios gerenciais</span><span class="kpi-value">12 modelos</span><span class="kpi-sub">Operação, Frota e Financeiro</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon green"><span class="material-symbols-outlined">verified</span></div>
        <div class="kpi-body"><span class="kpi-label">Documentos válidos</span><span class="kpi-value">148 arquivos</span><span class="kpi-sub">94,9% em conformidade</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon amber"><span class="material-symbols-outlined">schedule</span></div>
        <div class="kpi-body"><span class="kpi-label">Vencendo em 30 dias</span><span class="kpi-value">6 documentos</span><span class="kpi-sub">CRLV, ANTT e Apólices</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon red"><span class="material-symbols-outlined">warning</span></div>
        <div class="kpi-body"><span class="kpi-label">Vencidos / Pendentes</span><span class="kpi-value">2 alertas</span><span class="kpi-sub">Ação imediata requerida</span></div>
      </article>
    </section>

    <div class="tabs-bar" role="tablist">
      <button type="button" class="tab-btn" [class.active]="activeTab === 'reports'" (click)="activeTab = 'reports'">Catálogo de relatórios</button>
      <button type="button" class="tab-btn" [class.active]="activeTab === 'documents'" (click)="activeTab = 'documents'">Biblioteca documental</button>
    </div>

    @if (activeTab === 'reports') {
      <div class="panel-stack">
        <article class="card-container">
          <div class="report-head">
            <div>
              <h2 class="card-title">Cumprimento de viagens e pontualidade (SLA)</h2>
              <p class="card-subtitle">Período: 01/12/2026 a 19/12/2026 · Unidade: % e minutos de atraso · Média global: 98,4%</p>
            </div>
            <button pButton pRipple label="Exportar CSV" icon="pi pi-download" class="p-button-text p-button-sm" (click)="exportSla()"></button>
          </div>
          <p-table [value]="slaRows" responsiveLayout="scroll">
            <ng-template pTemplate="header">
              <tr><th>Contrato / Empresa</th><th>Viagens (01/12–19/12)</th><th>Pontualidade</th><th>Receita apurada</th></tr>
            </ng-template>
            <ng-template pTemplate="body" let-row>
              <tr>
                <td><strong>{{ row.client }}</strong></td>
                <td class="mono">{{ row.trips }}</td>
                <td><p-tag [value]="row.punctuality" [severity]="row.punctuality >= '98' ? 'success' : 'warn'"></p-tag></td>
                <td class="mono">{{ row.revenue | currency: 'BRL' }}</td>
              </tr>
            </ng-template>
          </p-table>
        </article>

        <article class="card-container">
          <div class="report-head">
            <div>
              <h2 class="card-title">Rentabilidade por contrato e linha</h2>
              <p class="card-subtitle">Período: Dezembro/2026 · Unidade: R$ (Receita vs. Custo Frota) · Margem média: 34,0%</p>
            </div>
            <button pButton pRipple label="Exportar CSV" icon="pi pi-download" class="p-button-text p-button-sm" (click)="exportProfit()"></button>
          </div>
          <p-table [value]="profitRows" responsiveLayout="scroll">
            <ng-template pTemplate="header">
              <tr><th>Contrato / Empresa</th><th>Receita (Dez/26)</th><th>Custo direto</th><th>Margem</th></tr>
            </ng-template>
            <ng-template pTemplate="body" let-row>
              <tr>
                <td><strong>{{ row.client }}</strong></td>
                <td class="mono">{{ row.revenue | currency: 'BRL' }}</td>
                <td class="mono">{{ row.cost | currency: 'BRL' }}</td>
                <td><p-tag [value]="row.margin" severity="success"></p-tag></td>
              </tr>
            </ng-template>
          </p-table>
        </article>
      </div>
    }

    @if (activeTab === 'documents') {
      <article class="card-container">
        <h2 class="card-title">Biblioteca documental</h2>
        <p-table [value]="documents" responsiveLayout="scroll">
          <ng-template pTemplate="header">
            <tr><th>Documento</th><th>Categoria / Entidade</th><th>Validade</th><th>Status</th></tr>
          </ng-template>
          <ng-template pTemplate="body" let-doc>
            <tr>
              <td><strong>{{ doc.name }}</strong></td>
              <td>{{ doc.category }}<div class="muted small">{{ doc.entity }}</div></td>
              <td class="mono">{{ doc.expiry }}</td>
              <td><p-tag [value]="documentStatusLabel(doc.status)" [severity]="doc.status === 'valid' ? 'success' : doc.status === 'soon' ? 'warn' : 'danger'"></p-tag></td>
            </tr>
          </ng-template>
        </p-table>
      </article>
    }

    <p-dialog [(visible)]="uploadVisible" header="Enviar documento" [modal]="true" [style]="{ width: '480px' }" [draggable]="false" [resizable]="false">
      <div class="form-dialog">
        <div class="form-field">
          <label>Título do documento <span class="required">*</span></label>
          <input name="docTitle" type="text" pInputText [(ngModel)]="newDoc.name" placeholder="Ex: Apólice Seguro Passageiros 2027" />
        </div>
        <div class="form-field">
          <label>Categoria <span class="required">*</span></label>
          <select name="docCategory" [(ngModel)]="newDoc.category">
            <option value="Frota">Frota</option>
            <option value="Contratos">Contratos</option>
            <option value="Motoristas">Motoristas</option>
            <option value="Seguros">Seguros</option>
          </select>
        </div>
        <div class="form-field">
          <label>Validade <span class="required">*</span></label>
          <input name="docExpiry" type="text" pInputText [(ngModel)]="newDoc.expiry" placeholder="DD/MM/AAAA" />
        </div>
        <div class="dialog-actions">
          <button pButton pRipple label="Cancelar" class="p-button-secondary" (click)="uploadVisible = false"></button>
          <button pButton pRipple label="Salvar na biblioteca" class="p-button-primary" [disabled]="!newDoc.name.trim() || !newDoc.expiry.trim()" (click)="saveDocument()"></button>
        </div>
      </div>
    </p-dialog>
  `,
  styles: [`
    :host { display: block; }
    .panel-stack { display: flex; flex-direction: column; gap: 14px; }
    .report-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 8px; }
    .report-head .card-subtitle { margin-bottom: 0; }
    .form-dialog { display: flex; flex-direction: column; }
    .form-dialog input, .form-dialog select { width: 100%; box-sizing: border-box; height: 38px; border: 1px solid var(--surface-border); border-radius: var(--border-radius-md); font-family: var(--font-family); font-size: 12px; padding: 0 10px; outline: none; }
    .form-dialog input:focus, .form-dialog select:focus { border-color: var(--tavri-color-primary); box-shadow: 0 0 0 3px rgba(43,58,74,0.1); }
  `]
})
export class ReportsComponent implements OnInit {
  @Input() initialTab: 'reports' | 'documents' = 'reports';

  activeTab: 'reports' | 'documents' = 'reports';
  successMessage = '';
  uploadVisible = false;
  newDoc = { name: '', category: 'Frota', expiry: '' };

  slaRows: SlaRow[] = [
    { client: 'BioFarma Labs Ltda (CTR-2026-014)', trips: '228 / 228', punctuality: '99,2%', revenue: 68400 },
    { client: 'Metalúrgica Sul S.A. (CTR-2025-008)', trips: '178 / 180', punctuality: '96,8%', revenue: 44200 },
    { client: 'Grupo Logística Paulista (CTR-2026-019)', trips: '144 / 144', punctuality: '98,9%', revenue: 52100 }
  ];

  profitRows: ProfitRow[] = [
    { client: 'BioFarma Labs Ltda (CTR-2026-014)', revenue: 68400, cost: 45100, margin: '34,1%' },
    { client: 'Metalúrgica Sul S.A. (CTR-2025-008)', revenue: 44200, cost: 30200, margin: '31,7%' },
    { client: 'Grupo Logística Paulista (CTR-2026-019)', revenue: 52100, cost: 33800, margin: '35,1%' }
  ];

  documents: DocumentRow[] = [
    { name: 'Certificado ANTT Fretamento', category: 'Frota', entity: 'Veículo VGN-4821', expiry: '12/01/2027', status: 'soon' },
    { name: 'Contrato Social e Aditivo #02', category: 'Contratos', entity: 'BioFarma Labs Ltda', expiry: '31/12/2027', status: 'valid' },
    { name: 'Laudo Inspeção Veicular (LIT)', category: 'Frota', entity: 'Veículo VGN-1102', expiry: '10/12/2026', status: 'expired' }
  ];

  ngOnInit() {
    if (this.initialTab) this.activeTab = this.initialTab;
  }

  documentStatusLabel(status: DocumentRow['status']): string {
    return status === 'valid' ? 'Válido' : status === 'soon' ? 'Vence em 24 dias' : 'Vencido';
  }

  openUploadModal() {
    this.newDoc = { name: '', category: 'Frota', expiry: '' };
    this.uploadVisible = true;
  }

  saveDocument() {
    if (!this.newDoc.name.trim() || !this.newDoc.expiry.trim()) return;
    this.documents = [{
      name: this.newDoc.name.trim(),
      category: this.newDoc.category,
      entity: this.newDoc.category === 'Contratos' ? 'BioFarma Labs Ltda' : this.newDoc.category === 'Motoristas' ? 'João Carlos Silva' : 'Frota · Veículo',
      expiry: this.newDoc.expiry.trim(),
      status: 'valid'
    }, ...this.documents];
    this.uploadVisible = false;
    this.activeTab = 'documents';
    this.successMessage = `Documento "${this.newDoc.name.trim()}" salvo na biblioteca.`;
  }

  exportCurrent() {
    if (this.activeTab === 'documents') {
      downloadCsv('biblioteca_documental.csv', ['Documento', 'Categoria', 'Entidade', 'Validade', 'Status'], this.documents.map(d => [d.name, d.category, d.entity, d.expiry, this.documentStatusLabel(d.status)]));
    } else {
      this.exportSla();
    }
  }

  exportSla() {
    downloadCsv('relatorio_sla.csv', ['Contrato / Empresa', 'Viagens', 'Pontualidade', 'Receita apurada'], this.slaRows.map(r => [r.client, r.trips, r.punctuality, r.revenue]));
  }

  exportProfit() {
    downloadCsv('relatorio_rentabilidade.csv', ['Contrato / Empresa', 'Receita', 'Custo direto', 'Margem'], this.profitRows.map(r => [r.client, r.revenue, r.cost, r.margin]));
  }
}
