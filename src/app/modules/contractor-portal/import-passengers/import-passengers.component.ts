import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-portal-import-passengers',
  standalone: true,
  imports: [CommonModule, CardModule, ButtonModule],
  template: `
    <section class="page-header">
      <h1 class="page-title">Importar passageiros</h1>
    </section>

    <article class="card-container">
      <h2 class="card-title">Carregar arquivo CSV</h2>
      <div class="upload-area">
        <i class="pi pi-upload upload-icon"></i>
        <p class="upload-text">Arraste o arquivo CSV aqui ou clique para selecionar</p>
        <input type="file" accept=".csv" class="upload-input" />
        <button pButton pRipple label="Importar" class="p-button-primary"></button>
      </div>
    </article>
  `,
  styles: [`
    .card-container { background: var(--surface-card); border-radius: var(--border-radius-lg); padding: var(--tavri-space-lg); }
    .card-title { font-family: var(--font-family); font-size: 18px; font-weight: 600; color: var(--text-color); margin: 0 0 var(--tavri-space-lg); }
    .upload-area {
      border: 2px dashed var(--surface-border);
      border-radius: var(--border-radius-lg);
      padding: var(--tavri-space-xl);
      text-align: center;
      background: var(--surface);
    }
    .upload-icon { font-size: 48px; color: var(--text-color-secondary); }
    .upload-text { font-family: var(--font-family); font-size: 14px; color: var(--text-color-secondary); margin: var(--tavri-space-md) 0; }
    .upload-input { display: none; }
  `]
})
export class PortalImportPassengersComponent {}