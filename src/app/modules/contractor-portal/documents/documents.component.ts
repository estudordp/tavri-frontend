import { Component } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-portal-documents',
  standalone: true,
  imports: [CommonModule, CardModule, TableModule, ButtonModule, DatePipe],
  template: `
    <section class="page-header">
      <h1 class="page-title">Documentos</h1>
      <div class="header-actions">
        <button pButton pRipple label="Upload" icon="pi pi-upload" class="p-button-primary"></button>
      </div>
    </section>

    <article class="card-container">
      <h2 class="card-title">Documentos empresariais</h2>
      <p-table [value]="documents" [paginator]="true" [rows]="10">
        <ng-template pTemplate="header">
          <tr>
            <th>Nome</th>
            <th>Tipo</th>
            <th>Data upload</th>
            <th class="text-center">Ações</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-doc>
          <tr>
            <td>{{ doc.name }}</td>
            <td>{{ doc.type }}</td>
            <td>{{ doc.uploadDate | date: 'dd/MM/yyyy' }}</td>
            <td class="text-center">
              <button pButton pRipple icon="pi pi-download" class="p-button-text p-button-sm"></button>
            </td>
          </tr>
        </ng-template>
      </p-table>
    </article>
  `,
  styles: [`
    .card-container { background: var(--surface-card); border-radius: var(--border-radius-lg); padding: var(--tavri-space-lg); }
    .card-title { font-family: var(--font-family); font-size: 18px; font-weight: 600; color: var(--text-color); margin: 0 0 var(--tavri-space-lg); }
  `]
})
export class PortalDocumentsComponent {
  documents = [
    { name: 'Contrato de Locação - 2024.pdf', type: 'Contrato', uploadDate: new Date('2024-01-15') },
    { name: 'Certidão de Regularidade - Transporte.pdf', type: 'Certidão', uploadDate: new Date('2024-02-20') },
    { name: 'Guia de Segurança Viagem.docx', type: 'Manual', uploadDate: new Date('2024-03-01') }
  ];
}