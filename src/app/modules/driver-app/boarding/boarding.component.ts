import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';

interface BoardingPassenger {
  name: string;
  stop: string;
  boarded: boolean;
}

@Component({
  selector: 'app-driver-boarding',
  standalone: true,
  imports: [CommonModule, ButtonModule, TagModule],
  template: `
    <section class="page-header">
      <div>
        <h1 class="page-title">Embarque</h1>
        <p class="page-subtitle">L-104 · Barra Funda → Jaguaré · VG-1912-01</p>
      </div>
    </section>

    <div class="success-banner" *ngIf="successMessage">
      <span class="material-symbols-outlined">check_circle</span>
      <span>{{ successMessage }}</span>
    </div>

    <article class="trip-card">
      <div class="boarding-head">
        <div>
          <strong>Registro de embarque habilitado</strong>
          <span class="muted small">Confirme os passageiros com o veículo parado.</span>
        </div>
        <span class="mono boarded-count">{{ boardedCount }} / {{ total }}</span>
      </div>
    </article>

    <article class="card-container">
      <div class="passenger-list">
        @for (p of passengers; track p.name) {
          <div class="passenger-row">
            <div class="passenger-info">
              <strong>{{ p.name }}</strong>
              <span class="muted small">Parada: {{ p.stop }}</span>
            </div>
            <div class="passenger-action">
              <p-tag *ngIf="p.boarded" value="Embarcou" severity="success"></p-tag>
              <button *ngIf="!p.boarded" pButton pRipple label="Confirmar" class="p-button-primary p-button-sm" (click)="board(p)"></button>
            </div>
          </div>
        }
      </div>
      <p class="table-footer">Total de passageiros confirmados: {{ boardedCount }} de {{ total }}</p>
    </article>
  `,
  styles: [`
    :host { display: block; }
    .trip-card { background: var(--surface-card); border: 1px solid var(--surface-border); border-radius: var(--border-radius-lg); padding: 14px 16px; margin-bottom: 14px; }
    .boarding-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .boarding-head div { display: flex; flex-direction: column; gap: 2px; }
    .boarding-head strong { font-size: 13px; color: var(--text-color); }
    .boarded-count { font-size: 18px; font-weight: 700; color: var(--tavri-color-primary); }
    .passenger-list { display: flex; flex-direction: column; }
    .passenger-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 0; border-bottom: 1px solid var(--surface-border); }
    .passenger-row:last-child { border-bottom: none; }
    .passenger-info { display: flex; flex-direction: column; gap: 2px; }
    .passenger-info strong { font-size: 13px; font-weight: 600; color: var(--text-color); }
    .passenger-action { display: flex; align-items: center; gap: 6px; }
  `]
})
export class DriverBoardingComponent {
  successMessage = '';
  total = 46;
  boarded = 39;

  passengers: BoardingPassenger[] = [
    { name: 'Ana Beatriz Oliveira', stop: 'Barra Funda', boarded: true },
    { name: 'Bruno Henrique Santos', stop: 'Av. Pompeia, 840', boarded: true },
    { name: 'Diego Martins', stop: 'Marginal Tietê', boarded: false },
    { name: 'Elisa Ferreira', stop: 'Marginal Tietê', boarded: false },
    { name: 'Felipe Andrade', stop: 'Terminal Barra Funda', boarded: true }
  ];

  get boardedCount(): number {
    return this.boarded;
  }

  board(p: BoardingPassenger) {
    p.boarded = true;
    this.boarded = Math.min(this.total, this.boarded + 1);
    this.successMessage = `Embarque confirmado para ${p.name}.`;
  }
}
