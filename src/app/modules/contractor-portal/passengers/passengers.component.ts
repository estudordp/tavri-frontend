import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { TagSeverity } from '../../../core/models/ui';

interface PortalPassenger {
  name: string;
  department: string;
  vehicle: string;
  status: string;
  statusTag: TagSeverity;
}

@Component({
  selector: 'app-portal-passengers',
  standalone: true,
  imports: [CommonModule, CardModule, TableModule, ButtonModule, TagModule],
  template: `
    <section class="page-header">
      <h1 class="page-title">Passageiros</h1>
      <div class="header-actions">
        <button pButton pRipple label="Adicionar" icon="pi pi-plus" class="p-button-primary"></button>
      </div>
    </section>

    <article class="card-container">
      <h2 class="card-title">Passageiros da empresa</h2>
      <p-table [value]="passengers" [paginator]="true" [rows]="10">
        <ng-template pTemplate="header">
          <tr>
            <th>Nome</th>
            <th>Departamento</th>
            <th>Veículo preferido</th>
            <th>Status</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-passenger>
          <tr>
            <td>{{ passenger.name }}</td>
            <td>{{ passenger.department }}</td>
            <td>{{ passenger.vehicle }}</td>
            <td>
              <p-tag [value]="passenger.status" [severity]="passenger.statusTag"></p-tag>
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
export class PortalPassengersComponent {
  passengers: PortalPassenger[] = [
    { name: 'João Silva', department: 'Administração', vehicle: 'Executivo', status: 'Ativo', statusTag: 'success' },
    { name: 'Maria Souza', department: 'Contabilidade', vehicle: 'Padrão', status: 'Ativo', statusTag: 'success' },
    { name: 'Pedro Costa', department: 'TI', vehicle: 'Executivo', status: 'Ativo', statusTag: 'success' },
    { name: 'Ana Lima', department: 'Vendas', vehicle: 'Padrão', status: 'Ativo', statusTag: 'success' }
  ];
}