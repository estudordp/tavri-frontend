import { Component } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { TagSeverity } from '../../../core/models/ui';

interface PortalTrip {
  datetime: Date;
  origin: string;
  destination: string;
  value: number;
  status: string;
  statusTag: TagSeverity;
}

@Component({
  selector: 'app-portal-trips',
  standalone: true,
  imports: [CommonModule, CardModule, TableModule, ButtonModule, TagModule, CurrencyPipe, DatePipe],
  template: `
    <section class="page-header">
      <h1 class="page-title">Minhas viagens</h1>
    </section>

    <article class="card-container">
      <h2 class="card-title">Viagens cadastradas</h2>
      <p-table [value]="trips" [paginator]="true" [rows]="10">
        <ng-template pTemplate="header">
          <tr>
            <th>Data/hora</th>
            <th>Origem</th>
            <th>Destino</th>
            <th>Valor previsto</th>
            <th>Status</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-trip>
          <tr>
            <td>{{ trip.datetime | date: 'dd/MM/yyyy HH:mm' }}</td>
            <td>{{ trip.origin }}</td>
            <td>{{ trip.destination }}</td>
            <td>{{ trip.value | currency: 'BRL' }}</td>
            <td>
              <p-tag [value]="trip.status" [severity]="trip.statusTag"></p-tag>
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
export class PortalTripsComponent {
  trips: PortalTrip[] = [
    { datetime: new Date('2024-03-15T08:00:00'), origin: 'São Paulo', destination: 'Rio de Janeiro', value: 250, status: 'Confirmada', statusTag: 'success' },
    { datetime: new Date('2024-03-18T14:00:00'), origin: 'Belo Horizonte', destination: 'Brasília', value: 180, status: 'Em análise', statusTag: 'warn' },
    { datetime: new Date('2024-03-20T06:30:00'), origin: 'Curitiba', destination: 'São Paulo', value: 120, status: 'Programada', statusTag: 'info' }
  ];
}