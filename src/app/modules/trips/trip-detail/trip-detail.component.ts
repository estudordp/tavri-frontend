import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TagSeverity } from '../../../core/models/ui';

interface TripDetail {
  company: string;
  origin: string;
  destination: string;
  datetime: Date;
  status: string;
  statusTag: TagSeverity;
  vehicle: string;
  driver: string;
}

@Component({
  selector: 'app-trip-detail',
  standalone: true,
  imports: [CommonModule, CardModule, ButtonModule, TagModule, RouterLink, DatePipe],
  template: `
    <section class="page-header">
      <h1 class="page-title">Detalhe da viagem</h1>
      <div class="header-actions">
        <button pButton pRipple label="Editar" icon="pi pi-pencil" class="p-button-primary"></button>
      </div>
    </section>

    <article class="card-container">
      <h2 class="card-title">Resumo da viagem</h2>
      <div class="detail-grid">
        <div class="detail-item">
          <span class="detail-label">Empresa:</span>
          <span class="detail-value">{{ trip.company }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">Status:</span>
          <p-tag [value]="trip.status" [severity]="trip.statusTag"></p-tag>
        </div>
        <div class="detail-item">
          <span class="detail-label">Data/hora:</span>
          <span class="detail-value">{{ trip.datetime | date: 'dd/MM/yyyy HH:mm' }}</span>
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
      <h2 class="card-title">Rota</h2>
      <div class="route-info">
        <i class="pi pi-arrow-right"></i>
        <span class="route-text">{{ trip.origin }} → {{ trip.destination }}</span>
      </div>
    </article>
  `,
  styles: [`
    .card-container { background: var(--surface-card); border-radius: var(--border-radius-lg); padding: var(--tavri-space-lg); }
    .card-title { font-family: var(--font-family); font-size: 18px; font-weight: 600; color: var(--text-color); margin: 0 0 var(--tavri-space-lg); }
    .detail-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: var(--tavri-space-md); }
    .detail-item { display: flex; flex-direction: column; }
    .detail-label { font-family: var(--font-family); font-size: 12px; color: var(--text-color-secondary); margin-bottom: 4px; }
    .detail-value { font-family: var(--font-family); font-size: 14px; color: var(--text-color); font-weight: 500; }
    .route-info { display: flex; align-items: center; gap: var(--tavri-space-md); font-family: var(--font-family); font-size: 16px; }
    .route-text { color: var(--text-color); }
  `]
})
export class TripDetailComponent implements OnInit {
  trip: TripDetail = { company: '', origin: '', destination: '', datetime: new Date(), status: '', statusTag: 'info', vehicle: '', driver: '' };

  constructor(private route: ActivatedRoute) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    // Dados mock para demonstração
    this.trip = {
      company: 'Transporte Sul Ltda',
      origin: 'São Paulo',
      destination: 'Rio de Janeiro',
      datetime: new Date('2024-03-15T08:00:00'),
      status: 'Confirmada',
      statusTag: 'success',
      vehicle: 'ABC-1234',
      driver: 'Carlos Silva'
    };
  }
}