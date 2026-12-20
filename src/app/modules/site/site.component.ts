import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';

@Component({
  selector: 'app-site',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, ButtonModule, DialogModule, InputTextModule],
  template: `
    <div class="site-page">
      <header class="site-header">
        <a routerLink="/site" class="site-brand">
          <span class="brand-mark"><img src="assets/brand/tavri-logo-mark.png" alt=""></span>
          <span class="brand-name">TAVRI</span>
        </a>
        <nav class="site-nav" aria-label="Navegação institucional">
          <a href="#experiencias">Experiências</a>
          <a href="#arquitetura">Plataforma</a>
          <a href="#planos">Planos</a>
        </nav>
        <div class="site-actions">
          <a routerLink="/login" class="site-link">Acessar plataforma</a>
          <button pButton pRipple label="Solicitar demonstração" class="p-button-primary" (click)="openDemoModal('')"></button>
        </div>
      </header>

      <main>
        <section class="hero">
          <div class="hero-glow"></div>
          <div class="hero-content">
            <span class="hero-badge"><span class="material-symbols-outlined">verified</span> SaaS B2B para Fretamento Contínuo</span>
            <h1>Controle total da sua operação de fretamento corporativo.</h1>
            <p>Conecte comercial, CCO, frota, motoristas e empresas contratantes em uma única plataforma de gestão por contratos empresariais, medições e SLA em tempo real.</p>
            <div class="hero-actions">
              <button pButton pRipple label="Agendar demonstração" icon="pi pi-arrow-right" iconPos="right" class="p-button-primary" (click)="openDemoModal('')"></button>
              <a routerLink="/login" class="btn-ghost"><span class="material-symbols-outlined">login</span> Acessar plataforma</a>
            </div>
          </div>
          <div class="hero-stats">
            @for (stat of stats; track stat.label) {
              <div class="stat-card">
                <strong>{{ stat.value }}</strong>
                <span>{{ stat.label }}</span>
                <small>{{ stat.detail }}</small>
              </div>
            }
          </div>
        </section>

        <section id="experiencias" class="section-block">
          <div class="section-heading">
            <h2>Uma plataforma, três experiências integradas</h2>
            <p>Cada perfil acessa exatamente o que precisa para operar com segurança, previsibilidade e transparência contratual.</p>
          </div>
          <div class="experience-grid">
            <article class="experience-card">
              <span class="exp-eyebrow">Painel da Transportadora · 15 telas integradas</span>
              <h3>Do CRM comercial ao fechamento financeiro da medição</h3>
              <p>Gerencie oportunidades, contratos vigentes, linhas e itinerários, programação diária de viagens, frota, manutenções preventivas, escalas de motoristas e DRE em um fluxo contínuo.</p>
              <div class="mini-panel">
                <div><span>SLA</span><strong>99,4%</strong></div>
                <div><span>Contratos ativos</span><strong>34</strong></div>
                <div><span>Faturamento mensal</span><strong>R$ 1,48M</strong></div>
              </div>
              <div class="exp-actions">
                <a routerLink="/dashboard" pButton pRipple label="Explorar Visão Executiva" class="p-button-primary p-button-sm"></a>
                <a routerLink="/operacional" pButton pRipple label="Ver Painel Operacional" class="p-button-secondary p-button-sm"></a>
              </div>
            </article>

            <article class="experience-card">
              <span class="exp-eyebrow">Portal da Empresa Contratante · Visão isolada</span>
              <h3>Transparência total para o RH e facilities da empresa cliente</h3>
              <p>Sua contratante acompanha pontualidade por linha, lista de colaboradores habilitados, faturas mensais com detalhamento de medição e abre solicitações diretamente para o CCO.</p>
              <div class="mini-panel">
                <div><span>Contrato</span><strong>Vigente</strong></div>
                <div><span>Linhas dedicadas</span><strong>06</strong></div>
                <div><span>Colaboradores</span><strong>248</strong></div>
              </div>
              <div class="exp-actions">
                <a routerLink="/portal/dashboard" pButton pRipple label="Abrir Portal do Contratante" class="p-button-secondary p-button-sm"></a>
              </div>
            </article>

            <article class="experience-card">
              <span class="exp-eyebrow">Experiência Mobile do Motorista · 390px first</span>
              <h3>Simplicidade na cabine com foco em segurança operacional</h3>
              <p>Interface de alto contraste com escala do dia, itinerário parada a parada, confirmação de embarque e registro rápido de ocorrências apenas com o veículo parado.</p>
              <div class="mini-panel">
                <div><span>Viagem</span><strong>VGN-4821</strong></div>
                <div><span>Rota</span><strong>Jaguaré</strong></div>
                <div><span>Embarques</span><strong>42/46</strong></div>
              </div>
              <div class="exp-actions">
                <a routerLink="/motorista/viagem-atual" pButton pRipple label="Ver App do Motorista" class="p-button-secondary p-button-sm"></a>
              </div>
            </article>
          </div>
        </section>

        <section id="arquitetura" class="section-block alt">
          <div class="section-heading">
            <h2>Arquitetura completa para transportadoras</h2>
            <p>Substitua planilhas desconectadas e grupos de mensagens por um fluxo operacional auditável de ponta a ponta.</p>
          </div>
          <div class="module-grid">
            @for (module of modules; track module.title) {
              <article class="module-card">
                <span class="material-symbols-outlined">{{ module.icon }}</span>
                <h3>{{ module.title }}</h3>
                <p>{{ module.description }}</p>
                <ul>
                  @for (item of module.items; track item) {
                    <li>{{ item }}</li>
                  }
                </ul>
              </article>
            }
          </div>
        </section>

        <section id="planos" class="section-block">
          <div class="section-heading">
            <h2>Planos dimensionados para o porte da sua frota</h2>
            <p>Comece com o essencial e evolua conforme sua operação e quantidade de contratos cresce.</p>
          </div>
          <div class="pricing-grid">
            @for (plan of plans; track plan.name) {
              <article class="pricing-card" [class.featured]="plan.featured">
                <h3>{{ plan.name }}</h3>
                <p class="plan-desc">{{ plan.description }}</p>
                <div class="price"><strong>{{ plan.price }}</strong><span>/mês</span></div>
                <ul>
                  @for (feature of plan.features; track feature) {
                    <li><span class="material-symbols-outlined">check_circle</span>{{ feature }}</li>
                  }
                </ul>
                <button pButton pRipple [label]="plan.cta" class="p-button-primary" (click)="openDemoModal(plan.interest)"></button>
              </article>
            }
          </div>
        </section>

        <section class="cta-section">
          <h2>Pronto para profissionalizar sua operação?</h2>
          <p>Fale com nosso time e veja a plataforma aplicada à realidade da sua transportadora.</p>
          <button pButton pRipple label="Agendar demonstração" icon="pi pi-calendar" class="p-button-primary" (click)="openDemoModal('')"></button>
        </section>
      </main>

      <footer class="site-footer">
        <div class="footer-brand">
          <span class="brand-mark"><img src="assets/brand/tavri-logo-mark.png" alt=""></span>
          <span>TAVRI — Plataforma SaaS de transporte corporativo</span>
        </div>
        <div class="footer-links">
          <a routerLink="/login">Acessar plataforma</a>
          <span>© 2026 TAVRI Tecnologia</span>
        </div>
      </footer>

      <p-dialog [(visible)]="demoVisible" header="Agendar demonstração" [modal]="true" [style]="{ width: '480px' }" [draggable]="false" [resizable]="false">
        <div *ngIf="!demoSent" class="form-dialog">
          <div class="form-field"><label>Nome completo <span class="required">*</span></label><input name="demoName" type="text" pInputText [(ngModel)]="demo.name" placeholder="Ex.: Mariana Albuquerque" /></div>
          <div class="form-field"><label>Transportadora / Empresa <span class="required">*</span></label><input name="demoCompany" type="text" pInputText [(ngModel)]="demo.company" placeholder="Ex.: Expresso Bandeirantes Fretamento" /></div>
          <div class="form-field"><label>E-mail corporativo <span class="required">*</span></label><input name="demoEmail" type="email" pInputText [(ngModel)]="demo.email" placeholder="nome@empresa.com.br" /></div>
          <div class="form-field">
            <label>Plano de interesse</label>
            <select name="demoPlan" [(ngModel)]="demo.plan">
              <option value="Essencial (até 25 veículos)">Essencial (até 25 veículos)</option>
              <option value="Operação Pro (até 80 veículos)">Operação Pro (até 80 veículos)</option>
              <option value="Enterprise (multi-filial)">Enterprise (multi-filial)</option>
            </select>
          </div>
          <div class="dialog-actions">
            <button pButton pRipple label="Cancelar" class="p-button-secondary" (click)="demoVisible = false"></button>
            <button pButton pRipple label="Enviar solicitação" class="p-button-primary" [disabled]="!canSendDemo" (click)="sendDemo()"></button>
          </div>
        </div>
        <div *ngIf="demoSent" class="demo-success">
          <span class="material-symbols-outlined">check_circle</span>
          <h3>Solicitação enviada!</h3>
          <p>Nosso time entrará em contato pelo e-mail <strong>{{ demo.email }}</strong> para agendar a demonstração.</p>
          <button pButton pRipple label="Fechar" class="p-button-primary" (click)="demoVisible = false"></button>
        </div>
      </p-dialog>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .site-page { min-height: 100vh; background: #FFFFFF; color: var(--tavri-color-on-surface); }
    .site-header {
      height: 68px; padding: 0 32px; display: flex; align-items: center; justify-content: space-between; gap: 20px;
      background: #FFFFFF; border-bottom: 1px solid var(--surface-border); position: sticky; top: 0; z-index: 40;
    }
    .site-brand { display: inline-flex; align-items: center; gap: 9px; text-decoration: none; }
    .brand-mark { width: 34px; height: 34px; border-radius: 9px; background: #2B3A4A; display: inline-flex; align-items: center; justify-content: center; overflow: hidden; flex-shrink: 0; }
    .brand-mark img { width: 26px; height: auto; }
    .brand-name { font-size: 16px; font-weight: 800; letter-spacing: 0.04em; color: var(--tavri-color-primary); }
    .site-nav { display: flex; gap: 22px; }
    .site-nav a { font-size: 12px; font-weight: 600; color: var(--text-color-secondary); text-decoration: none; }
    .site-nav a:hover { color: var(--tavri-color-primary); }
    .site-actions { display: flex; align-items: center; gap: 12px; }
    .site-link { font-size: 12px; font-weight: 600; color: var(--tavri-color-primary); text-decoration: none; }
    .site-link:hover { text-decoration: underline; }
    @media (max-width: 900px) {
      .site-nav { display: none; }
      .site-header { padding: 0 16px; }
      .site-link { display: none; }
    }

    .hero { position: relative; overflow: hidden; padding: 72px 32px 48px; background: linear-gradient(155deg, #2B3A4A 0%, #22303F 55%, #1B2733 100%); color: #fff; }
    .hero-glow { position: absolute; width: 640px; height: 640px; border-radius: 50%; top: -300px; right: -180px; background: radial-gradient(circle, rgba(100,132,158,0.32) 0%, rgba(100,132,158,0) 70%); pointer-events: none; }
    .hero-content { position: relative; max-width: 1160px; margin: 0 auto; display: flex; flex-direction: column; align-items: flex-start; gap: 16px; }
    .hero-badge { display: inline-flex; align-items: center; gap: 6px; padding: 5px 10px; border-radius: 999px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.14); font-size: 10px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: rgba(255,255,255,0.82); }
    .hero-badge .material-symbols-outlined { font-size: 15px; color: #F5A623; }
    .hero h1 { margin: 0; max-width: 760px; font-size: 44px; line-height: 1.12; font-weight: 800; letter-spacing: -0.03em; }
    .hero p { margin: 0; max-width: 620px; font-size: 15px; line-height: 1.65; color: rgba(255,255,255,0.74); }
    .hero-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 8px; }
    .hero-actions .p-button.p-button-primary {
      background-color: #F5A623;
      border-color: #F5A623;
      color: #2B3A4A;
    }
    .hero-actions .p-button.p-button-primary:hover {
      background-color: #E0951A;
      border-color: #E0951A;
    }
    .btn-ghost { display: inline-flex; align-items: center; gap: 6px; height: 38px; padding: 0 14px; border-radius: var(--border-radius-md); border: 1px solid rgba(255,255,255,0.24); color: #fff; text-decoration: none; font-size: 12px; font-weight: 600; }
    .btn-ghost:hover { background: rgba(255,255,255,0.08); }
    .btn-ghost .material-symbols-outlined { font-size: 17px; }
    .hero-stats { position: relative; max-width: 1160px; margin: 48px auto 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
    @media (min-width: 900px) { .hero-stats { grid-template-columns: repeat(6, 1fr); } }
    @media (max-width: 700px) { .hero { padding: 44px 18px 32px; } .hero h1 { font-size: 30px; } .hero-stats { grid-template-columns: repeat(2, 1fr); } }
    .stat-card { padding: 14px; border-radius: var(--border-radius-lg); background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); display: flex; flex-direction: column; gap: 2px; }
    .stat-card strong { font-size: 22px; font-weight: 700; letter-spacing: -0.02em; color: #fff; }
    .stat-card span { font-size: 11px; font-weight: 600; color: rgba(255,255,255,0.8); }
    .stat-card small { font-size: 10px; color: rgba(255,255,255,0.5); }

    .section-block { max-width: 1160px; margin: 0 auto; padding: 64px 32px; }
    .section-block.alt { max-width: none; background: var(--tavri-color-surface-container-low); }
    .section-block.alt > * { max-width: 1160px; margin-left: auto; margin-right: auto; }
    @media (max-width: 700px) { .section-block { padding: 40px 18px; } }
    .section-heading { max-width: 640px; margin-bottom: 28px; }
    .section-heading h2 { margin: 0 0 8px; font-size: 28px; font-weight: 700; letter-spacing: -0.02em; color: var(--text-color); }
    .section-heading p { margin: 0; font-size: 14px; line-height: 1.6; color: var(--text-color-secondary); }
    .experience-grid { display: grid; grid-template-columns: 1fr; gap: 16px; }
    @media (min-width: 1000px) { .experience-grid { grid-template-columns: repeat(3, 1fr); } }
    .experience-card { border: 1px solid var(--surface-border); border-radius: var(--border-radius-lg); padding: 20px; background: var(--surface-card); display: flex; flex-direction: column; gap: 8px; }
    .exp-eyebrow { font-size: 9px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--tavri-color-secondary); }
    .experience-card h3 { margin: 0; font-size: 17px; line-height: 1.3; font-weight: 700; color: var(--text-color); }
    .experience-card p { margin: 0; font-size: 12px; line-height: 1.6; color: var(--text-color-secondary); flex: 1; }
    .mini-panel { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; padding: 10px; border-radius: var(--border-radius); background: var(--surface-container); margin: 4px 0; }
    .mini-panel div { display: flex; flex-direction: column; gap: 1px; }
    .mini-panel span { font-size: 9px; color: var(--text-color-secondary); }
    .mini-panel strong { font-size: 12px; font-weight: 700; color: var(--text-color); }
    .exp-actions { display: flex; flex-wrap: wrap; gap: 8px; }

    .module-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; }
    .module-card { background: var(--surface-card); border: 1px solid var(--surface-border); border-radius: var(--border-radius-lg); padding: 18px; display: flex; flex-direction: column; gap: 6px; }
    .module-card > .material-symbols-outlined { font-size: 22px; color: var(--tavri-color-secondary); }
    .module-card h3 { margin: 0; font-size: 14px; font-weight: 700; color: var(--text-color); }
    .module-card p { margin: 0; font-size: 12px; line-height: 1.5; color: var(--text-color-secondary); }
    .module-card ul { margin: 4px 0 0; padding-left: 16px; display: flex; flex-direction: column; gap: 4px; }
    .module-card li { font-size: 11px; color: var(--text-color-secondary); }

    .pricing-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; }
    .pricing-card { border: 1px solid var(--surface-border); border-radius: var(--border-radius-lg); padding: 20px; background: var(--surface-card); display: flex; flex-direction: column; gap: 10px; }
    .pricing-card.featured { border-color: var(--tavri-color-primary); box-shadow: 0 8px 24px rgba(43,58,74,0.08); }
    .pricing-card h3 { margin: 0; font-size: 16px; font-weight: 700; color: var(--text-color); }
    .plan-desc { margin: 0; font-size: 11px; color: var(--text-color-secondary); min-height: 30px; }
    .price { display: flex; align-items: baseline; gap: 4px; }
    .price strong { font-size: 24px; font-weight: 700; color: var(--text-color); }
    .price span { font-size: 11px; color: var(--text-color-secondary); }
    .pricing-card ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; flex: 1; }
    .pricing-card li { display: flex; align-items: flex-start; gap: 6px; font-size: 12px; color: var(--text-color); }
    .pricing-card li .material-symbols-outlined { font-size: 15px; color: var(--tavri-on-success-container); margin-top: 1px; }

    .cta-section { max-width: 1160px; margin: 0 auto 56px; padding: 40px 32px; background: linear-gradient(155deg, #2B3A4A, #22303F); border-radius: var(--border-radius-xl); color: #fff; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 8px; }
    .cta-section h2 { margin: 0; font-size: 26px; font-weight: 700; letter-spacing: -0.02em; }
    .cta-section p { margin: 0 0 8px; font-size: 13px; color: rgba(255,255,255,0.72); }
    .site-footer { border-top: 1px solid var(--surface-border); padding: 22px 32px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; background: var(--surface-card); }
    .footer-brand { display: inline-flex; align-items: center; gap: 10px; font-size: 11px; color: var(--text-color-secondary); }
    .footer-brand .brand-mark { width: 28px; height: 28px; border-radius: 7px; }
    .footer-brand img { width: 21px; }
    .footer-links { display: flex; gap: 16px; font-size: 11px; color: var(--text-color-secondary); }
    .footer-links a { color: var(--tavri-color-primary); font-weight: 600; text-decoration: none; }
    .form-dialog { display: flex; flex-direction: column; }
    .form-dialog input, .form-dialog select { width: 100%; box-sizing: border-box; height: 38px; border: 1px solid var(--surface-border); border-radius: var(--border-radius-md); font-family: var(--font-family); font-size: 12px; padding: 0 10px; outline: none; }
    .form-dialog input:focus, .form-dialog select:focus { border-color: var(--tavri-color-primary); box-shadow: 0 0 0 3px rgba(43,58,74,0.1); }
    .demo-success { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; }
    .demo-success .material-symbols-outlined { font-size: 38px; color: var(--tavri-on-success-container); }
    .demo-success h3 { margin: 0; font-size: 17px; font-weight: 700; }
    .demo-success p { margin: 0; font-size: 12px; line-height: 1.6; color: var(--text-color-secondary); }
  `]
})
export class SiteComponent {
  demoVisible = false;
  demoSent = false;
  demo = { name: '', company: '', email: '', plan: 'Essencial (até 25 veículos)' };

  stats = [
    { value: '48+', label: 'Transportadoras ativas', detail: 'Operação em 12 estados' },
    { value: '99,4%', label: 'Pontualidade média', detail: 'SLA monitorado em tempo real' },
    { value: '180 mil', label: 'Embarques/mês', detail: 'CCO ao vivo' },
    { value: '142', label: 'Viagens/dia', detail: 'Programação integrada' },
    { value: '100%', label: 'Auditável', detail: 'Medição mensal' },
    { value: 'Check-in', label: 'App motorista', detail: 'Embarque e ocorrências' }
  ];

  modules = [
    { icon: 'business_center', title: 'Comercial, CRM e Contratos', description: 'Pipeline comercial, propostas, contratos, aditivos e regras de cobrança.', items: ['Pipeline Kanban e agenda comercial', 'Contratos com vigência e SLA', 'Regras comerciais e medição'] },
    { icon: 'route', title: 'Operações, Linhas e CCO', description: 'Linhas, itinerários e paradas, programação diária e painel operacional.', items: ['Editor de itinerários e versões', 'Grade diária e conflitos', 'Ocorrências e tratativa em tempo real'] },
    { icon: 'airport_shuttle', title: 'Frota, Manutenções e Pessoas', description: 'Veículos, manutenções preventivas, motoristas, CNH e escalas.', items: ['Agenda de manutenção e custos', 'Disponibilidade e bloqueios', 'Escalas semanais e documentos'] },
    { icon: 'payments', title: 'Financeiro, Medições e Relatórios', description: 'Medições contratuais, contas a pagar/receber, fluxo de caixa e DRE.', items: ['Prévia de medição e aprovação', 'Fluxo de caixa e rentabilidade', 'Relatórios e biblioteca documental'] }
  ];

  plans = [
    { name: 'Essencial', description: 'Para transportadoras em estruturação.', price: 'R$ 790', interest: 'Essencial (até 25 veículos)', cta: 'Solicitar plano Essencial', features: ['Até 25 veículos', '8 usuários', 'Contratos, linhas e viagens', 'Suporte por e-mail'], featured: false },
    { name: 'Operação Pro', description: 'Para operações com múltiplos contratos.', price: 'R$ 1.890', interest: 'Operação Pro (até 80 veículos)', cta: 'Solicitar plano Pro', features: ['Até 80 veículos', '15 usuários', 'Portal do Contratante + Financeiro', 'Relatórios gerenciais'], featured: true },
    { name: 'Enterprise', description: 'Para frotas grandes e multi-filial.', price: 'R$ 3.890+', interest: 'Enterprise (multi-filial)', cta: 'Falar com especialista', features: ['Frota ilimitada', 'Multi-filial', 'SSO corporativo e API dedicada', 'Suporte 24h'], featured: false }
  ];

  get canSendDemo(): boolean {
    return Boolean(this.demo.name.trim() && this.demo.company.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.demo.email.trim()));
  }

  openDemoModal(plan: string) {
    this.demoSent = false;
    this.demo = { name: '', company: '', email: '', plan: plan || 'Essencial (até 25 veículos)' };
    this.demoVisible = true;
  }

  sendDemo() {
    if (!this.canSendDemo) return;
    this.demoSent = true;
  }
}
