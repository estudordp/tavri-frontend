import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-driver-app',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="driver-app">
      <div class="driver-safety">
        <span class="material-symbols-outlined">local_parking</span>
        <span>Opere o aplicativo apenas com o veículo parado e em local seguro.</span>
      </div>
      <main class="driver-main">
        <router-outlet></router-outlet>
      </main>

      <nav class="driver-nav" aria-label="Navegação do motorista">
        <a routerLink="/motorista/viagem-atual" routerLinkActive="active" class="nav-item">
          <span class="material-symbols-outlined">directions_bus</span>
          <span>Viagem atual</span>
        </a>
        <a routerLink="/motorista/viagens" routerLinkActive="active" class="nav-item">
          <span class="material-symbols-outlined">list_alt</span>
          <span>Minhas viagens</span>
        </a>
        <a routerLink="/motorista/embarque" routerLinkActive="active" class="nav-item">
          <span class="material-symbols-outlined">groups</span>
          <span>Embarque</span>
        </a>
        <a routerLink="/motorista/perfil" routerLinkActive="active" class="nav-item">
          <span class="material-symbols-outlined">person</span>
          <span>Perfil</span>
        </a>
      </nav>
    </div>
  `,
  styles: [`
    .driver-app { display: flex; flex-direction: column; min-height: 100vh; background: var(--tavri-color-surface-container-low); }
    .driver-safety {
      display: flex; align-items: center; justify-content: center; gap: 8px;
      padding: 10px 14px; background: #2B3A4A; color: #fff;
      font-family: var(--font-family); font-size: 11px; font-weight: 600; text-align: center;
    }
    .driver-safety .material-symbols-outlined { font-size: 17px; color: #F5A623; }
    .driver-main { flex: 1; width: 100%; max-width: 560px; margin: 0 auto; padding: 18px 16px 90px; box-sizing: border-box; }
    .driver-nav {
      position: fixed; left: 0; right: 0; bottom: 0; z-index: 40;
      display: flex; background: var(--surface-card);
      border-top: 1px solid var(--surface-border);
      padding: 6px 8px calc(6px + env(safe-area-inset-bottom));
    }
    .nav-item {
      flex: 1; display: flex; flex-direction: column; align-items: center; gap: 2px;
      padding: 6px 4px; border-radius: var(--border-radius); text-decoration: none;
      color: var(--text-color-secondary); font-family: var(--font-family); font-size: 10px; font-weight: 600;
    }
    .nav-item .material-symbols-outlined { font-size: 21px; }
    .nav-item.active { color: var(--tavri-color-primary); background: #EEF3F7; }
    @media (min-width: 700px) {
      .driver-nav { max-width: 560px; margin: 0 auto; border: 1px solid var(--surface-border); border-bottom: none; border-radius: var(--border-radius-lg) var(--border-radius-lg) 0 0; }
    }
  `]
})
export class DriverAppComponent {}
