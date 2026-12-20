import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';

interface SaasPlan {
  name: string;
  tenants: number;
  price: string;
  features: string[];
}

@Component({
  selector: 'app-plans',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, DialogModule, InputTextModule, TextareaModule],
  template: `
    <section class="page-header">
      <div>
        <h1 class="page-title">Planos e Assinaturas</h1>
        <p class="page-subtitle">Catálogo comercial de planos, franquias de veículos/usuários e recursos habilitados.</p>
      </div>
      <div class="header-actions">
        <button pButton pRipple label="Novo plano" icon="pi pi-plus" class="p-button-primary" (click)="openNewPlan()"></button>
      </div>
    </section>

    <div class="success-banner" *ngIf="successMessage">
      <span class="material-symbols-outlined">check_circle</span>
      <span>{{ successMessage }}</span>
    </div>

    <section class="plans-grid">
      @for (plan of plans; track plan.name) {
        <article class="plan-card" [class.featured]="plan.name === 'Enterprise'">
          <div class="plan-head">
            <h2 class="plan-name">{{ plan.name }}</h2>
            <span class="plan-tenants">{{ plan.tenants }} tenants</span>
          </div>
          <div class="plan-price"><strong>{{ plan.price }}</strong><span>/mês</span></div>
          <p class="plan-description">{{ plan.features.join(' · ') }}</p>
          <button pButton pRipple label="Configurar plano" class="p-button-secondary p-button-sm plan-config-btn" (click)="openEditPlan(plan)"></button>
        </article>
      }
    </section>

    <p-dialog [(visible)]="planModalVisible" [header]="editingPlanName ? 'Configurar plano — ' + editingPlanName : 'Novo plano'" [modal]="true" [style]="{ width: '480px' }" [draggable]="false" [resizable]="false">
      <div class="plan-form">
        <div class="form-field">
          <label for="plan-name">Nome do plano <span class="required">*</span></label>
          <input id="plan-name" name="planName" type="text" pInputText [(ngModel)]="planForm.name" placeholder="Ex.: Enterprise Plus" />
        </div>
        <div class="form-grid">
          <div class="form-field">
            <label for="plan-price">Preço mensal <span class="required">*</span></label>
            <input id="plan-price" name="planPrice" type="text" pInputText [(ngModel)]="planForm.price" placeholder="R$ 4.590,00" />
          </div>
          <div class="form-field">
            <label for="plan-tenants">Tenants ativos</label>
            <input id="plan-tenants" name="planTenants" type="number" pInputText [(ngModel)]="planForm.tenants" />
          </div>
        </div>
        <div class="form-field">
          <label for="plan-features">Recursos do plano <span class="required">*</span></label>
          <textarea id="plan-features" name="planFeatures" rows="3" pTextarea [(ngModel)]="planForm.featuresText" placeholder="Um recurso por linha"></textarea>
        </div>
        <div class="dialog-actions">
          <button pButton pRipple label="Cancelar" class="p-button-secondary" (click)="planModalVisible = false"></button>
          <button pButton pRipple [label]="editingPlanName ? 'Salvar alterações' : 'Criar plano'" class="p-button-primary" [disabled]="!planForm.name.trim() || !planForm.price.trim() || !planForm.featuresText.trim()" (click)="savePlan()"></button>
        </div>
      </div>
    </p-dialog>
  `,
  styles: [`
    :host { display: block; }
    .plans-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }
    .plan-card { background: var(--surface-card); border: 1px solid var(--surface-border); border-radius: var(--border-radius-lg); padding: 20px; display: flex; flex-direction: column; gap: 14px; }
    .plan-card.featured { border-color: var(--tavri-color-secondary); }
    .plan-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
    .plan-name { margin: 0; font-size: 16px; font-weight: 700; color: var(--text-color); }
    .plan-tenants { font-family: var(--tavri-font-mono); font-size: 11px; color: var(--text-color-secondary); font-variant-numeric: tabular-nums; }
    .plan-price { display: flex; align-items: baseline; gap: 2px; }
    .plan-price strong { font-size: 24px; font-weight: 700; color: var(--text-color); font-variant-numeric: tabular-nums; }
    .plan-price span { font-size: 12px; color: var(--text-color-secondary); }
    .plan-description { margin: 0; font-size: 12px; line-height: 1.55; color: var(--text-color-secondary); flex: 1; }
    .plan-config-btn { align-self: flex-start; }
    .plan-form { display: flex; flex-direction: column; }
    .plan-form input, .plan-form textarea { width: 100%; box-sizing: border-box; font-family: var(--font-family); font-size: 12px; }
    .plan-form textarea { resize: vertical; }
  `]
})
export class PlansComponent {
  plans: SaasPlan[] = [
    { name: 'Starter', tenants: 32, price: 'R$ 790,00', features: ['Até 15 veículos', '8 usuários', 'Operação básica e contratos'] },
    { name: 'Pro', tenants: 62, price: 'R$ 1.890,00', features: ['Até 30 veículos', '15 usuários', 'Portal do Contratante + Financeiro'] },
    { name: 'Enterprise', tenants: 34, price: 'R$ 3.890,00+', features: ['60 a 100+ veículos', 'Multi-filial', 'SSO corporativo e API dedicada'] }
  ];

  successMessage = '';
  planModalVisible = false;
  editingPlanName: string | null = null;
  planForm = { name: '', price: '', tenants: 0, featuresText: '' };
  private successTimer?: ReturnType<typeof setTimeout>;

  openNewPlan(): void {
    this.editingPlanName = null;
    this.planForm = { name: '', price: '', tenants: 0, featuresText: '' };
    this.planModalVisible = true;
  }

  openEditPlan(plan: SaasPlan): void {
    this.editingPlanName = plan.name;
    this.planForm = {
      name: plan.name,
      price: plan.price,
      tenants: plan.tenants,
      featuresText: plan.features.join('\n')
    };
    this.planModalVisible = true;
  }

  savePlan(): void {
    const name = this.planForm.name.trim();
    const price = this.planForm.price.trim();
    const features = this.planForm.featuresText
      .split(/\r?\n|;/)
      .map(item => item.trim())
      .filter(item => item.length > 0);
    if (!name || !price || features.length === 0) {
      return;
    }
    const tenants = Number(this.planForm.tenants) || 0;

    if (this.editingPlanName) {
      const index = this.plans.findIndex(plan => plan.name === this.editingPlanName);
      if (index >= 0) {
        this.plans = this.plans.map((plan, i) => i === index ? { name, tenants, price, features } : plan);
      }
      this.notify(`Plano ${name} atualizado.`);
    } else {
      if (this.plans.some(plan => plan.name.toLowerCase() === name.toLowerCase())) {
        this.notify(`Já existe um plano chamado ${name}.`);
        return;
      }
      this.plans = [ ...this.plans, { name, tenants, price, features } ];
      this.notify(`Plano ${name} criado.`);
    }

    this.planModalVisible = false;
    this.editingPlanName = null;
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
