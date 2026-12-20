import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';

@Component({
  selector: 'app-driver-trips',
  standalone: true,
  imports: [CommonModule, CardModule, ButtonModule, TagModule, RouterLink],
  template: `
    <section class="page-header">
      <h1 class="page-title">Minhas viagens</h1>
      <p class="page-subtitle">Escala de hoje (19/12/2026)</p>
    </section>

    <div class="trips-list">
      @for (trip of trips; track trip.time + trip.route) {
        <article class="trip-item" [class.active]="trip.active">
          <div class="trip-head">
            <strong class="mono">{{ trip.time }} · {{ trip.line }}</strong>
            <p-tag [value]="trip.status" [severity]="trip.status === 'Em andamento' ? 'info' : trip.status === 'Confirmada' ? 'success' : 'secondary'"></p-tag>
          </div>
          <p class="trip-route">{{ trip.route }}</p>
          <p class="muted small">{{ trip.passengers }} passageiros · {{ trip.vehicle }}</p>
          <a [routerLink]="['/motorista/viagens', trip.id]" pButton pRipple [label]="trip.status === 'Em andamento' ? 'Abrir viagem atual' : 'Visualizar'" class="p-button-primary p-button-sm"></a>
        </article>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
    .trips-list { display: flex; flex-direction: column; gap: 10px; }
    .trip-item { background: var(--surface-card); border: 1px solid var(--surface-border); border-radius: var(--border-radius-lg); padding: 14px; display: flex; flex-direction: column; gap: 6px; }
    .trip-item.active { border-color: var(--tavri-color-primary); background: #EEF3F7; }
    .trip-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .trip-head strong { font-size: 13px; color: var(--text-color); }
    .trip-route { margin: 0; font-size: 15px; font-weight: 600; color: var(--text-color); }
    .trip-item .p-button { align-self: flex-start; margin-top: 4px; }
  `]
})
export class DriverTripsComponent {
  trips = [
    { id: 1, time: '05:40 → 06:35', line: 'L-104', route: 'Barra Funda → Jaguaré', passengers: 42, vehicle: 'VGN-4821', status: 'Em andamento', active: true },
    { id: 2, time: '13:20 → 14:25', line: 'L-104', route: 'Jaguaré → Barra Funda', passengers: 28, vehicle: 'VGN-4821', status: 'Confirmada', active: false },
    { id: 3, time: '17:30 → 18:30', line: 'L-104', route: 'Jaguaré → Barra Funda', passengers: 44, vehicle: 'VGN-4821', status: 'Programada', active: false }
  ];
}
