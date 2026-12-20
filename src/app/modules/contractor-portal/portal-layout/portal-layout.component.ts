import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-portal-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, ButtonModule],
  template: `
    <div class="portal-layout">
      <header class="portal-header">
        <div class="portal-brand">
          <span class="brand-mark"><img src="assets/brand/tavri-logo-mark.png" alt=""></span>
          <div class="brand-text">
            <strong>TAVRI</strong>
            <span>Portal da Empresa Contratante</span>
          </div>
        </div>
        <div class="header-actions">
          <span class="company-chip">
            <span class="material-symbols-outlined">verified_user</span>
            Acesso exclusivo da empresa
          </span>
          <button pButton pRipple label="Sair" icon="pi pi-sign-out" class="p-button-text p-button-sm" (click)="logout()"></button>
        </div>
      </header>
      <main class="portal-main">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    .portal-layout { display: flex; flex-direction: column; min-height: 100vh; background: var(--tavri-color-surface-container-low); }
    .portal-header {
      background: var(--surface-card);
      border-bottom: 1px solid var(--surface-border);
      padding: 12px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      position: sticky;
      top: 0;
      z-index: 30;
    }
    .portal-brand { display: flex; align-items: center; gap: 10px; }
    .brand-mark { width: 34px; height: 34px; border-radius: 9px; background: #2B3A4A; display: inline-flex; align-items: center; justify-content: center; overflow: hidden; }
    .brand-mark img { width: 26px; height: auto; }
    .brand-text { display: flex; flex-direction: column; line-height: 1.2; }
    .brand-text strong { font-size: 15px; font-weight: 800; letter-spacing: 0.04em; color: var(--tavri-color-primary); }
    .brand-text span { font-size: 10px; color: var(--text-color-secondary); }
    .header-actions { display: flex; align-items: center; gap: 10px; }
    .company-chip { display: inline-flex; align-items: center; gap: 5px; padding: 5px 10px; border-radius: var(--border-radius-full); background: var(--tavri-success-container); color: var(--tavri-on-success-container); font-size: 11px; font-weight: 600; }
    .company-chip .material-symbols-outlined { font-size: 15px; }
    .portal-main { flex: 1; width: 100%; max-width: 1440px; margin: 0 auto; padding: 24px; box-sizing: border-box; }
    @media (max-width: 700px) {
      .company-chip { display: none; }
      .portal-main { padding: 16px; }
    }
  `]
})
export class PortalLayoutComponent {
  constructor(private auth: AuthService) {}

  logout() {
    this.auth.logout();
  }
}
