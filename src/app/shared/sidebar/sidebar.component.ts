import { Component, EventEmitter, Input, OnInit, Output, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { TenantService } from '../../core/services/tenant.service';

interface NavItem {
  label: string;
  icon?: string;
  route?: string;
  children?: NavItem[];
  badge?: number;
  active?: boolean;
  expanded?: boolean;
  isSection?: boolean;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <aside class="sidebar" [class.collapsed]="collapsed" [class.mobile-open]="mobileOpen" aria-label="Navegação principal">
      <div class="sidebar-header">
        <a routerLink="/dashboard" class="brand" aria-label="TAVRI - Início">
          <img *ngIf="!collapsed" src="assets/brand/tavri-logo-horizontal.png" alt="TAVRI" class="brand-logo">
          <img *ngIf="collapsed" src="assets/brand/tavri-logo-mark.png" alt="TAVRI" class="brand-logo-mark">
        </a>
        <button
          class="collapse-btn"
          type="button"
          (click)="onCollapse.emit()"
          [attr.aria-label]="collapsed ? 'Expandir menu lateral' : 'Recolher menu lateral'"
        >
          <span class="material-symbols-outlined">{{ collapsed ? 'chevron_right' : 'chevron_left' }}</span>
        </button>
      </div>
      <nav class="sidebar-nav">
        <ng-container *ngFor="let group of navigationGroups">
          <div *ngIf="group.isSection" class="nav-section">{{ group.label }}</div>
          <ng-container *ngIf="!group.isSection">
            <ng-container *ngIf="group.children; else singleItem">
              <button class="nav-group-toggle" (click)="toggleGroup(group)" [attr.aria-expanded]="group.expanded">
                <span class="nav-item">
                  <span class="material-symbols-outlined">{{ group.icon }}</span>
                  <span *ngIf="!collapsed" class="nav-label">{{ group.label }}</span>
                </span>
                <span *ngIf="!collapsed" class="material-symbols-outlined chevron">{{ group.expanded ? 'expand_less' : 'expand_more' }}</span>
              </button>
              <ul class="submenu" *ngIf="group.expanded && !collapsed">
                <li *ngFor="let item of group.children">
                  <a [routerLink]="item.route" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" class="submenu-item" (click)="onNavigate.emit()">
                    <span class="material-symbols-outlined">{{ item.icon }}</span>
                    <span class="nav-label">{{ item.label }}</span>
                    <span *ngIf="item.badge" class="badge numeric">{{ item.badge }}</span>
                  </a>
                </li>
              </ul>
            </ng-container>
            <ng-template #singleItem>
              <a *ngIf="!collapsed || group.route" [routerLink]="group.route" routerLinkActive="active" class="nav-item nav-link" [class.active]="group.active" (click)="onNavigate.emit()">
                <span class="material-symbols-outlined">{{ group.icon }}</span>
                <span *ngIf="!collapsed" class="nav-label">{{ group.label }}</span>
                <span *ngIf="group.badge" class="badge numeric">{{ group.badge }}</span>
              </a>
            </ng-template>
          </ng-container>
        </ng-container>
      </nav>
      <div class="sidebar-footer" *ngIf="!collapsed && currentTenant() as tenant">
        <button class="tenant-switcher" type="button">
          <span class="tenant-avatar">{{ tenantInitial() }}</span>
          <div class="tenant-info">
            <span class="tenant-name">{{ tenant.name }}</span>
            <span class="tenant-plan">Plano {{ tenant.plan }}</span>
          </div>
          <span class="material-symbols-outlined">unfold_more</span>
        </button>
      </div>
    </aside>
  `,
  styles: [`
    .sidebar {
      width: var(--tavri-sidebar-width);
      height: 100vh;
      background-color: var(--tavri-color-primary);
      color: var(--tavri-color-on-primary);
      display: flex;
      flex-direction: column;
      border-right: 1px solid rgba(255, 255, 255, 0.06);
      transition: width var(--tavri-duration-normal) var(--tavri-ease-standard);
      position: fixed;
      left: 0;
      top: 0;
      z-index: 40;
    }
    .sidebar.collapsed {
      width: var(--tavri-sidebar-width-collapsed);
    }
    .sidebar.collapsed .brand {
      justify-content: center;
    }
    .sidebar.collapsed .sidebar-header {
      padding: 0 12px;
    }
    .sidebar.collapsed .sidebar-nav {
      padding: 12px 10px;
    }
    .sidebar.collapsed .nav-section {
      display: none;
    }
    .sidebar.collapsed .badge {
      display: none;
    }
    .sidebar.collapsed .nav-link,
    .sidebar.collapsed .nav-group-toggle {
      justify-content: center;
      padding: 10px 8px;
    }
    .sidebar.collapsed .nav-item {
      justify-content: center;
      gap: 0;
    }
    @media (max-width: 1024px) {
      .sidebar {
        width: var(--tavri-sidebar-width);
        transform: translateX(-100%);
        transition: transform var(--tavri-duration-normal) var(--tavri-ease-standard);
        box-shadow: 12px 0 32px rgba(15, 23, 42, 0.24);
      }
      .sidebar.mobile-open {
        transform: translateX(0);
      }
      .sidebar.collapsed {
        width: var(--tavri-sidebar-width);
      }
      .sidebar.collapsed .brand {
        justify-content: flex-start;
      }
      .sidebar.collapsed .sidebar-nav {
        padding: 12px 12px;
      }
      .sidebar.collapsed .nav-section {
        display: block;
      }
      .sidebar.collapsed .badge {
        display: inline-flex;
      }
      .sidebar.collapsed .nav-link,
      .sidebar.collapsed .nav-group-toggle {
        justify-content: flex-start;
        padding: 9px 12px;
      }
      .sidebar.collapsed .nav-item {
        justify-content: flex-start;
        gap: 12px;
      }
      .sidebar.collapsed .brand-logo {
        display: block;
      }
      .sidebar.collapsed .brand-logo-mark {
        display: none;
      }
      .collapse-btn {
        display: none;
      }
    }
    .sidebar-header {
      height: var(--tavri-header-height);
      display: flex;
      align-items: center;
      justify-content: flex-start;
      padding: 0 18px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      position: relative;
      box-sizing: border-box;
    }
    .brand {
      display: flex;
      align-items: center;
      justify-content: flex-start;
      color: var(--tavri-color-on-primary);
      text-decoration: none;
      min-width: 0;
      width: 100%;
    }
    .brand-logo {
      display: block;
      width: 132px;
      height: auto;
      max-width: 100%;
      object-fit: contain;
    }
    .brand-logo-mark {
      display: block;
      width: 36px;
      height: auto;
      object-fit: contain;
    }
    .collapse-btn {
      position: absolute;
      right: -12px;
      top: 20px;
      width: 24px;
      height: 24px;
      border: 1px solid var(--tavri-color-outline-variant);
      background-color: #FFFFFF;
      color: var(--tavri-color-primary);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      z-index: 45;
      box-shadow: 0 2px 8px rgba(15, 23, 42, 0.16);
      transition: background-color 120ms ease, transform 120ms ease;
      padding: 0;
    }
    .collapse-btn .material-symbols-outlined {
      font-size: 16px;
    }
    .collapse-btn:hover {
      background-color: var(--tavri-color-surface-container);
      transform: scale(1.05);
    }
    .sidebar-nav {
      flex: 1;
      padding: 12px 12px;
      overflow-y: auto;
      overflow-x: hidden;
      display: flex;
      flex-direction: column;
      gap: 2px;
      position: relative;
      /* Scrollbar só aparece ao passar o mouse / rolar */
      scrollbar-width: thin;
      scrollbar-color: transparent transparent;
      scrollbar-gutter: stable;
    }
    .sidebar-nav:hover,
    .sidebar-nav:focus-within {
      scrollbar-color: rgba(255, 255, 255, 0.28) transparent;
    }
    .sidebar-nav::-webkit-scrollbar {
      width: 6px;
    }
    .sidebar-nav::-webkit-scrollbar-track {
      background: transparent;
    }
    .sidebar-nav::-webkit-scrollbar-thumb {
      background-color: transparent;
      border-radius: 999px;
    }
    .sidebar-nav:hover::-webkit-scrollbar-thumb,
    .sidebar-nav:focus-within::-webkit-scrollbar-thumb {
      background-color: rgba(255, 255, 255, 0.28);
    }
    .sidebar-nav::-webkit-scrollbar-thumb:hover {
      background-color: rgba(255, 255, 255, 0.42);
    }
    .sidebar-nav::-webkit-scrollbar-button {
      display: none;
      width: 0;
      height: 0;
    }
    .sidebar-nav::-webkit-scrollbar-corner {
      background: transparent;
    }
    .nav-section {
      font-family: var(--tavri-font-sans);
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: rgba(255, 255, 255, 0.45);
      padding: 18px 12px 6px;
    }
    .nav-group-toggle {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--tavri-space-md);
      padding: 9px 12px;
      border: none;
      background: transparent;
      color: rgba(255, 255, 255, 0.74);
      border-radius: var(--tavri-radius);
      cursor: pointer;
      transition: color var(--tavri-duration-fast), background-color var(--tavri-duration-fast);
    }
    .nav-group-toggle:hover {
      color: #FFFFFF;
      background-color: rgba(255, 255, 255, 0.06);
    }
    .nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .nav-link {
      padding: 9px 12px;
      border-radius: var(--tavri-radius);
      color: rgba(255, 255, 255, 0.74);
      text-decoration: none;
      transition: color var(--tavri-duration-fast), background-color var(--tavri-duration-fast);
    }
    .nav-link:hover, .nav-link.active {
      color: #FFFFFF;
      background-color: rgba(100, 132, 158, 0.24);
    }
    .nav-link.active {
      color: #FFFFFF;
      box-shadow: inset 3px 0 0 var(--tavri-color-accent);
    }
    .nav-link.active .material-symbols-outlined {
      color: var(--tavri-color-accent);
    }
    .nav-label {
      font-family: var(--tavri-font-sans);
      font-size: 13px;
      font-weight: 500;
      line-height: 20px;
      white-space: nowrap;
    }
    .chevron {
      font-size: 18px;
      flex-shrink: 0;
    }
    .submenu {
      list-style: none;
      padding: 2px 0 6px 34px;
      margin: 0;
    }
    .submenu-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 6px 10px;
      color: rgba(255, 255, 255, 0.64);
      text-decoration: none;
      border-radius: var(--tavri-radius-sm);
      font-family: var(--tavri-font-sans);
      font-size: 12px;
      font-weight: 500;
      line-height: 18px;
      transition: color var(--tavri-duration-fast), background-color var(--tavri-duration-fast);
    }
    .submenu-item .material-symbols-outlined {
      font-size: 16px;
    }
    .submenu-item:hover {
      color: #FFFFFF;
      background-color: rgba(255, 255, 255, 0.06);
    }
    .submenu-item.active {
      color: var(--tavri-color-accent);
      font-weight: 500;
    }
    .badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 24px;
      height: 24px;
      padding: 0 var(--tavri-space-sm);
      background-color: var(--tavri-color-accent);
      color: var(--tavri-color-on-accent);
      border-radius: var(--tavri-radius-full);
      font-family: var(--tavri-font-mono);
      font-size: 12px;
      font-weight: 500;
      line-height: 16px;
      letter-spacing: 0.1px;
      margin-left: auto;
    }
    .sidebar-footer {
      padding: 12px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
    }
    .nav-group-toggle .material-symbols-outlined,
    .nav-link .material-symbols-outlined {
      font-size: 19px;
    }
    .tenant-switcher {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--tavri-space-sm);
      padding: var(--tavri-space-xs) var(--tavri-space-sm);
      border: none;
      background: transparent;
      color: rgba(255,255,255,0.8);
      border-radius: var(--tavri-radius);
      cursor: pointer;
      transition: background-color var(--tavri-duration-fast);
    }
    .tenant-switcher:hover {
      background-color: rgba(255, 255, 255, 0.06);
    }
    .tenant-avatar {
      width: 28px;
      height: 28px;
      background-color: var(--tavri-color-accent);
      color: var(--tavri-color-on-accent);
      border-radius: var(--tavri-radius);
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: var(--tavri-font-sans);
      font-size: 12px;
      font-weight: 500;
    }
    .tenant-info {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }
    .tenant-name {
      font-family: var(--tavri-font-sans);
      font-size: 12px;
      font-weight: 500;
      line-height: 16px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .tenant-plan {
      font-family: var(--tavri-font-sans);
      font-size: 11px;
      line-height: 14px;
      color: rgba(255,255,255,0.6);
    }
  `]
})
export class SidebarComponent implements OnInit {
  @Input() collapsed = false;
  @Input() mobileOpen = false;
  @Output() onCollapse = new EventEmitter<void>();
  @Output() onNavigate = new EventEmitter<void>();

  private tenantService = inject(TenantService);
  private router = inject(Router);
  currentTenant = computed(() => this.tenantService.currentTenant());
  tenantInitial = computed(() => this.currentTenant()?.name?.charAt(0).toUpperCase() ?? 'T');

  navigationGroups: NavItem[] = [
    { label: 'Visão geral', icon: 'pie_chart', route: '/dashboard' },
    {
      label: 'Comercial',
      icon: 'business_center',
      expanded: false,
      children: [
        { label: 'CRM', icon: 'dashboard', route: '/comercial/crm' },
        { label: 'Empresas', icon: 'business', route: '/comercial/empresas' },
        { label: 'Oportunidades', icon: 'trending_up', route: '/comercial/oportunidades' },
        { label: 'Propostas', icon: 'description', route: '/comercial/propostas' }
      ]
    },
    { label: 'Contratos', icon: 'description', route: '/contratos' },
    { label: 'Operação', isSection: true },
    {
      label: 'Operações',
      icon: 'route',
      expanded: false,
      children: [
        { label: 'Painel operacional', icon: 'dashboard', route: '/operacional' },
        { label: 'Passageiros', icon: 'people', route: '/passageiros' },
        { label: 'Linhas e itinerários', icon: 'map', route: '/linhas' },
        { label: 'Programação', icon: 'directions_bus', route: '/viagens' },
        { label: 'Ocorrências', icon: 'warning', route: '/ocorrencias', badge: 4 }
      ]
    },
    {
      label: 'Frota',
      icon: 'airport_shuttle',
      expanded: false,
      children: [
        { label: 'Veículos', icon: 'directions_bus', route: '/veiculos' },
        { label: 'Manutenções', icon: 'build', route: '/manutencoes' },
        { label: 'Documentos', icon: 'folder', route: '/documentos' }
      ]
    },
    {
      label: 'Pessoas',
      icon: 'group',
      expanded: false,
      children: [
        { label: 'Motoristas', icon: 'person', route: '/motoristas' },
        { label: 'Escalas', icon: 'event', route: '/escalas' },
        { label: 'Usuários e permissões', icon: 'admin_panel_settings', route: '/usuarios' }
      ]
    },
    {
      label: 'Financeiro',
      icon: 'payments',
      expanded: false,
      children: [
        { label: 'Visão financeira', icon: 'analytics', route: '/financeiro' },
        { label: 'Medições', icon: 'calculate', route: '/financeiro/medicoes' },
        { label: 'Contas a receber', icon: 'account_balance', route: '/financeiro/receber' },
        { label: 'Contas a pagar', icon: 'payments', route: '/financeiro/pagar' },
        { label: 'Despesas', icon: 'receipt', route: '/financeiro/despesas' }
      ]
    },
    { label: 'Gestão', isSection: true },
    { label: 'Relatórios', icon: 'bar_chart', route: '/relatorios' },
    { label: 'Documentos', icon: 'folder_open', route: '/documentos' },
    { label: 'Notificações', icon: 'notifications', route: '/notificacoes', badge: 4 },
    { label: 'Configurações', icon: 'settings', route: '/configuracoes' }
  ];

  ngOnInit() {
    const url = this.router.url;
    for (const group of this.navigationGroups) {
      if (group.children?.some(item => item.route && url.startsWith(item.route))) {
        group.expanded = true;
      }
    }
  }

  toggleGroup(group: NavItem) {
    group.expanded = !group.expanded;
  }
}
