import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-saas-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, ButtonModule],
  template: `
    <div class="saas-layout">
      <aside class="saas-sidebar" [class.open]="sidebarToggle">
        <div class="saas-brand">
          <span class="brand-mark"><img src="assets/brand/tavri-logo-mark.png" alt=""></span>
          <div class="brand-text">
            <strong>TAVRI</strong>
            <span>Platform · Superadmin</span>
          </div>
        </div>
        <nav class="saas-nav">
          <a routerLink="/saas/dashboard" routerLinkActive="active" class="nav-link">
            <span class="material-symbols-outlined">public</span>
            <span>Visão global &amp; Tenants</span>
          </a>
          <a routerLink="/saas/planos" routerLinkActive="active" class="nav-link">
            <span class="material-symbols-outlined">layers</span>
            <span>Planos e assinaturas</span>
          </a>
          <a routerLink="/saas/cobranca" routerLinkActive="active" class="nav-link">
            <span class="material-symbols-outlined">payments</span>
            <span>Status de cobrança</span>
          </a>
          <a routerLink="/saas/uso" routerLinkActive="active" class="nav-link">
            <span class="material-symbols-outlined">data_usage</span>
            <span>Uso da plataforma</span>
          </a>
          <a routerLink="/saas/suporte" routerLinkActive="active" class="nav-link">
            <span class="material-symbols-outlined">support_agent</span>
            <span>Suporte</span>
            <span class="badge">2</span>
          </a>
          <a routerLink="/saas/auditoria" routerLinkActive="active" class="nav-link">
            <span class="material-symbols-outlined">policy</span>
            <span>Auditoria global</span>
          </a>
        </nav>
        <div class="saas-sidebar-footer">
          <span class="muted">admin&#64;tavri.io</span>
          <span class="small">Superadministrador SaaS</span>
        </div>
      </aside>

      <div class="saas-backdrop" *ngIf="sidebarToggle" (click)="sidebarToggle = false"></div>

      <div class="saas-main-wrap">
        <header class="saas-header">
          <button pButton pRipple icon="pi pi-bars" class="p-button-text mobile-toggle" aria-label="Abrir menu" (click)="sidebarToggle = true"></button>
          <h1 class="header-title">Painel Superadministrador SaaS</h1>
          <div class="header-actions">
            <button pButton pRipple icon="pi pi-cog" class="p-button-text" aria-label="Configurações"></button>
            <button pButton pRipple icon="pi pi-user" class="p-button-text" aria-label="Perfil"></button>
          </div>
        </header>

        <main class="saas-main">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
  styles: [`
    .saas-layout { display: flex; min-height: 100vh; background: var(--tavri-color-surface-container-low); }
    .saas-sidebar {
      width: 236px;
      background: #16202B;
      color: #fff;
      display: flex;
      flex-direction: column;
      position: fixed;
      inset: 0 auto 0 0;
      z-index: 50;
    }
    .saas-brand { height: 64px; display: flex; align-items: center; gap: 10px; padding: 0 16px; border-bottom: 1px solid rgba(255,255,255,0.08); }
    .brand-mark { width: 32px; height: 32px; border-radius: 8px; background: #2B3A4A; display: inline-flex; align-items: center; justify-content: center; overflow: hidden; flex-shrink: 0; }
    .brand-mark img { width: 24px; height: auto; }
    .brand-text { display: flex; flex-direction: column; line-height: 1.2; }
    .brand-text strong { font-size: 14px; font-weight: 800; letter-spacing: 0.04em; }
    .brand-text span { font-size: 9px; color: rgba(255,255,255,0.55); }
    .saas-nav { flex: 1; display: flex; flex-direction: column; gap: 2px; padding: 12px 10px; }
    .nav-link {
      display: flex; align-items: center; gap: 10px; padding: 9px 10px; border-radius: var(--border-radius);
      color: rgba(255,255,255,0.72); text-decoration: none; font-size: 12px; font-weight: 500;
      transition: background-color 120ms ease, color 120ms ease;
    }
    .nav-link .material-symbols-outlined { font-size: 18px; }
    .nav-link:hover { color: #fff; background: rgba(255,255,255,0.06); }
    .nav-link.active { color: #fff; background: rgba(100,132,158,0.32); box-shadow: inset 3px 0 0 var(--tavri-color-accent); }
    .badge { margin-left: auto; min-width: 18px; height: 18px; border-radius: 999px; background: var(--tavri-color-accent); color: #2B3A4A; font-size: 10px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; padding: 0 5px; }
    .saas-sidebar-footer { padding: 12px 16px; border-top: 1px solid rgba(255,255,255,0.08); display: flex; flex-direction: column; gap: 1px; font-size: 10px; color: rgba(255,255,255,0.5); }
    .saas-sidebar-footer .muted { color: rgba(255,255,255,0.78); font-size: 11px; }
    .saas-main-wrap { flex: 1; margin-left: 236px; display: flex; flex-direction: column; min-width: 0; min-height: 100vh; }
    .saas-header {
      position: sticky; top: 0; z-index: 30;
      background: var(--surface-card); border-bottom: 1px solid var(--surface-border);
      height: 64px; padding: 0 24px; display: flex; align-items: center; gap: 10px;
    }
    .mobile-toggle { display: none; }
    .header-title { font-family: var(--font-family); font-size: 15px; font-weight: 700; color: var(--text-color); margin: 0; flex: 1; }
    .header-actions { display: flex; gap: 4px; }
    .saas-main { flex: 1; width: 100%; max-width: 1440px; margin: 0 auto; padding: 24px; box-sizing: border-box; }
    .muted { color: var(--text-color-secondary); }
    .small { font-size: 10px; }
    .saas-backdrop { display: none; }
    @media (max-width: 1024px) {
      .saas-sidebar { transform: translateX(-100%); transition: transform 180ms ease; }
      .saas-sidebar.open { transform: translateX(0); }
      .saas-main-wrap { margin-left: 0; }
      .mobile-toggle { display: inline-flex; }
      .saas-backdrop { display: block; position: fixed; inset: 0; background: rgba(15,23,42,0.45); z-index: 49; }
      .saas-main { padding: 16px; }
    }
  `]
})
export class SaasLayoutComponent {
  sidebarToggle = false;
}
