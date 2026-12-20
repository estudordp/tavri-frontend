import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { Contract, ContractsService, CONTRACT_COMPANIES, CONTRACT_MODALITIES, CONTRACT_UNITS } from '../contracts.service';

interface ContractFormModel {
  company: string;
  unit: string;
  modality: string;
  code: string;
  start: string;
  end: string;
  lines: number;
  monthlyValue: number;
  sla: number;
}

@Component({
  selector: 'app-contract-form',
  standalone: true,
  imports: [CommonModule, FormsModule, CardModule, ButtonModule, InputTextModule, DropdownModule, RouterLink, CurrencyPipe],
  template: `
    <section class="page-header">
      <div>
        <h1 class="page-title">{{ isEdit ? 'Editar contrato corporativo' : 'Novo contrato corporativo' }}</h1>
        <p class="page-subtitle">Passo {{ step }} de 2 · {{ step === 1 ? 'Dados do contrato' : 'Revisão e confirmação' }}</p>
      </div>
      <div class="header-actions">
        <a routerLink="/contratos" pButton pRipple label="Cancelar" icon="pi pi-times" class="p-button-secondary"></a>
      </div>
    </section>

    <div class="steps-bar">
      <button type="button" class="step-item" [class.active]="step === 1" [class.done]="step > 1" (click)="step = 1">
        <span class="step-number">01</span>
        <span>Dados do contrato</span>
      </button>
      <span class="step-line"></span>
      <button type="button" class="step-item" [class.active]="step === 2" (click)="goToReview()">
        <span class="step-number">02</span>
        <span>Revisão</span>
      </button>
    </div>

    <article class="card-container">
      <form (ngSubmit)="onSubmit()" novalidate>
        <ng-container *ngIf="step === 1">
          <h2 class="card-title">Dados do contrato</h2>
          <div class="form-grid">
            <div class="form-field">
              <label for="company">Empresa contratante <span class="required">*</span></label>
              <p-dropdown id="company" [options]="companyOptions" [(ngModel)]="form.company" name="company" optionLabel="label" optionValue="value" placeholder="Selecione a empresa" [style]="{width:'100%'}" styleClass="form-dropdown"></p-dropdown>
              <span class="field-error" *ngIf="submitted && !form.company">Selecione a empresa contratante.</span>
            </div>

            <div class="form-field">
              <label for="unit">Filial / Unidade <span class="required">*</span></label>
              <p-dropdown id="unit" [options]="unitOptions" [(ngModel)]="form.unit" name="unit" optionLabel="label" optionValue="value" placeholder="Selecione a filial" [style]="{width:'100%'}" styleClass="form-dropdown"></p-dropdown>
              <span class="field-error" *ngIf="submitted && !form.unit">Selecione a filial.</span>
            </div>

            <div class="form-field">
              <label for="modality">Modalidade do serviço <span class="required">*</span></label>
              <p-dropdown id="modality" [options]="modalityOptions" [(ngModel)]="form.modality" name="modality" optionLabel="label" optionValue="value" placeholder="Selecione a modalidade" [style]="{width:'100%'}" styleClass="form-dropdown"></p-dropdown>
              <span class="field-error" *ngIf="submitted && !form.modality">Selecione a modalidade.</span>
            </div>

            <div class="form-field">
              <label for="code">Nº do contrato</label>
              <input id="code" name="code" type="text" pInputText [(ngModel)]="form.code" placeholder="Gerado automaticamente" />
            </div>

            <div class="form-field">
              <label for="start">Início da vigência <span class="required">*</span></label>
              <input id="start" name="start" type="text" pInputText [(ngModel)]="form.start" placeholder="DD/MM/AAAA" />
              <span class="field-error" *ngIf="submitted && !isValidDate(form.start)">Informe a data no formato DD/MM/AAAA.</span>
            </div>

            <div class="form-field">
              <label for="end">Término da vigência <span class="required">*</span></label>
              <input id="end" name="end" type="text" pInputText [(ngModel)]="form.end" placeholder="DD/MM/AAAA" />
              <span class="field-error" *ngIf="submitted && !isValidDate(form.end)">Informe a data no formato DD/MM/AAAA.</span>
            </div>

            <div class="form-field">
              <label for="lines">Quantidade estimada de linhas <span class="required">*</span></label>
              <input id="lines" name="lines" type="number" min="1" pInputText [(ngModel)]="form.lines" />
              <span class="field-error" *ngIf="submitted && (!form.lines || form.lines < 1)">Informe a quantidade de linhas.</span>
            </div>

            <div class="form-field">
              <label for="monthlyValue">Valor mensal estimado (R$) <span class="required">*</span></label>
              <input id="monthlyValue" name="monthlyValue" type="number" min="0" pInputText [(ngModel)]="form.monthlyValue" />
              <span class="field-error" *ngIf="submitted && (!form.monthlyValue || form.monthlyValue <= 0)">Informe o valor mensal estimado.</span>
            </div>

            <div class="form-field">
              <label for="sla">Meta SLA de pontualidade (%) <span class="required">*</span></label>
              <input id="sla" name="sla" type="number" min="0" max="100" step="0.1" pInputText [(ngModel)]="form.sla" />
              <span class="field-error" *ngIf="submitted && (!form.sla || form.sla <= 0 || form.sla > 100)">Informe uma meta entre 0 e 100%.</span>
            </div>
          </div>
        </ng-container>

        <ng-container *ngIf="step === 2">
          <h2 class="card-title">Revisão do contrato</h2>
          <div class="review-grid">
            <div class="review-item"><span class="review-label">Empresa contratante</span><strong>{{ form.company || '—' }}</strong></div>
            <div class="review-item"><span class="review-label">Filial / Unidade</span><strong>{{ form.unit || '—' }}</strong></div>
            <div class="review-item"><span class="review-label">Modalidade</span><strong>{{ form.modality || '—' }}</strong></div>
            <div class="review-item"><span class="review-label">Nº do contrato</span><strong class="mono">{{ form.code || 'Gerado ao salvar' }}</strong></div>
            <div class="review-item"><span class="review-label">Vigência</span><strong class="mono">{{ form.start }} → {{ form.end }}</strong></div>
            <div class="review-item"><span class="review-label">Linhas estimadas</span><strong class="mono">{{ form.lines }}</strong></div>
            <div class="review-item"><span class="review-label">Valor mensal estimado</span><strong class="mono">{{ form.monthlyValue | currency: 'BRL' }}</strong></div>
            <div class="review-item"><span class="review-label">Meta SLA de pontualidade</span><strong class="mono">{{ form.sla }}%</strong></div>
          </div>
          <div class="info-box">
            <span class="material-symbols-outlined">info</span>
            <span>Ao confirmar, o contrato será criado com status <strong>Ativo</strong> e ficará disponível para configuração de linhas, regras de medição e aditivos.</span>
          </div>
        </ng-container>

        <div class="form-actions">
          <button *ngIf="step === 2" type="button" pButton pRipple label="Anterior" icon="pi pi-arrow-left" class="p-button-secondary" (click)="step = 1"></button>
          <button *ngIf="step === 1" type="button" pButton pRipple label="Próxima etapa" icon="pi pi-arrow-right" iconPos="right" class="p-button-primary" (click)="goToReview()"></button>
          <button *ngIf="step === 2" type="submit" pButton pRipple [label]="isEdit ? 'Salvar alterações' : 'Criar contrato'" icon="pi pi-check" class="p-button-primary"></button>
        </div>
      </form>
    </article>
  `,
  styles: [`
    .page-subtitle { margin: 4px 0 0; font-size: 12px; color: var(--text-color-secondary); }
    .steps-bar { display: flex; align-items: center; gap: 8px; margin-bottom: 16px; }
    .step-item { display: inline-flex; align-items: center; gap: 8px; border: 1px solid var(--surface-border); background: var(--surface-card); color: var(--text-color-secondary); padding: 8px 12px; border-radius: var(--border-radius-full); font-size: 12px; font-weight: 600; cursor: pointer; }
    .step-item .step-number { font-family: var(--tavri-font-mono); font-size: 10px; }
    .step-item.active { border-color: var(--tavri-color-primary); color: var(--tavri-color-primary); }
    .step-item.done { color: var(--tavri-on-success-container); border-color: #BBF7D0; background: var(--tavri-success-container); }
    .step-line { flex: 1; height: 1px; background: var(--surface-border); max-width: 80px; }
    .card-container { background: var(--surface-card); border: 1px solid var(--surface-border); border-radius: var(--border-radius-lg); padding: 20px; }
    .card-title { font-size: 15px; font-weight: 600; color: var(--text-color); margin: 0 0 16px; }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }
    .form-field { display: flex; flex-direction: column; gap: 5px; }
    .form-field label { font-size: 12px; font-weight: 600; color: var(--text-color); }
    .form-field input { height: 38px; font-size: 12px; box-sizing: border-box; width: 100%; }
    .required { color: var(--tavri-error); }
    .field-error { font-size: 11px; color: var(--tavri-error); font-weight: 500; }
    :host ::ng-deep .form-dropdown .p-dropdown { width: 100%; height: 38px; align-items: center; }
    :host ::ng-deep .form-dropdown .p-dropdown-label { padding: 0 10px; font-size: 12px; display: flex; align-items: center; }
    .form-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 22px; padding-top: 16px; border-top: 1px solid var(--surface-border); }
    .review-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }
    .review-item { display: flex; flex-direction: column; gap: 3px; padding: 10px 12px; border: 1px solid var(--surface-border); border-radius: var(--border-radius); }
    .review-label { font-size: 11px; color: var(--text-color-secondary); }
    .review-item strong { font-size: 12px; color: var(--text-color); }
    .mono { font-family: var(--tavri-font-mono); font-variant-numeric: tabular-nums; }
    .info-box { margin-top: 16px; display: flex; align-items: flex-start; gap: 8px; padding: 10px 12px; border-radius: var(--border-radius); background: var(--tavri-info-container); color: var(--tavri-on-info-container); font-size: 12px; line-height: 1.5; }
    .info-box .material-symbols-outlined { font-size: 18px; }
  `]
})
export class ContractFormComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private store = inject(ContractsService);

  isEdit = false;
  editId?: string;
  step = 1;
  submitted = false;

  form: ContractFormModel = this.emptyForm();

  companyOptions = CONTRACT_COMPANIES.map(company => ({ label: company, value: company }));
  unitOptions = CONTRACT_UNITS.map(unit => ({ label: `Filial ${unit}`, value: unit }));
  modalityOptions = CONTRACT_MODALITIES.map(modality => ({ label: modality, value: modality }));

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true;
      this.editId = id;
      const contract = this.store.getById(id);
      if (contract) {
        this.form = {
          company: contract.company,
          unit: contract.unit,
          modality: contract.modality,
          code: contract.code,
          start: contract.start,
          end: contract.end,
          lines: contract.lines,
          monthlyValue: contract.monthlyValue,
          sla: contract.sla
        };
      }
    } else {
      const today = new Date();
      const end = new Date(today.getFullYear() + 1, today.getMonth(), today.getDate());
      this.form.start = today.toLocaleDateString('pt-BR');
      this.form.end = end.toLocaleDateString('pt-BR');
      this.form.sla = 98;
    }
  }

  private emptyForm(): ContractFormModel {
    return {
      company: '',
      unit: '',
      modality: '',
      code: '',
      start: '',
      end: '',
      lines: 1,
      monthlyValue: 0,
      sla: 98
    };
  }

  isValidDate(value: string): boolean {
    return /^\d{2}\/\d{2}\/\d{4}$/.test(value ?? '');
  }

  private validate(): boolean {
    return Boolean(
      this.form.company &&
      this.form.unit &&
      this.form.modality &&
      this.isValidDate(this.form.start) &&
      this.isValidDate(this.form.end) &&
      this.form.lines >= 1 &&
      this.form.monthlyValue > 0 &&
      this.form.sla > 0 &&
      this.form.sla <= 100
    );
  }

  goToReview() {
    this.submitted = true;
    if (!this.validate()) {
      return;
    }
    this.step = 2;
  }

  onSubmit() {
    this.submitted = true;
    if (!this.validate()) {
      this.step = 1;
      return;
    }

    const payload: Omit<Contract, 'id' | 'code' | 'status' | 'amendments'> & { code?: string } = {
      company: this.form.company,
      unit: this.form.unit,
      modality: this.form.modality,
      lines: Number(this.form.lines),
      passengers: Math.round(Number(this.form.lines) * 40),
      start: this.form.start,
      end: this.form.end,
      monthlyValue: Number(this.form.monthlyValue),
      sla: Number(this.form.sla),
      code: this.form.code || undefined,
      services: [`${this.form.modality} em ${this.form.lines} linhas`, `Atendimento à unidade ${this.form.unit}`],
      pricingRules: ['Valor fixo mensal por linha contratada', 'Reajuste anual pelo IPCA']
    };

    const saved = this.store.save(payload, this.isEdit ? this.editId : undefined);
    this.router.navigate(['/contratos', saved.id]);
  }
}
