import { Component, ElementRef, EventEmitter, HostListener, Output, ViewChild, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { TenantService } from '../../core/services/tenant.service';
import { TenantSelectorComponent } from '../tenant/tenant-selector.component';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, TenantSelectorComponent],
  template: `
    <header class="global-header" role="banner">
      <div class="header-inner">
        <div class="header-left">
          <button class="icon-btn mobile-menu-btn" type="button" aria-label="Abrir menu" (click)="toggleMobileSidebar()">
            <span class="material-symbols-outlined">menu</span>
          </button>

          <div class="global-search" role="search">
            <span class="material-symbols-outlined search-icon">search</span>
            <input
              #searchInput
              type="search"
              placeholder="Buscar contrato, linha ou placa..."
              aria-label="Busca global"
              [(ngModel)]="searchQuery"
              (keydown)="onSearchKeydown($event)"
            >
            <span class="shortcut-hint">⌘ F</span>
          </div>
        </div>

        <div class="header-right">
          <app-tenant-selector></app-tenant-selector>

          <div class="branch-selector" *ngIf="branches().length > 1">
            <span class="material-symbols-outlined branch-icon">location_on</span>
            <select
              [(ngModel)]="selectedBranch"
              aria-label="Selecionar filial"
              (change)="onBranchChange()"
            >
              <option *ngFor="let branch of branches()" [value]="branch.id">{{ branch.name }}</option>
            </select>
            <span class="material-symbols-outlined select-chevron">expand_more</span>
          </div>

          <button class="header-btn help-btn" type="button" aria-label="Central de ajuda" title="Central de ajuda">
            <span class="material-symbols-outlined">help</span>
            <span class="help-label">Central de ajuda</span>
          </button>

          <button class="icon-btn notifications-btn" type="button" aria-label="Abrir notificações" (click)="toggleNotifications()">
            <span class="material-symbols-outlined">notifications</span>
            <span *ngIf="unreadCount > 0" class="notification-count">{{ unreadCount }}</span>
          </button>

          <div class="user-menu">
            <button class="user-menu-btn" type="button" aria-label="Menu do usuário" (click)="toggleUserMenu()">
              <div class="user-avatar">{{ userInitials() }}</div>
              <div class="user-meta">
                <span class="user-name">{{ userName() }}</span>
                <span class="user-role">{{ userRole() }}</span>
              </div>
              <span class="material-symbols-outlined chevron">expand_more</span>
            </button>

            <div class="user-dropdown" *ngIf="userMenuOpen">
              <div class="dropdown-header">
                <span class="dropdown-name">{{ userName() }}</span>
                <span class="dropdown-email">{{ userEmail() }}</span>
              </div>
              <button class="dropdown-item" type="button" (click)="logout()">
                <span class="material-symbols-outlined">logout</span>
                Sair da conta
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .global-header {
      height: var(--tavri-header-height);
      background-color: var(--tavri-color-surface);
      border-bottom: 1px solid var(--tavri-color-outline-variant);
      position: sticky;
      top: 0;
      z-index: 30;
    }
    .header-inner {
      height: 100%;
      max-width: var(--tavri-content-max-width);
      margin: 0 auto;
      padding: 0 var(--tavri-space-xl);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--tavri-space-lg);
      box-sizing: border-box;
    }
    .header-left, .header-right {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }
    .header-left {
      flex: 1 1 auto;
    }
    .header-right {
      flex: 0 0 auto;
    }

    .icon-btn {
      width: 38px;
      height: 38px;
      border: none;
      background: transparent;
      color: var(--tavri-color-on-surface-variant);
      border-radius: var(--tavri-radius);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      position: relative;
      transition: background-color 120ms ease, color 120ms ease;
    }
    .icon-btn:hover {
      background-color: var(--tavri-color-surface-container);
      color: var(--tavri-color-on-surface);
    }
    .icon-btn .material-symbols-outlined {
      font-size: 20px;
    }
    .mobile-menu-btn {
      display: none;
    }
    @media (max-width: 1024px) {
      .mobile-menu-btn { display: inline-flex; }
      .header-inner { padding: 0 var(--tavri-space-lg); }
    }

    .global-search {
      position: relative;
      flex: 0 1 380px;
      min-width: 200px;
      height: 38px;
    }
    .search-icon {
      position: absolute;
      left: 12px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--tavri-color-on-surface-variant);
      pointer-events: none;
      font-size: 19px;
    }
    .global-search input {
      width: 100%;
      height: 38px;
      box-sizing: border-box;
      padding: 0 56px 0 40px;
      border: 1px solid var(--tavri-color-outline-variant);
      border-radius: var(--tavri-radius-md);
      background-color: var(--tavri-color-surface-container-low);
      color: var(--tavri-color-on-surface);
      font-family: var(--tavri-font-sans);
      font-size: 13px;
      font-weight: 400;
      line-height: 18px;
      outline: none;
      transition: border-color 120ms ease, box-shadow 120ms ease, background-color 120ms ease;
    }
    .global-search input::placeholder {
      color: var(--tavri-color-on-surface-variant);
      opacity: 0.85;
    }
    .global-search input:focus {
      background-color: var(--tavri-color-surface);
      border-color: var(--tavri-color-primary);
      box-shadow: 0 0 0 3px rgba(43, 58, 74, 0.1);
    }
    .global-search input::-webkit-search-cancel-button {
      display: none;
    }
    .shortcut-hint {
      position: absolute;
      right: 10px;
      top: 50%;
      transform: translateY(-50%);
      padding: 2px 6px;
      background-color: var(--tavri-color-surface);
      border: 1px solid var(--tavri-color-outline-variant);
      border-radius: var(--tavri-radius-sm);
      font-family: var(--tavri-font-mono);
      font-size: 10px;
      font-weight: 500;
      line-height: 14px;
      color: var(--tavri-color-on-surface-variant);
      pointer-events: none;
    }
    @media (max-width: 720px) {
      .global-search { display: none; }
    }

    .branch-selector {
      position: relative;
      display: inline-flex;
      align-items: center;
      height: 38px;
      border: 1px solid var(--tavri-color-outline-variant);
      border-radius: var(--tavri-radius-md);
      background-color: var(--tavri-color-surface);
      color: var(--tavri-color-on-surface);
      transition: border-color 120ms ease, box-shadow 120ms ease;
    }
    .branch-selector:hover {
      border-color: var(--tavri-color-outline);
    }
    .branch-selector:focus-within {
      border-color: var(--tavri-color-primary);
      box-shadow: 0 0 0 3px rgba(43, 58, 74, 0.1);
    }
    .branch-icon {
      position: absolute;
      left: 10px;
      font-size: 18px;
      color: var(--tavri-color-on-surface-variant);
      pointer-events: none;
    }
    .branch-selector select {
      appearance: none;
      -webkit-appearance: none;
      height: 100%;
      border: none;
      background: transparent;
      padding: 0 32px 0 34px;
      font-family: var(--tavri-font-sans);
      font-size: 12px;
      font-weight: 500;
      color: var(--tavri-color-on-surface);
      outline: none;
      cursor: pointer;
      max-width: 190px;
      text-overflow: ellipsis;
    }
    .select-chevron {
      position: absolute;
      right: 8px;
      font-size: 18px;
      color: var(--tavri-color-on-surface-variant);
      pointer-events: none;
    }
    @media (max-width: 1100px) {
      .branch-selector { display: none; }
    }

    .header-btn {
      height: 38px;
      padding: 0 10px;
      border: none;
      background: transparent;
      color: var(--tavri-color-on-surface-variant);
      border-radius: var(--tavri-radius);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-family: var(--tavri-font-sans);
      font-size: 12px;
      font-weight: 500;
      white-space: nowrap;
      transition: background-color 120ms ease, color 120ms ease;
    }
    .header-btn:hover {
      color: var(--tavri-color-on-surface);
      background-color: var(--tavri-color-surface-container);
    }
    .help-btn .material-symbols-outlined { font-size: 19px; }
    @media (max-width: 1360px) {
      .help-btn { display: none; }
    }

    .notification-count {
      position: absolute;
      top: 3px;
      right: 2px;
      min-width: 16px;
      height: 16px;
      padding: 0 4px;
      box-sizing: border-box;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background-color: var(--tavri-color-accent);
      color: var(--tavri-color-on-accent);
      border: 2px solid var(--tavri-color-surface);
      border-radius: var(--tavri-radius-full);
      font-family: var(--tavri-font-mono);
      font-size: 9px;
      font-weight: 600;
      line-height: 1;
    }

    .user-menu {
      position: relative;
    }
    .user-menu-btn {
      display: flex;
      align-items: center;
      gap: 10px;
      height: 40px;
      padding: 0 8px 0 4px;
      border: 1px solid transparent;
      background: transparent;
      color: var(--tavri-color-on-surface);
      border-radius: var(--tavri-radius-md);
      cursor: pointer;
      transition: background-color 120ms ease, border-color 120ms ease;
    }
    .user-menu-btn:hover {
      background-color: var(--tavri-color-surface-container);
    }
    .user-avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background-color: var(--tavri-color-primary);
      color: var(--tavri-color-on-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: var(--tavri-font-sans);
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.02em;
      flex-shrink: 0;
    }
    .user-meta {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      line-height: 1.2;
      min-width: 0;
    }
    .user-name {
      font-family: var(--tavri-font-sans);
      font-size: 12px;
      font-weight: 600;
      color: var(--tavri-color-on-surface);
      white-space: nowrap;
      max-width: 170px;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .user-role {
      font-family: var(--tavri-font-sans);
      font-size: 10px;
      font-weight: 500;
      color: var(--tavri-color-on-surface-variant);
      white-space: nowrap;
    }
    .chevron {
      font-size: 18px;
      color: var(--tavri-color-on-surface-variant);
    }
    @media (max-width: 900px) {
      .user-meta { display: none; }
    }

    .user-dropdown {
      position: absolute;
      right: 0;
      top: calc(100% + 8px);
      width: 230px;
      background-color: var(--tavri-color-surface);
      border: 1px solid var(--tavri-color-outline-variant);
      border-radius: var(--tavri-radius-lg);
      box-shadow: 0 12px 32px rgba(15, 23, 42, 0.12);
      padding: 6px;
      z-index: 50;
    }
    .dropdown-header {
      display: flex;
      flex-direction: column;
      gap: 2px;
      padding: 8px 10px 10px;
      border-bottom: 1px solid var(--tavri-color-outline-variant);
      margin-bottom: 4px;
    }
    .dropdown-name {
      font-size: 13px;
      font-weight: 600;
      color: var(--tavri-color-on-surface);
    }
    .dropdown-email {
      font-size: 11px;
      color: var(--tavri-color-on-surface-variant);
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .dropdown-item {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 9px 10px;
      border: none;
      background: transparent;
      border-radius: var(--tavri-radius);
      cursor: pointer;
      font-family: var(--tavri-font-sans);
      font-size: 12px;
      font-weight: 500;
      color: var(--tavri-color-on-surface);
      text-align: left;
    }
    .dropdown-item:hover {
      background-color: var(--tavri-color-error-container);
      color: var(--tavri-color-on-error-container);
    }
    .dropdown-item .material-symbols-outlined {
      font-size: 18px;
    }
  `]
})
export class HeaderComponent {
  @Output() toggleSidebar = new EventEmitter<void>();
  @ViewChild('searchInput') searchInput?: ElementRef<HTMLInputElement>;

  private authService = inject(AuthService);
  private tenantService = inject(TenantService);

  searchQuery = '';
  selectedBranch = 'all';
  unreadCount = 4;
  userMenuOpen = false;

  userName = computed(() => this.authService.user()?.name ?? 'Usuário');
  userEmail = computed(() => this.authService.user()?.email ?? '');
  userRole = computed(() => (this.authService.isOwner() ? 'Proprietário' : 'Administrador'));
  userInitials = computed(() => {
    const name = this.userName();
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0]?.toUpperCase() ?? '')
      .join('');
  });

  branches = computed(() => {
    const tenantBranches = this.tenantService.tenantBranches();
    return [
      { id: 'all', name: `Todas as filiais (${tenantBranches.length})` },
      ...tenantBranches.map(branch => ({ id: branch.id, name: branch.name }))
    ];
  });

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement | null;
    if (!target?.closest('.user-menu')) {
      this.userMenuOpen = false;
    }
  }

  onSearchKeydown(event: KeyboardEvent) {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'f') {
      event.preventDefault();
      this.searchInput?.nativeElement.focus();
    }
  }

  onBranchChange() {
    this.tenantService.setBranch(this.selectedBranch);
  }

  toggleMobileSidebar() {
    this.toggleSidebar.emit();
  }

  toggleNotifications() {
    // open notifications panel
  }

  toggleUserMenu() {
    this.userMenuOpen = !this.userMenuOpen;
  }

  logout() {
    this.userMenuOpen = false;
    this.authService.logout();
  }
}
