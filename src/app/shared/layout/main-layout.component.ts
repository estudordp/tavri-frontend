import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { HeaderComponent } from '../header/header.component';
import { NavigationMenuComponent } from '../navigation/navigation-menu.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, SidebarComponent, HeaderComponent, NavigationMenuComponent],
  template: `
    <div class="tavri-app">
      <app-sidebar
        [collapsed]="sidebarCollapsed()"
        [mobileOpen]="mobileOpen()"
        (onCollapse)="toggleSidebar()"
        (onNavigate)="mobileOpen.set(false)"
      ></app-sidebar>
      <div class="sidebar-backdrop" *ngIf="mobileOpen()" (click)="mobileOpen.set(false)"></div>
      <div class="main-wrapper" [class.sidebar-collapsed]="sidebarCollapsed()">
        <app-header (toggleSidebar)="toggleSidebar()"></app-header>
        <main class="main-content">
          <app-navigation-menu></app-navigation-menu>
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
  styles: [`
    .tavri-app {
      min-height: 100vh;
      background-color: var(--tavri-color-surface-container-low);
    }
    .main-wrapper {
      margin-left: var(--tavri-sidebar-width);
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      min-width: 0;
      transition: margin-left var(--tavri-duration-normal) var(--tavri-ease-standard);
    }
    .main-wrapper.sidebar-collapsed {
      margin-left: var(--tavri-sidebar-width-collapsed);
    }
    .main-content {
      flex: 1;
      width: 100%;
      max-width: var(--tavri-content-max-width);
      margin: 0 auto;
      padding: var(--tavri-space-xl) var(--tavri-space-xl) 48px;
    }
    .sidebar-backdrop {
      display: none;
    }
    @media (max-width: 1024px) {
      .main-wrapper,
      .main-wrapper.sidebar-collapsed {
        margin-left: 0;
      }
      .main-content {
        padding: var(--tavri-space-lg);
      }
      .sidebar-backdrop {
        display: block;
        position: fixed;
        inset: 0;
        background-color: rgba(15, 23, 42, 0.45);
        z-index: 39;
      }
    }
  `]
})
export class MainLayoutComponent {
  sidebarCollapsed = signal(false);
  mobileOpen = signal(false);

  toggleSidebar() {
    if (typeof window !== 'undefined' && window.innerWidth <= 1024) {
      this.mobileOpen.update(value => !value);
    } else {
      this.sidebarCollapsed.update(value => !value);
    }
  }
}
