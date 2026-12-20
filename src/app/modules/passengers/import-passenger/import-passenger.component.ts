import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { PassengersService } from '../passengers.service';

interface ImportRow {
  line: number;
  name: string;
  cpf: string;
  matricula: string;
  company: string;
  lineRoute: string;
  stop: string;
  result: 'valid' | 'error';
  error?: string;
}

@Component({
  selector: 'app-passenger-import',
  standalone: true,
  imports: [CommonModule, CardModule, ButtonModule, TableModule, TagModule, RouterLink],
  template: `
    <section class="page-header">
      <div>
        <h1 class="page-title">Importação em lote de passageiros</h1>
        <p class="page-subtitle">Envie uma planilha CSV com pré-validação, relatório de erros e proteção LGPD.</p>
      </div>
      <div class="header-actions">
        <a routerLink="/passageiros" pButton pRipple label="Voltar" icon="pi pi-arrow-left" class="p-button-secondary"></a>
      </div>
    </section>

    <div class="success-banner" *ngIf="successMessage">
      <span class="material-symbols-outlined">check_circle</span>
      <span>{{ successMessage }}</span>
      <a routerLink="/passageiros" class="banner-link">Ver passageiros</a>
    </div>

    @if (step === 1) {
      <article class="card-container">
        <h2 class="card-title">1. Mapeamento do arquivo</h2>
        <p class="muted small">Colunas esperadas: <span class="mono">nome; cpf; matricula; empresa; contrato; linha; parada</span>. Tamanho máximo 5 MB.</p>

        <div class="upload-area">
          <span class="material-symbols-outlined upload-icon">upload_file</span>
          <p class="upload-text">{{ fileName || 'Arraste o arquivo CSV aqui ou clique para selecionar' }}</p>
          <div class="upload-actions">
            <label class="file-label">
              Selecionar arquivo
              <input type="file" accept=".csv" (change)="onFileSelected($event)" />
            </label>
            <button pButton pRipple label="Usar modelo de exemplo" icon="pi pi-file" class="p-button-secondary" (click)="useSample()"></button>
          </div>
        </div>

        <div class="steps-actions">
          <button pButton pRipple label="Validar arquivo" icon="pi pi-check" class="p-button-primary" [disabled]="!fileName" (click)="goToValidation()"></button>
        </div>
      </article>
    }

    @if (step === 2 || step === 3) {
      <div class="steps-bar">
        <button type="button" class="step-item done" (click)="step = 1"><span class="step-number">1</span> Mapeamento</button>
        <span class="step-line"></span>
        <button type="button" class="step-item" [class.active]="step === 2" [class.done]="step === 3" (click)="step = 2"><span class="step-number">2</span> Validação (145)</button>
        <span class="step-line"></span>
        <button type="button" class="step-item" [class.active]="step === 3" (click)="step = 3"><span class="step-number">3</span> Erros (3)</button>
      </div>
    }

    @if (step === 2) {
      <section class="summary-grid">
        <article class="summary-card"><span class="summary-label">Linhas no arquivo</span><strong class="mono">145</strong></article>
        <article class="summary-card success"><span class="summary-label">Linhas válidas</span><strong class="mono">142</strong></article>
        <article class="summary-card error"><span class="summary-label">Linhas com erro</span><strong class="mono">3</strong></article>
      </section>

      <article class="card-container">
        <div class="card-head">
          <h2 class="card-title">Pré-visualização dos registros válidos</h2>
          <button pButton pRipple label="Ver erros (3)" icon="pi pi-exclamation-triangle" class="p-button-secondary p-button-sm" (click)="step = 3"></button>
        </div>
        <p-table [value]="validPreview" responsiveLayout="scroll">
          <ng-template pTemplate="header">
            <tr><th>Linha</th><th>Nome</th><th>CPF</th><th>Matrícula</th><th>Empresa</th><th>Linha / Parada</th><th>Resultado</th></tr>
          </ng-template>
          <ng-template pTemplate="body" let-row>
            <tr>
              <td class="mono">{{ row.line }}</td>
              <td>{{ row.name }}</td>
              <td class="mono">{{ row.cpfMasked }}</td>
              <td class="mono">{{ row.matricula }}</td>
              <td>{{ row.company }}</td>
              <td>{{ row.lineRoute }} · {{ row.stop }}</td>
              <td><p-tag value="Válido" severity="success"></p-tag></td>
            </tr>
          </ng-template>
        </p-table>
      </article>

      <div class="steps-actions">
        <button pButton pRipple label="Cancelar" class="p-button-secondary" (click)="step = 1"></button>
        <button pButton pRipple label="Importar 142 válidos" icon="pi pi-check" class="p-button-primary" (click)="importValid()" [disabled]="imported"></button>
      </div>
    }

    @if (step === 3) {
      <article class="card-container">
        <div class="card-head">
          <h2 class="card-title">Linhas rejeitadas na validação</h2>
          <button pButton pRipple label="Voltar para validação" icon="pi pi-arrow-left" class="p-button-secondary p-button-sm" (click)="step = 2"></button>
        </div>
        <p-table [value]="errorRows" responsiveLayout="scroll">
          <ng-template pTemplate="header">
            <tr><th>Linha</th><th>Nome</th><th>CPF</th><th>Matrícula</th><th>Motivo do erro</th></tr>
          </ng-template>
          <ng-template pTemplate="body" let-row>
            <tr>
              <td class="mono">{{ row.line }}</td>
              <td>{{ row.name || '—' }}</td>
              <td class="mono">{{ row.cpf || '—' }}</td>
              <td class="mono">{{ row.matricula || '—' }}</td>
              <td><p-tag [value]="row.error" severity="danger"></p-tag></td>
            </tr>
          </ng-template>
        </p-table>
        <p class="muted small note">Corrija as linhas acima na planilha original e envie novamente para importar o lote completo.</p>
      </article>
    }
  `,
  styles: [`
    .page-subtitle { margin: 4px 0 0; font-size: 12px; color: var(--text-color-secondary); }
    .success-banner { display: flex; align-items: center; gap: 8px; padding: 10px 14px; margin-bottom: 14px; background: var(--tavri-success-container); border: 1px solid #BBF7D0; color: var(--tavri-on-success-container); border-radius: var(--border-radius); font-size: 12px; font-weight: 500; }
    .success-banner .material-symbols-outlined { font-size: 18px; }
    .banner-link { margin-left: auto; color: var(--tavri-on-success-container); font-weight: 700; text-decoration: underline; }
    .card-container { background: var(--surface-card); border: 1px solid var(--surface-border); border-radius: var(--border-radius-lg); padding: 18px; margin-bottom: 14px; }
    .card-title { font-size: 14px; font-weight: 600; color: var(--text-color); margin: 0 0 8px; }
    .card-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 10px; }
    .card-head .card-title { margin: 0; }
    .muted { color: var(--text-color-secondary); }
    .small { font-size: 11px; }
    .mono { font-family: var(--tavri-font-mono); font-variant-numeric: tabular-nums; }
    .upload-area { margin-top: 14px; border: 2px dashed var(--surface-border); border-radius: var(--border-radius-lg); padding: 32px 20px; text-align: center; background: var(--surface-container-low); }
    .upload-icon { font-size: 42px; color: var(--text-color-secondary); opacity: 0.7; }
    .upload-text { margin: 10px 0 16px; font-size: 13px; font-weight: 500; color: var(--text-color); }
    .upload-actions { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; align-items: center; }
    .file-label { display: inline-flex; align-items: center; height: 38px; padding: 0 14px; border: 1px solid var(--surface-border); border-radius: var(--border-radius-md); background: var(--surface-card); font-size: 12px; font-weight: 600; color: var(--text-color); cursor: pointer; }
    .file-label input { display: none; }
    .steps-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 14px; }
    .steps-bar { display: flex; align-items: center; gap: 8px; margin-bottom: 14px; flex-wrap: wrap; }
    .step-item { display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--surface-border); background: var(--surface-card); color: var(--text-color-secondary); padding: 7px 12px; border-radius: var(--border-radius-full); font-size: 12px; font-weight: 600; cursor: pointer; }
    .step-item .step-number { font-family: var(--tavri-font-mono); font-size: 10px; }
    .step-item.active { border-color: var(--tavri-color-primary); color: var(--tavri-color-primary); }
    .step-item.done { color: var(--tavri-on-success-container); border-color: #BBF7D0; background: var(--tavri-success-container); }
    .step-line { flex: 1; height: 1px; background: var(--surface-border); max-width: 60px; }
    .summary-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 14px; }
    .summary-card { background: var(--surface-card); border: 1px solid var(--surface-border); border-radius: var(--border-radius-lg); padding: 12px 14px; display: flex; flex-direction: column; gap: 4px; }
    .summary-label { font-size: 11px; color: var(--text-color-secondary); }
    .summary-card strong { font-size: 20px; color: var(--text-color); }
    .summary-card.success strong { color: var(--tavri-on-success-container); }
    .summary-card.error strong { color: var(--tavri-on-error-container); }
    :host ::ng-deep .p-datatable-thead > tr > th { background: var(--surface-card); color: var(--text-color-secondary); font-size: 11px; font-weight: 600; padding: 10px 12px; border-bottom: 1px solid var(--surface-border); }
    :host ::ng-deep .p-datatable-tbody > tr > td { padding: 10px 12px; font-size: 12px; border-bottom: 1px solid var(--surface-border); }
    .note { margin: 12px 0 0; }
  `]
})
export class PassengerImportComponent {
  private store = inject(PassengersService);

  step = 1;
  fileName = '';
  imported = false;
  successMessage = '';

  validPreview = [
    { line: 1, name: 'Lucas Pereira da Silva', cpfMasked: '•••.482.910-••', matricula: 'MAT-10540', company: 'BioFarma Labs Ltda', lineRoute: 'L-104', stop: 'Metrô Barra Funda (Plat. B)' },
    { line: 2, name: 'Patrícia Alves Ribeiro', cpfMasked: '•••.731.204-••', matricula: 'MAT-10541', company: 'BioFarma Labs Ltda', lineRoute: 'L-104', stop: 'Estação Lapa (Acesso Sul)' },
    { line: 3, name: 'Thiago Nogueira Lima', cpfMasked: '•••.118.650-••', matricula: 'MAT-10542', company: 'Metalúrgica Sul S.A.', lineRoute: 'L-208', stop: 'Terminal Sacomã (Baia 04)' }
  ];

  errorRows: ImportRow[] = [
    { line: 47, name: 'Marcos Antunes', cpf: '123.456', matricula: 'MAT-40190', company: 'BioFarma Labs Ltda', lineRoute: '', stop: '', result: 'error', error: 'CPF inválido' },
    { line: 88, name: 'Renata Dias', cpf: '987.654.321-00', matricula: '', company: 'Metalúrgica Sul S.A.', lineRoute: '', stop: '', result: 'error', error: 'Matrícula obrigatória' },
    { line: 121, name: 'Juliana Souza Mendes', cpf: '321.118.650-99', matricula: 'MAT-33041', company: 'TechPark Corporativo', lineRoute: '', stop: '', result: 'error', error: 'Passageiro duplicado' }
  ];

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      this.fileName = file.name;
      this.step = 1;
    }
  }

  useSample() {
    this.fileName = 'passageiros_biofarma_dez2026.csv';
  }

  goToValidation() {
    if (!this.fileName) return;
    this.step = 2;
  }

  importValid() {
    const added = this.store.importMany([
      { name: 'Lucas Pereira da Silva', cpf: '12348291045', phone: '(11) 98888-1010', matricula: 'MAT-10540', company: 'BioFarma Labs Ltda', contract: 'CTR-2026-014', unit: 'Planta Jaguaré', line: 'L-104', shift: 'Turno 06:00', stop: 'Metrô Barra Funda (Plat. B)', status: 'active' },
      { name: 'Patrícia Alves Ribeiro', cpf: '98773120412', phone: '(11) 97777-2020', matricula: 'MAT-10541', company: 'BioFarma Labs Ltda', contract: 'CTR-2026-014', unit: 'Planta Jaguaré', line: 'L-104', shift: 'Turno 06:00', stop: 'Estação Lapa (Acesso Sul)', status: 'active' },
      { name: 'Thiago Nogueira Lima', cpf: '45690431233', phone: '(11) 96666-3030', matricula: 'MAT-10542', company: 'Metalúrgica Sul S.A.', contract: 'CTR-2025-008', unit: 'Unidade SBC', line: 'L-208', shift: 'Turno 13:30', stop: 'Terminal Sacomã (Baia 04)', status: 'active' }
    ]);
    this.imported = true;
    this.successMessage = `Importação concluída: ${added} passageiros de exemplo importados (o arquivo completo tinha 142 válidos de 145 linhas).`;
  }
}
