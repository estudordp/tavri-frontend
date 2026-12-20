import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { TabViewModule } from 'primeng/tabview';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { Contract, ContractAmendment, ContractsService } from '../contracts.service';

@Component({
  selector: 'app-contract-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, CardModule, ButtonModule, TagModule, TabViewModule, DialogModule, InputTextModule, RouterLink, CurrencyPipe],
  template: `
    <section class="page-header">
      <div>
        <h1 class="page-title">{{ contract ? contract.company : 'Contrato não encontrado' }}</h1>
        <p class="page-subtitle" *ngIf="contract">{{ contract.code }} · {{ contract.unit }} · {{ contract.modality }}</p>
      </div>
      <div class="header-actions">
        <a [routerLink]="['/contratos']" pButton pRipple label="Voltar" icon="pi pi-arrow-left" class="p-button-secondary"></a>
        <a *ngIf="contract" [routerLink]="['/contratos', contract.id, 'editar']" pButton pRipple label="Editar" icon="pi pi-pencil" class="p-button-secondary"></a>
        <button *ngIf="contract" pButton pRipple label="Registrar aditivo" icon="pi pi-plus" class="p-button-primary" (click)="openAmendmentModal()"></button>
      </div>
    </section>

    <ng-container *ngIf="contract; else notFound">
      <section class="summary-grid">
        <article class="summary-card">
          <span class="summary-label">Status</span>
          <p-tag [value]="getStatusLabel(contract)" [severity]="getStatusSeverity(contract.status)"></p-tag>
        </article>
        <article class="summary-card">
          <span class="summary-label">Vigência</span>
          <strong class="mono">{{ contract.start }} → {{ contract.end }}</strong>
        </article>
        <article class="summary-card">
          <span class="summary-label">Valor mensal</span>
          <strong class="mono">{{ contract.monthlyValue | currency: 'BRL' }}</strong>
        </article>
        <article class="summary-card">
          <span class="summary-label">SLA pontualidade</span>
          <strong class="mono">{{ contract.sla }}%</strong>
        </article>
        <article class="summary-card">
          <span class="summary-label">Linhas / Passageiros</span>
          <strong class="mono">{{ contract.lines }} linhas · {{ contract.passengers }} passageiros</strong>
        </article>
      </section>

      <article class="card-container">
        <p-tabView [(activeIndex)]="activeTab">
          <p-tabPanel header="Regras comerciais e medição">
            <div class="tab-grid">
              <section>
                <h3 class="section-title">Serviços contratados</h3>
                <ul class="detail-list">
                  <li *ngFor="let service of contract.services">
                    <span class="material-symbols-outlined">check_circle</span>
                    {{ service }}
                  </li>
                </ul>
              </section>
              <section>
                <h3 class="section-title">Regras de cobrança e medição</h3>
                <ul class="detail-list">
                  <li *ngFor="let rule of contract.pricingRules">
                    <span class="material-symbols-outlined">receipt_long</span>
                    {{ rule }}
                  </li>
                </ul>
                <div class="info-box">
                  <strong>Memória de cálculo</strong>
                  <span>Medição mensal gerada a partir das viagens executadas e confirmadas no período, com conferência de SLA e glosas contratuais.</span>
                </div>
              </section>
            </div>
          </p-tabPanel>

          <p-tabPanel [header]="'Aditivos e anexos (' + contract.amendments.length + ')'">
            <div class="tab-grid">
              <section>
                <h3 class="section-title">Aditivos contratuais</h3>
                <div class="amendment-list" *ngIf="contract.amendments.length > 0; else noAmendments">
                  <div class="amendment-item" *ngFor="let amendment of contract.amendments">
                    <div>
                      <span class="mono amendment-code">{{ amendment.code }}</span>
                      <span class="muted small"> · {{ amendment.date }}</span>
                      <p>{{ amendment.description }}</p>
                    </div>
                    <strong class="mono" *ngIf="amendment.value">{{ amendment.value | currency: 'BRL' }}</strong>
                  </div>
                </div>
                <ng-template #noAmendments>
                  <p class="muted small">Nenhum aditivo registrado para este contrato.</p>
                </ng-template>
              </section>
              <section>
                <h3 class="section-title">Anexos</h3>
                <div class="attachment-item">
                  <span class="material-symbols-outlined">picture_as_pdf</span>
                  <div>
                    <strong>Contrato assinado {{ contract.code }}.pdf</strong>
                    <span class="muted small">Documento principal · armazenamento privado</span>
                  </div>
                </div>
                <div class="attachment-item">
                  <span class="material-symbols-outlined">description</span>
                  <div>
                    <strong>Proposta comercial aprovada.pdf</strong>
                    <span class="muted small">Anexo comercial · v1</span>
                  </div>
                </div>
              </section>
            </div>
          </p-tabPanel>
        </p-tabView>
      </article>
    </ng-container>

    <ng-template #notFound>
      <article class="card-container not-found">
        <span class="material-symbols-outlined">search_off</span>
        <strong>Contrato não encontrado</strong>
        <p>O contrato solicitado não existe ou foi removido.</p>
        <a routerLink="/contratos" pButton pRipple label="Voltar para contratos" class="p-button-primary"></a>
      </article>
    </ng-template>

    <p-dialog [(visible)]="amendmentVisible" header="Registrar aditivo" [modal]="true" [style]="{ width: '480px' }" [draggable]="false" [resizable]="false">
      <div class="amendment-form">
        <div class="form-field">
          <label>Código do aditivo *</label>
          <input type="text" pInputText [(ngModel)]="amendment.code" placeholder="Ex: ADT-2026-005" />
        </div>
        <div class="form-field">
          <label>Data *</label>
          <input type="text" pInputText [(ngModel)]="amendment.date" placeholder="DD/MM/AAAA" />
        </div>
        <div class="form-field">
          <label>Descrição *</label>
          <input type="text" pInputText [(ngModel)]="amendment.description" placeholder="Descreva a alteração contratual" />
        </div>
        <div class="form-field">
          <label>Valor do aditivo (R$)</label>
          <input type="number" pInputText [(ngModel)]="amendment.value" placeholder="0,00" />
        </div>
        <div class="dialog-actions">
          <button pButton pRipple label="Cancelar" class="p-button-secondary" (click)="amendmentVisible = false"></button>
          <button pButton pRipple label="Confirmar aditivo" class="p-button-primary" (click)="saveAmendment()" [disabled]="!amendment.code || !amendment.description || !amendment.date"></button>
        </div>
      </div>
    </p-dialog>
  `,
  styles: [`
    .page-subtitle { margin: 4px 0 0; font-size: 12px; color: var(--text-color-secondary); }
    .summary-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-bottom: 16px; }
    @media (min-width: 900px) { .summary-grid { grid-template-columns: repeat(5, 1fr); } }
    .summary-card { background: var(--surface-card); border: 1px solid var(--surface-border); border-radius: var(--border-radius-lg); padding: 12px 14px; display: flex; flex-direction: column; gap: 6px; }
    .summary-label { font-size: 11px; font-weight: 500; color: var(--text-color-secondary); }
    .summary-card strong { font-size: 13px; color: var(--text-color); font-weight: 600; }
    .summary-card p-tag { align-self: flex-start; }
    .card-container { background: var(--surface-card); border: 1px solid var(--surface-border); border-radius: var(--border-radius-lg); padding: 4px 16px 16px; }
    .tab-grid { display: grid; grid-template-columns: 1fr; gap: 24px; padding-top: 8px; }
    @media (min-width: 900px) { .tab-grid { grid-template-columns: 1fr 1fr; } }
    .section-title { font-size: 13px; font-weight: 600; margin: 0 0 12px; color: var(--text-color); }
    .detail-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
    .detail-list li { display: flex; align-items: flex-start; gap: 8px; font-size: 12px; color: var(--text-color); }
    .detail-list .material-symbols-outlined { font-size: 17px; color: var(--tavri-color-secondary); margin-top: 1px; }
    .info-box { margin-top: 16px; padding: 12px; border-radius: var(--border-radius); background: var(--surface-container); border: 1px solid var(--surface-border); display: flex; flex-direction: column; gap: 4px; }
    .info-box strong { font-size: 12px; font-weight: 600; color: var(--text-color); }
    .info-box span { font-size: 11px; color: var(--text-color-secondary); line-height: 1.5; }
    .amendment-list { display: flex; flex-direction: column; gap: 10px; }
    .amendment-item { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 10px 12px; border: 1px solid var(--surface-border); border-radius: var(--border-radius); }
    .amendment-item p { margin: 4px 0 0; font-size: 12px; color: var(--text-color); }
    .amendment-code { color: var(--primary-color); font-weight: 600; font-size: 12px; }
    .attachment-item { display: flex; align-items: center; gap: 10px; padding: 10px; border: 1px solid var(--surface-border); border-radius: var(--border-radius); margin-bottom: 8px; }
    .attachment-item .material-symbols-outlined { font-size: 22px; color: var(--tavri-color-secondary); }
    .attachment-item div { display: flex; flex-direction: column; gap: 1px; }
    .attachment-item strong { font-size: 12px; font-weight: 600; color: var(--text-color); }
    .muted { color: var(--text-color-secondary); }
    .small { font-size: 11px; }
    .mono { font-family: var(--tavri-font-mono); font-variant-numeric: tabular-nums; }
    .not-found { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 48px 24px; text-align: center; }
    .not-found .material-symbols-outlined { font-size: 36px; color: var(--text-color-secondary); opacity: 0.6; }
    .not-found strong { font-size: 14px; }
    .not-found p { margin: 0 0 8px; font-size: 12px; color: var(--text-color-secondary); }
    .amendment-form { display: flex; flex-direction: column; gap: 0; }
    .form-field { display: flex; flex-direction: column; gap: 5px; margin-bottom: 12px; }
    .form-field label { font-size: 12px; font-weight: 600; color: var(--text-color); }
    .form-field input { width: 100%; box-sizing: border-box; font-size: 12px; height: 38px; }
    .dialog-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 6px; }
  `]
})
export class ContractDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private store = inject(ContractsService);

  contract: Contract | undefined;
  activeTab = 0;
  amendmentVisible = false;
  amendment: ContractAmendment = { code: '', description: '', date: '', value: undefined };

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.contract = this.store.getById(id);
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

  openAmendmentModal() {
    const year = new Date().getFullYear();
    const next = (this.contract?.amendments.length ?? 0) + 3;
    this.amendment = {
      code: `ADT-${year}-${String(next).padStart(3, '0')}`,
      description: '',
      date: new Date().toLocaleDateString('pt-BR'),
      value: undefined
    };
    this.amendmentVisible = true;
  }

  saveAmendment() {
    if (!this.contract || !this.amendment.code || !this.amendment.description || !this.amendment.date) return;
    this.store.addAmendment(this.contract.id, { ...this.amendment });
    this.contract = this.store.getById(this.contract.id);
    this.amendmentVisible = false;
  }
}
