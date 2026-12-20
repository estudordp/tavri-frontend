import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-placeholder',
  standalone: true,
  imports: [CommonModule, ButtonModule],
  template: `
    <div class="placeholder-page">
      <div class="placeholder-card">
        <div class="placeholder-icon">
          <span class="material-symbols-outlined">{{ icon }}</span>
        </div>
        <h2 class="placeholder-title">{{ title }}</h2>
        <p class="placeholder-description">{{ description }}</p>
        <button pButton pRipple label="Voltar" icon="pi pi-arrow-left" class="p-button-secondary" (click)="goBack()"></button>
      </div>
    </div>
  `,
  styles: [`
    .placeholder-page {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 60vh;
    }
    .placeholder-card {
      background: var(--surface-card);
      border: 1px solid var(--surface-border);
      border-radius: var(--border-radius-lg);
      padding: var(--tavri-space-xl);
      text-align: center;
      max-width: 480px;
    }
    .placeholder-icon {
      width: 64px;
      height: 64px;
      border-radius: var(--border-radius);
      background: var(--primary-color);
      color: var(--primary-color-text);
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto var(--tavri-space-lg);
    }
    .placeholder-icon .material-symbols-outlined { font-size: 32px; }
    .placeholder-title {
      font-family: var(--font-family);
      font-size: 18px;
      font-weight: 600;
      color: var(--text-color);
      margin: 0 0 var(--tavri-space-md);
    }
    .placeholder-description {
      font-family: var(--font-family);
      font-size: 14px;
      color: var(--text-color-secondary);
      margin: 0 0 var(--tavri-space-xl);
      line-height: 22px;
    }
  `]
})
export class PlaceholderComponent {
  @Input() title = 'Em desenvolvimento';
  @Input() description = 'Esta tela está em construção. Volte em breve!';
  @Input() icon = 'construction';

  goBack() {
    window.history.back();
  }
}