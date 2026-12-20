import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';

@Component({
  selector: 'app-plans',
  standalone: true,
  imports: [CommonModule, ButtonModule, TagModule],
  template: `
    <section class="page-header">
      <div>
        <h1 class="page-title">Planos e Assinaturas</h1>
        <p class="page-subtitle">Catálogo comercial de planos, franquias de veículos/usuários e recursos habilitados.</p>
      </div>
      <div class="header-actions">
        <button pButton pRipple label="Novo plano" icon="pi pi-plus" class="p-button-primary"></button>
      </div>
    </section>

    <section class="plans-grid">
      @for (plan of plans; track plan.name) {
        <article class="plan-card" [class.featured]="plan.name === 'Pro'">
          <div class="plan-head">
            <div>
              <h2 class="plan-name">{{ plan.name }}</h2>
              <span class="muted small">{{ plan.tenants }} tenants ativos</span>
            </div>
            <p-tag [value]="plan.name === 'Enterprise' ? 'Popular' : plan.name === 'Pro' ? 'Recomendado' : 'Entrada'" [severity]="plan.name === 'Pro' ? 'success' : 'info'"></p-tag>
          </div>
          <div class="plan-price"><strong>{{ plan.price }}</strong><span>/mês</span></div>
          <ul class="plan-features">
            @for (feature of plan.features; track feature) {
              <li><span class="material-symbols-outlined">check_circle</span>{{ feature }}</li>
            }
          </ul>
          <button pButton pRipple label="Configurar plano" class="p-button-secondary"></button>
        </article>
      }
    </section>
  `,
  styles: [`
    :host { display: block; }
    .plans-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 14px; }
    .plan-card { background: var(--surface-card); border: 1px solid var(--surface-border); border-radius: var(--border-radius-lg); padding: 18px; display: flex; flex-direction: column; gap: 14px; }
    .plan-card.featured { border-color: var(--tavri-color-primary); box-shadow: 0 6px 20px rgba(43,58,74,0.08); }
    .plan-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
    .plan-name { margin: 0 0 2px; font-size: 16px; font-weight: 700; color: var(--text-color); }
    .plan-price { display: flex; align-items: baseline; gap: 4px; }
    .plan-price strong { font-size: 24px; font-weight: 700; color: var(--text-color); }
    .plan-price span { font-size: 12px; color: var(--text-color-secondary); }
    .plan-features { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; flex: 1; }
    .plan-features li { display: flex; align-items: flex-start; gap: 6px; font-size: 12px; color: var(--text-color); line-height: 1.5; }
    .plan-features .material-symbols-outlined { font-size: 16px; color: var(--tavri-on-success-container); margin-top: 1px; }
  `]
})
export class PlansComponent {
  plans = [
    { name: 'Starter', tenants: 32, price: 'R$ 790,00', features: ['Até 15 veículos', '8 usuários', 'Operação básica e contratos'] },
    { name: 'Pro', tenants: 62, price: 'R$ 1.890,00', features: ['Até 30 veículos', '15 usuários', 'Portal do Contratante + Financeiro'] },
    { name: 'Enterprise', tenants: 34, price: 'R$ 3.890,00+', features: ['60 a 100+ veículos', 'Multi-filial', 'SSO corporativo e API dedicada'] }
  ];
}
