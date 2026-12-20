import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { ActivatedRoute, RouterLink } from '@angular/router';

interface Passenger {
  name: string;
  company: string;
}

interface DriverTrip {
  origin: string;
  destination: string;
  datetime: Date;
  passengers: number;
  vehicle: string;
  driver: string;
  passengerList: Passenger[];
}

@Component({
  selector: 'app-driver-trip-detail',
  standalone: true,
  imports: [CommonModule, CardModule, ButtonModule, RouterLink, DatePipe],
  template: `
    <section class="page-header">
      <h1 class="page-title">Detalhe da viagem</h1>
      <div class="header-actions">
        <button pButton pRipple label="Iniciar" icon="pi pi-play" class="p-button-success"></button>
      </div>
    </section>

    <article class="card-container">
      <h2 class="card-title">Informações da viagem</h2>
      <div class="detail-grid">
        <div class="detail-item">
          <span class="detail-label">Origem:</span>
          <span class="detail-value">{{ trip.origin }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">Destino:</span>
          <span class="detail-value">{{ trip.destination }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">Data/hora:</span>
          <span class="detail-value">{{ trip.datetime | date:'dd/MM/yyyy HH:mm' }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">Passageiros:</span>
          <span class="detail-value">{{ trip.passengers }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">Veículo:</span>
          <span class="detail-value">{{ trip.vehicle }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">Motorista:</span>
          <span class="detail-value">{{ trip.driver }}</span>
        </div>
      </div>
    </article>

    <article class="card-container">
      <h2 class="card-title">Passageiros</h2>
      <table class="passengers-table">
        <thead>
          <tr>
            <th>Nome</th>
            <th>Empresa</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let passenger of trip.passengerList">
            <td>{{ passenger.name }}</td>
            <td>{{ passenger.company }}</td>
          </tr>
        </tbody>
      </table>
    </article>
  `,
  styles: [`
    .card-container { background: var(--surface-card); border-radius: var(--border-radius-lg); padding: var(--tavri-space-lg); }
    .card-title { font-family: var(--font-family); font-size: 18px; font-weight: 600; color: var(--text-color); margin: 0 0 var(--tavri-space-lg); }
    .detail-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: var(--tavri-space-md); }
    .detail-item { display: flex; flex-direction: column; }
    .detail-label { font-family: var(--font-family); font-size: 12px; color: var(--text-color-secondary); margin-bottom: 4px; }
    .detail-value { font-family: var(--font-family); font-size: 14px; color: var(--text-color); font-weight: 500; }
    .passengers-table { width: 100%; border-collapse: collapse; }
    .passengers-table th, .passengers-table td { padding: var(--tavri-space-sm); border-bottom: 1px solid var(--surface-border); }
  `]
})
export class DriverTripDetailComponent implements OnInit {
  trip: DriverTrip = { origin: '', destination: '', datetime: new Date(), passengers: 0, vehicle: '', driver: '', passengerList: [] };

  constructor(private route: ActivatedRoute) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    // Dados mock para demonstração
    this.trip = {
      origin: 'São Paulo',
      destination: 'Rio de Janeiro',
      datetime: new Date('2024-03-15T08:00:00'),
      passengers: 5,
      vehicle: 'ABC-1234',
      driver: 'Carlos Silva',
      passengerList: [
        { name: 'João Silva', company: 'Transporte Sul Ltda' },
        { name: 'Maria Souza', company: 'Transporte Sul Ltda' },
        { name: 'Pedro Costa', company: 'Transporte Sul Ltda' },
        { name: 'Ana Lima', company: 'Transporte Sul Ltda' },
        { name: 'Bruno Ferreira', company: 'Transporte Sul Ltda' }
      ]
    };
  }
}