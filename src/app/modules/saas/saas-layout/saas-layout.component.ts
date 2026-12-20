import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Subscription, filter } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-saas-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="saas-layout">
      <aside class="saas-sidebar" [class.open]="sidebarToggle">
        <a routerLink="/saas/dashboard" class="saas-brand" (click)="sidebarToggle = false">
          <span class="brand-mark"><img src="assets/brand/tavri-logo-mark.png" alt=""></span>
          <div class="brand-text">
            <strong>TAVRI SaaS</strong>
            <span>SUPERADMIN</span>
          </div>
        </a>

        <nav class="saas-nav" aria-label="Navegação superadmin">
          <span class="nav-section">Plataforma</span>
          <a routerLink="/saas/dashboard" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" class="nav-link" (click)="sidebarToggle = false">
            <span class="material-symbols-outlined">public</span>
            <span>Visão global &amp; Tenants</span>
          </a>
          <a routerLink="/saas/planos" routerLinkActive="active" class="nav-link" (click)="sidebarToggle = false">
            <span class="material-symbols-outlined">layers</span>
            <span>Planos e assinaturas</span>
          </a>
          <a routerLink="/saas/cobranca" routerLinkActive="active" class="nav-link" (click)="sidebarToggle = false">
            <span class="material-symbols-outlined">payments</span>
            <span>Status de cobrança</span>
          </a>
          <a routerLink="/saas/uso" routerLinkActive="active" class="nav-link" (click)="sidebarToggle = false">
            <span class="material-symbols-outlined">data_usage</span>
            <span>Uso da plataforma</span>
          </a>

          <span class="nav-section">Governança</span>
          <a routerLink="/saas/suporte" routerLinkActive="active" class="nav-link" (click)="sidebarToggle = false">
            <span class="material-symbols-outlined">support_agent</span>
            <span>Suporte</span>
            <span class="badge">2</span>
          </a>
          <a routerLink="/saas/auditoria" routerLinkActive="active" class="nav-link" (click)="sidebarToggle = false">
            <span class="material-symbols-outlined">policy</span>
            <span>Auditoria global</span>
          </a>
        </nav>

        <div class="saas-sidebar-footer">
          <span class="footer-eyebrow">Ambiente isolado</span>
          <span class="footer-text">Dados globais de assinatura separados da operação dos tenants.</span>
        </div>
      </aside>

      <div class="saas-backdrop" *ngIf="sidebarToggle" (click)="sidebarToggle = false"></div>

      <div class="saas-main-wrap">
        <header class="saas-header">
          <button type="button" class="icon-btn mobile-toggle" aria-label="Abrir menu" (click)="sidebarToggle = true">
            <span class="material-symbols-outlined">menu</span>
          </button>

          <nav class="header-breadcrumb" aria-label="Localização">
            <span class="crumb-root">Plataforma SaaS</span>
            <span class="crumb-sep">/</span>
            <span class="crumb-current">{{ pageTitle }}</span>
          </nav>

          <div class="header-meta">
            <span class="api-pill">API 99,98% · BR-East</span>
            <div class="user-menu">
              <button type="button" class="user-menu-btn" aria-label="Menu do usuário" [attr.aria-expanded]="userMenuOpen" (click)="toggleUserMenu()">
                <span class="operator-avatar">SA</span>
                <div class="operator-text">
                  <strong>Operador SaaS</strong>
                  <span>admin&#64;tavri.io</span>
                </div>
                <span class="material-symbols-outlined chevron">expand_more</span>
              </button>

              <div class="user-dropdown" *ngIf="userMenuOpen">
                <div class="dropdown-header">
                  <span class="dropdown-name">Operador SaaS</span>
                  <span class="dropdown-email">admin&#64;tavri.io</span>
                </div>
                <button type="button" class="dropdown-item" (click)="logout()">
                  <span class="material-symbols-outlined">logout</span>
                  Sair da conta
                </button>
              </div>
            </div>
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
    .saas-brand {
      height: 64px;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 0 16px;
      border-bottom: 1px solid rgba(255,255,255,0.08);
      text-decoration: none;
      color: #fff;
    }
    .brand-mark { width: 32px; height: 32px; border-radius: 8px; background: #2B3A4A; display: inline-flex; align-items: center; justify-content: center; overflow: hidden; flex-shrink: 0; }
    .brand-mark img { width: 24px; height: auto; }
    .brand-text { display: flex; flex-direction: column; line-height: 1.2; }
    .brand-text strong { font-size: 14px; font-weight: 800; letter-spacing: 0.04em; }
    .brand-text span { font-size: 9px; color: var(--tavri-color-accent); font-weight: 700; letter-spacing: 0.08em; }
    .saas-nav { flex: 1; display: flex; flex-direction: column; gap: 2px; padding: 12px 10px; overflow-y: auto; }
    .nav-section { padding: 10px 10px 4px; font-size: 9px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: rgba(255,255,255,0.4); }
    .nav-section:not(:first-child) { margin-top: 8px; }
    .nav-link {
      display: flex; align-items: center; gap: 10px; padding: 9px 10px; border-radius: var(--border-radius);
      color: rgba(255,255,255,0.72); text-decoration: none; font-size: 12px; font-weight: 500;
      transition: background-color 120ms ease, color 120ms ease;
    }
    .nav-link .material-symbols-outlined { font-size: 18px; }
    .nav-link:hover { color: #fff; background: rgba(255,255,255,0.06); }
    .nav-link.active { color: #fff; background: rgba(100,132,158,0.32); box-shadow: inset 3px 0 0 var(--tavri-color-accent); }
    .badge { margin-left: auto; min-width: 18px; height: 18px; border-radius: 999px; background: var(--tavri-color-accent); color: #2B3A4A; font-size: 10px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; padding: 0 5px; }
    .saas-sidebar-footer { padding: 12px 16px; border-top: 1px solid rgba(255,255,255,0.08); display: flex; flex-direction: column; gap: 3px; }
    .footer-eyebrow { font-size: 10px; font-weight: 700; color: var(--tavri-color-accent); }
    .footer-text { font-size: 10px; line-height: 1.45; color: rgba(255,255,255,0.5); }
    .saas-main-wrap { flex: 1; margin-left: 236px; display: flex; flex-direction: column; min-width: 0; min-height: 100vh; }
    .saas-header {
      position: sticky; top: 0; z-index: 30;
      background: var(--surface-card); border-bottom: 1px solid var(--surface-border);
      height: 64px; padding: 0 24px; display: flex; align-items: center; gap: 10px;
    }
    .icon-btn {
      width: 36px; height: 36px; border: none; border-radius: 8px; background: transparent;
      color: var(--text-color-secondary); display: inline-flex; align-items: center; justify-content: center; cursor: pointer;
    }
    .icon-btn:hover { background: var(--tavri-color-surface-container); color: var(--text-color); }
    .icon-btn .material-symbols-outlined { font-size: 20px; }
    .mobile-toggle { display: none; }
    .header-breadcrumb { display: flex; align-items: center; gap: 8px; flex: 1; min-width: 0; font-size: 12px; }
    .crumb-root { color: var(--text-color-secondary); white-space: nowrap; }
    .crumb-sep { color: var(--text-color-secondary); opacity: 0.6; }
    .crumb-current { color: var(--text-color); font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .header-meta { display: flex; align-items: center; gap: 14px; flex-shrink: 0; }
    .api-pill {
      display: inline-flex; align-items: center; gap: 6px; padding: 4px 9px; border-radius: 999px;
      background: var(--tavri-success-container); color: var(--tavri-on-success-container);
      font-family: var(--tavri-font-mono); font-size: 10px; font-weight: 500; white-space: nowrap;
    }
    .api-pill::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
    .user-menu { position: relative; }
    .user-menu-btn {
      display: flex; align-items: center; gap: 8px; height: 40px; padding: 0 8px 0 4px;
      border: 1px solid transparent; background: transparent; color: var(--text-color);
      border-radius: var(--border-radius-md); cursor: pointer;
      transition: background-color 120ms ease;
    }
    .user-menu-btn:hover { background: var(--tavri-color-surface-container); }
    .operator-avatar {
      width: 32px; height: 32px; border-radius: 50%; background: var(--tavri-color-primary); color: #fff;
      display: inline-flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; flex-shrink: 0;
    }
    .operator-text { display: flex; flex-direction: column; align-items: flex-start; line-height: 1.25; min-width: 0; }
    .operator-text strong { font-size: 12px; font-weight: 600; color: var(--text-color); white-space: nowrap; }
    .operator-text span { font-size: 11px; color: var(--text-color-secondary); white-space: nowrap; }
    .chevron { font-size: 18px; color: var(--text-color-secondary); }
    .user-dropdown {
      position: absolute; right: 0; top: calc(100% + 8px); width: 230px;
      background: var(--surface-card); border: 1px solid var(--surface-border);
      border-radius: var(--border-radius-lg); box-shadow: 0 12px 32px rgba(15, 23, 42, 0.12);
      padding: 6px; z-index: 50;
    }
    .dropdown-header {
      display: flex; flex-direction: column; gap: 2px; padding: 8px 10px 10px;
      border-bottom: 1px solid var(--surface-border); margin-bottom: 4px;
    }
    .dropdown-name { font-size: 13px; font-weight: 600; color: var(--text-color); }
    .dropdown-email { font-size: 11px; color: var(--text-color-secondary); overflow: hidden; text-overflow: ellipsis; }
    .dropdown-item {
      width: 100%; display: flex; align-items: center; gap: 10px; padding: 9px 10px;
      border: none; background: transparent; border-radius: var(--border-radius); cursor: pointer;
      font-family: var(--font-family); font-size: 12px; font-weight: 500; color: var(--text-color); text-align: left;
    }
    .dropdown-item:hover { background: var(--tavri-error-container); color: var(--tavri-on-error-container); }
    .dropdown-item .material-symbols-outlined { font-size: 18px; }
    .saas-main { flex: 1; width: 100%; max-width: 1440px; margin: 0 auto; padding: 24px; box-sizing: border-box; }
    .saas-backdrop { display: none; }
    @media (max-width: 1100px) {
      .api-pill { display: none; }
    }
    @media (max-width: 900px) {
      .operator-text { display: none; }
    }
    @media (max-width: 1024px) {
      .saas-sidebar { transform: translateX(-100%); transition: transform 180ms ease; }
      .saas-sidebar.open { transform: translateX(0); }
      .saas-main-wrap { margin-left: 0; }
      .mobile-toggle { display: inline-flex; }
      .saas-backdrop { display: block; position: fixed; inset: 0; background: rgba(15,23,42,0.45); z-index: 49; }
      .saas-main { padding: 16px; }
      .saas-header { padding: 0 16px; gap: 6px; }
    }
    @media (max-width: 640px) {
      .header-meta { gap: 8px; }
      .crumb-root, .crumb-sep { display: none; }
    }
  `]
})
export class SaasLayoutComponent implements OnInit, OnDestroy {
  sidebarToggle = false;
  userMenuOpen = false;
  pageTitle = 'Visão global & Tenants';
  private routeSubscription?: Subscription;

  private readonly titles: Record<string, string> = {
    '/saas/dashboard': 'Visão global & Tenants',
    '/saas/planos': 'Planos e assinaturas',
    '/saas/cobranca': 'Status de cobrança',
    '/saas/uso': 'Uso da plataforma',
    '/saas/suporte': 'Suporte',
    '/saas/auditoria': 'Auditoria global'
  };

  constructor(private router: Router, private authService: AuthService) {}

  ngOnInit(): void {
    this.updatePageTitle();
    this.routeSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => this.updatePageTitle());
  }

  ngOnDestroy(): void {
    this.routeSubscription?.unsubscribe();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement | null;
    if (!target?.closest('.user-menu')) {
      this.userMenuOpen = false;
    }
  }

  toggleUserMenu(): void {
    this.userMenuOpen = !this.userMenuOpen;
  }

  logout(): void {
    this.userMenuOpen = false;
    this.sidebarToggle = false;
    this.authService.logout();
  }

  private updatePageTitle(): void {
    const url = this.router.url.split('?')[0].replace(/\/$/, '') || '/saas/dashboard';
    this.pageTitle = this.titles[url] ?? 'Painel Superadministrador SaaS';
  }
}
