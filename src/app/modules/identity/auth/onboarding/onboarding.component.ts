import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-onboarding',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="onboarding-page">
      <div class="onboarding-card">
        <a routerLink="/login" class="brand-link">
          <span class="brand-mark"><img src="assets/brand/tavri-logo-mark.png" alt=""></span>
          <span class="brand-name">TAVRI</span>
        </a>

        <ng-container *ngIf="!finished; else doneState">
          <h1 class="onboarding-title">Onboarding da Transportadora</h1>
          <p class="onboarding-subtitle">Configure os dados iniciais da sua transportadora em poucos passos.</p>

          <div class="steps-bar">
            @for (item of steps; track item.number) {
              <button type="button" class="step-item" [class.active]="step === item.number" [class.done]="step > item.number" (click)="step = item.number">
                <span class="step-number">{{ item.number | number: '2.0' }}</span>
                <span>{{ item.label }}</span>
              </button>
            }
          </div>

          @if (step === 1) {
            <div class="form-grid">
              <div class="form-field full">
                <label>Razão social da transportadora <span class="required">*</span></label>
                <input name="companyName" type="text" [(ngModel)]="form.companyName" placeholder="Ex.: Expresso Bandeirantes Fretamento Ltda" />
              </div>
              <div class="form-field">
                <label>CNPJ <span class="required">*</span></label>
                <input name="cnpj" type="text" [(ngModel)]="form.cnpj" placeholder="00.000.000/0001-00" />
              </div>
              <div class="form-field">
                <label>Porte da frota</label>
                <select name="fleetSize" [(ngModel)]="form.fleetSize">
                  <option value="small">Pequeno porte (até 20 veículos)</option>
                  <option value="medium">Médio porte (21 a 80 veículos)</option>
                  <option value="large">Grande porte (acima de 80 veículos)</option>
                </select>
              </div>
              <div class="form-field">
                <label>E-mail institucional <span class="required">*</span></label>
                <input name="email" type="email" [(ngModel)]="form.email" placeholder="contato@transportadora.com.br" />
              </div>
              <div class="form-field">
                <label>Telefone comercial <span class="required">*</span></label>
                <input name="phone" type="text" [(ngModel)]="form.phone" placeholder="(11) 3333-0000" />
              </div>
            </div>
          }

          @if (step === 2) {
            <div class="form-grid">
              <div class="form-field">
                <label>Nome da filial matriz <span class="required">*</span></label>
                <input name="branchName" type="text" [(ngModel)]="form.branchName" placeholder="Ex.: Matriz SP" />
              </div>
              <div class="form-field">
                <label>Código operacional</label>
                <input name="branchCode" type="text" [(ngModel)]="form.branchCode" placeholder="Ex.: SP01" />
              </div>
              <div class="form-field full">
                <label>Endereço da garagem principal <span class="required">*</span></label>
                <input name="garageAddress" type="text" [(ngModel)]="form.garageAddress" placeholder="Rua, número, bairro, cidade/UF" />
              </div>
            </div>
          }

          @if (step === 3) {
            <div class="form-grid">
              <div class="form-field">
                <label>Fuso horário</label>
                <select name="timezone" [(ngModel)]="form.timezone">
                  <option value="America/Sao_Paulo">America/Sao_Paulo (BRT -03:00)</option>
                  <option value="America/Manaus">America/Manaus (AMT -04:00)</option>
                </select>
              </div>
              <div class="form-field">
                <label>Moeda padrão</label>
                <select name="currency" [(ngModel)]="form.currency">
                  <option value="BRL">BRL — Real (R$)</option>
                </select>
              </div>
              <div class="form-field">
                <label>Formato de data</label>
                <select name="dateFormat" [(ngModel)]="form.dateFormat">
                  <option value="dd/MM/yyyy">DD/MM/AAAA</option>
                  <option value="yyyy-MM-dd">AAAA-MM-DD</option>
                </select>
              </div>
              <div class="form-field">
                <label>Tolerância de atraso operacional (min)</label>
                <input name="delayTolerance" type="number" [(ngModel)]="form.delayTolerance" />
              </div>
              <div class="form-field">
                <label>Alerta de vencimento documental (dias)</label>
                <input name="expiryAlertDays" type="number" [(ngModel)]="form.expiryAlertDays" />
              </div>
            </div>
          }

          @if (step === 4) {
            <p class="invite-hint">Convide os primeiros responsáveis operacionais e financeiros. Você poderá ajustar permissões detalhadas depois.</p>
            <div class="invite-list">
              <div class="invite-item">
                <span class="material-symbols-outlined">person_add</span>
                <div><strong>juliana.costa&#64;tavri.com.br</strong><span>Gestor Operacional · Matriz SP</span></div>
                <span class="invite-status">Convite pronto</span>
              </div>
              <div class="invite-item">
                <span class="material-symbols-outlined">person_add</span>
                <div><strong>marcos.silva&#64;tavri.com.br</strong><span>Analista Financeiro · Todas as filiais</span></div>
                <span class="invite-status">Convite pronto</span>
              </div>
            </div>
            <p class="field-error" *ngIf="submitted">{{ errorMessage }}</p>
          }

          @if (step === 3) {
            <p class="step-note">Você pode ajustar esses parâmetros depois em Configurações do sistema.</p>
          }

          <div class="form-actions">
            <button *ngIf="step > 1" type="button" class="btn-secondary" (click)="step = step - 1"><span class="material-symbols-outlined">arrow_back</span> Anterior</button>
            <button *ngIf="step < 4" type="button" class="btn-primary" (click)="next()">Continuar <span class="material-symbols-outlined">arrow_forward</span></button>
            <button *ngIf="step === 4" type="button" class="btn-primary" (click)="finish()"><span class="material-symbols-outlined">check_circle</span> Concluir configuração</button>
          </div>
        </ng-container>

        <ng-template #doneState>
          <div class="done-state">
            <span class="done-icon material-symbols-outlined">check_circle</span>
            <h1 class="onboarding-title">Transportadora configurada e 2 convites enviados!</h1>
            <p class="onboarding-subtitle">Ambiente pronto para uso. Você já pode acessar o painel da transportadora.</p>
            <button type="button" class="btn-primary" (click)="goToLogin()">Acessar plataforma</button>
          </div>
        </ng-template>
      </div>
    </div>
  `,
  styles: [`
    .onboarding-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; background: var(--tavri-color-surface-container-low); }
    .onboarding-card { width: 100%; max-width: 720px; background: var(--surface-card); border: 1px solid var(--surface-border); border-radius: var(--border-radius-xl); padding: 32px; box-shadow: 0 12px 32px rgba(15, 23, 42, 0.06); }
    .brand-link { display: inline-flex; align-items: center; gap: 8px; text-decoration: none; margin-bottom: 20px; }
    .brand-mark { width: 32px; height: 32px; border-radius: 8px; background: #2B3A4A; display: inline-flex; align-items: center; justify-content: center; overflow: hidden; }
    .brand-mark img { width: 24px; height: auto; }
    .brand-name { font-size: 16px; font-weight: 800; letter-spacing: 0.04em; color: var(--tavri-color-primary); }
    .onboarding-title { margin: 0 0 6px; font-size: 22px; font-weight: 700; letter-spacing: -0.02em; color: var(--text-color); }
    .onboarding-subtitle { margin: 0 0 20px; font-size: 12px; color: var(--text-color-secondary); line-height: 1.6; }
    .steps-bar { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 20px; }
    .step-item { display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--surface-border); background: var(--surface-card); color: var(--text-color-secondary); padding: 7px 12px; border-radius: var(--border-radius-full); font-size: 11px; font-weight: 600; cursor: pointer; font-family: var(--font-family); }
    .step-item .step-number { font-family: var(--tavri-font-mono); font-size: 10px; }
    .step-item.active { border-color: var(--tavri-color-primary); color: var(--tavri-color-primary); }
    .step-item.done { color: var(--tavri-on-success-container); border-color: #BBF7D0; background: var(--tavri-success-container); }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; }
    .form-field { display: flex; flex-direction: column; gap: 5px; }
    .form-field.full { grid-column: 1 / -1; }
    .form-field label { font-size: 12px; font-weight: 600; color: var(--text-color); }
    .form-field input, .form-field select { height: 40px; border: 1px solid var(--surface-border); border-radius: var(--border-radius-md); padding: 0 10px; font-family: var(--font-family); font-size: 12px; color: var(--text-color); background: var(--surface-card); box-sizing: border-box; width: 100%; outline: none; }
    .form-field input:focus, .form-field select:focus { border-color: var(--tavri-color-primary); box-shadow: 0 0 0 3px rgba(43, 58, 74, 0.1); }
    .required { color: var(--tavri-error); }
    .invite-hint, .step-note { margin: 0 0 12px; font-size: 12px; color: var(--text-color-secondary); line-height: 1.5; }
    .invite-list { display: flex; flex-direction: column; gap: 10px; }
    .invite-item { display: flex; align-items: center; gap: 10px; padding: 12px; border: 1px solid var(--surface-border); border-radius: var(--border-radius-md); }
    .invite-item > .material-symbols-outlined { font-size: 20px; color: var(--tavri-color-secondary); }
    .invite-item div { display: flex; flex-direction: column; gap: 1px; flex: 1; }
    .invite-item strong { font-size: 12px; font-weight: 600; color: var(--text-color); }
    .invite-item span:not(.material-symbols-outlined):not(.invite-status) { font-size: 11px; color: var(--text-color-secondary); }
    .invite-status { font-size: 10px; font-weight: 700; color: var(--tavri-on-success-container); background: var(--tavri-success-container); padding: 3px 8px; border-radius: var(--border-radius-full); white-space: nowrap; }
    .field-error { font-size: 11px; color: var(--tavri-error); font-weight: 500; margin: 10px 0 0; }
    .form-actions { display: flex; justify-content: space-between; gap: 10px; margin-top: 24px; padding-top: 16px; border-top: 1px solid var(--surface-border); }
    .btn-primary, .btn-secondary { height: 42px; padding: 0 16px; border-radius: var(--border-radius-md); font-family: var(--font-family); font-size: 12px; font-weight: 600; display: inline-flex; align-items: center; justify-content: center; gap: 6px; cursor: pointer; }
    .btn-primary { margin-left: auto; border: none; background: var(--tavri-color-primary); color: #fff; }
    .btn-primary:hover { background: #22303F; }
    .btn-secondary { border: 1px solid var(--surface-border); background: var(--surface-card); color: var(--text-color); }
    .btn-primary .material-symbols-outlined, .btn-secondary .material-symbols-outlined { font-size: 16px; }
    .done-state { display: flex; flex-direction: column; align-items: flex-start; }
    .done-icon { width: 48px; height: 48px; border-radius: 50%; background: var(--tavri-success-container); color: var(--tavri-on-success-container); display: inline-flex; align-items: center; justify-content: center; font-size: 26px; margin-bottom: 16px; }
    .done-state .btn-primary { margin-left: 0; }
  `]
})
export class OnboardingComponent {
  steps = [
    { number: 1, label: 'Dados da empresa' },
    { number: 2, label: 'Filial principal' },
    { number: 3, label: 'Preferências' },
    { number: 4, label: 'Convite da equipe' }
  ];

  step = 1;
  submitted = false;
  finished = false;
  errorMessage = '';

  form = {
    companyName: '',
    cnpj: '',
    fleetSize: 'medium',
    email: '',
    phone: '',
    branchName: 'Matriz',
    branchCode: 'SP01',
    garageAddress: '',
    timezone: 'America/Sao_Paulo',
    currency: 'BRL',
    dateFormat: 'dd/MM/yyyy',
    delayTolerance: 10,
    expiryAlertDays: 30
  };

  constructor(private router: Router) {}

  next() {
    this.submitted = true;
    if (this.step === 1) {
      if (!this.form.companyName.trim() || !this.form.cnpj.trim() || !this.form.email.trim() || !this.form.phone.trim()) {
        this.errorMessage = 'Preencha razão social, CNPJ, e-mail institucional e telefone comercial.';
        return;
      }
    }
    if (this.step === 2) {
      if (!this.form.branchName.trim() || !this.form.garageAddress.trim()) {
        this.errorMessage = 'Preencha o nome da filial matriz e o endereço da garagem principal.';
        return;
      }
    }
    this.errorMessage = '';
    this.submitted = false;
    this.step = Math.min(4, this.step + 1);
  }

  finish() {
    this.finished = true;
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }
}
