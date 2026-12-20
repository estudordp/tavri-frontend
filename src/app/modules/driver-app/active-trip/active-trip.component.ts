import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';

interface DriverStop {
  order: number;
  name: string;
  status: string;
  time: string;
  done: boolean;
}

interface DriverScheduleItem {
  time: string;
  line: string;
  route: string;
  status: 'Em andamento' | 'Confirmada' | 'Programada';
  active?: boolean;
}

@Component({
  selector: 'app-driver-active-trip',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, TagModule, DialogModule],
  template: `
    <section class="page-header">
      <div>
        <h1 class="page-title">{{ tripTitle }}</h1>
        <p class="page-subtitle">{{ currentLine }} · {{ currentRoute }}</p>
      </div>
    </section>

    <div class="success-banner" *ngIf="successMessage">
      <span class="material-symbols-outlined">check_circle</span>
      <span>{{ successMessage }}</span>
    </div>

    <article class="trip-card">
      <div class="trip-head">
        <div class="trip-code"><span class="mono">VG-1912-01</span><span class="dot">·</span><strong>L-104</strong></div>
        <p-tag [value]="tripStatus" [severity]="tripStatus === 'Em andamento' ? 'info' : tripStatus === 'Concluída' ? 'success' : 'secondary'"></p-tag>
      </div>
      <h2 class="trip-route">{{ routeTitle }}</h2>
      <p class="muted small">BioFarma Labs Ltda · Turno Manhã</p>

      <div class="trip-meta">
        <div><span class="muted small">Horário previsto</span><strong class="mono">05:40 → 06:35</strong></div>
        <div><span class="muted small">Veículo / Lotação</span><strong class="mono">VGN-4821 · 42/46</strong></div>
      </div>

      <div class="trip-actions">
        <button pButton pRipple label="Concluir viagem (veículo parado)" icon="pi pi-check" class="p-button-success" [disabled]="tripStatus === 'Concluída'" (click)="completeTrip()"></button>
        <button pButton pRipple label="Registrar evento ou ocorrência" icon="pi pi-exclamation-triangle" class="p-button-secondary" (click)="openEventModal()"></button>
      </div>
    </article>

    <article class="card-container">
      <div class="card-head">
        <div>
          <h2 class="card-title">Itinerário da linha L-104</h2>
          <p class="card-subtitle">4 paradas</p>
        </div>
      </div>
      <div class="stops-list">
        @for (stop of stops; track stop.order) {
          <div class="stop-row">
            <span class="stop-order mono">{{ stop.order }}</span>
            <div class="stop-info">
              <strong>{{ stop.name }}</strong>
              <span class="muted small">{{ stop.status }}</span>
            </div>
            <span class="mono stop-time">{{ stop.time }}</span>
          </div>
        }
      </div>
    </article>

    <article class="card-container">
      <h2 class="card-title">Escala de hoje (19/12/2026)</h2>
      <p class="card-subtitle">Toque para abrir</p>
      <div class="schedule-list">
        @for (item of schedule; track item.time + item.line) {
          <button type="button" class="schedule-item" [class.active]="item.active" (click)="selectSchedule(item)">
            <div class="schedule-main">
              <strong class="mono">{{ item.time }} · {{ item.line }}</strong>
              <span class="muted small">{{ item.route }}</span>
            </div>
            <p-tag [value]="item.status" [severity]="item.status === 'Em andamento' ? 'info' : item.status === 'Confirmada' ? 'success' : 'secondary'"></p-tag>
          </button>
        }
      </div>
    </article>

    <article class="card-container boarding-hint">
      <div class="boarding-head">
        <strong>Registro de embarque habilitado</strong>
        <span class="mono">42 / 46</span>
      </div>
      <p class="muted small">Use a aba Embarque para confirmar passageiros com o veículo parado.</p>
    </article>

    <p-dialog [(visible)]="eventVisible" header="Registrar evento (veículo parado)" [modal]="true" [style]="{ width: '420px' }" [draggable]="false" [resizable]="false">
      <div class="form-dialog">
        <div class="form-field">
          <label>Motivo rápido <span class="required">*</span></label>
          <select name="eventReason" [(ngModel)]="eventReason">
            <option value="" disabled>Selecione o motivo</option>
            <option value="Atraso por trânsito intenso">Atraso por trânsito intenso</option>
            <option value="Alerta mecânico / painel">Alerta mecânico / painel</option>
            <option value="Parada bloqueada / desvio">Parada bloqueada / desvio</option>
            <option value="Passageiro ausente">Passageiro ausente</option>
          </select>
        </div>
        <div class="form-field">
          <label>Observação breve</label>
          <textarea name="eventNote" rows="3" [(ngModel)]="eventNote" placeholder="Opcional..."></textarea>
        </div>
        <div class="dialog-actions">
          <button pButton pRipple label="Fechar" class="p-button-secondary" (click)="eventVisible = false"></button>
          <button pButton pRipple label="Enviar ao CCO" class="p-button-primary" [disabled]="!eventReason" (click)="sendEvent()"></button>
        </div>
      </div>
    </p-dialog>
  `,
  styles: [`
    :host { display: block; }
    .trip-card { background: var(--surface-card); border: 1px solid var(--surface-border); border-radius: var(--border-radius-lg); padding: 16px; margin-bottom: 14px; }
    .trip-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 8px; }
    .trip-code { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--text-color-secondary); }
    .trip-code strong { color: var(--text-color); }
    .trip-route { margin: 0 0 2px; font-size: 20px; font-weight: 700; color: var(--text-color); }
    .trip-card > p { margin: 0 0 14px; }
    .trip-meta { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 14px; }
    .trip-meta div { display: flex; flex-direction: column; gap: 2px; padding: 10px; border: 1px solid var(--surface-border); border-radius: var(--border-radius); background: var(--surface-container-low); }
    .trip-meta strong { font-size: 13px; }
    .trip-actions { display: flex; flex-direction: column; gap: 8px; }
    .trip-actions .p-button { width: 100%; height: 46px; }
    .stops-list { display: flex; flex-direction: column; gap: 0; }
    .stop-row { display: flex; align-items: center; gap: 10px; padding: 10px 0; border-bottom: 1px solid var(--surface-border); }
    .stop-row:last-child { border-bottom: none; }
    .stop-order { width: 24px; height: 24px; border-radius: 50%; background: var(--tavri-color-primary); color: #fff; display: inline-flex; align-items: center; justify-content: center; font-size: 10px; flex-shrink: 0; }
    .stop-info { display: flex; flex-direction: column; gap: 1px; flex: 1; }
    .stop-info strong { font-size: 12px; font-weight: 600; color: var(--text-color); }
    .stop-time { color: var(--text-color-secondary); font-weight: 600; }
    .schedule-list { display: flex; flex-direction: column; gap: 8px; }
    .schedule-item { display: flex; align-items: center; justify-content: space-between; gap: 10px; text-align: left; padding: 10px 12px; border: 1px solid var(--surface-border); border-radius: var(--border-radius); background: var(--surface-card); cursor: pointer; font-family: var(--font-family); }
    .schedule-item.active { border-color: var(--tavri-color-primary); background: #EEF3F7; }
    .schedule-main { display: flex; flex-direction: column; gap: 2px; }
    .schedule-main strong { font-size: 12px; color: var(--text-color); }
    .boarding-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; font-size: 12px; }
    .boarding-hint p { margin: 0; }
    .form-dialog { display: flex; flex-direction: column; }
    .form-dialog select, .form-dialog textarea { width: 100%; box-sizing: border-box; border: 1px solid var(--surface-border); border-radius: var(--border-radius-md); font-family: var(--font-family); font-size: 12px; padding: 8px 10px; outline: none; }
    .form-dialog select { height: 40px; padding: 0 10px; }
    .form-dialog textarea { resize: vertical; }
  `]
})
export class DriverActiveTripComponent {
  tripStatus: 'Em andamento' | 'Concluída' = 'Em andamento';
  successMessage = '';
  eventVisible = false;
  eventReason = '';
  eventNote = '';
  tripTitle = 'Barra Funda → Jaguaré';
  currentLine = 'L-104';
  currentRoute = 'Barra Funda → Jaguaré';
  routeTitle = 'Barra Funda → Jaguaré';

  stops: DriverStop[] = [
    { order: 1, name: 'Terminal Barra Funda', status: 'Embarque concluído (22 pass.)', time: '05:41', done: true },
    { order: 2, name: 'Av. Pompeia, 840', status: 'Embarque concluído (11 pass.)', time: '05:56', done: true },
    { order: 3, name: 'Marginal Tietê · Ponte Remédios', status: 'Embarque concluído (9 pass.)', time: '06:14', done: true },
    { order: 4, name: 'BioFarma Unidade Jaguaré', status: 'Destino final previsto', time: '06:35', done: false }
  ];

  schedule: DriverScheduleItem[] = [
    { time: '05:40 → 06:35', line: 'L-104', route: 'Barra Funda → Jaguaré', status: 'Em andamento', active: true },
    { time: '13:20 → 14:25', line: 'L-104', route: 'Jaguaré → Barra Funda', status: 'Confirmada' },
    { time: '17:30 → 18:30', line: 'L-104', route: 'Jaguaré → Barra Funda', status: 'Programada' }
  ];

  completeTrip() {
    this.tripStatus = 'Concluída';
    this.successMessage = 'Viagem concluída com sucesso.';
  }

  openEventModal() {
    this.eventReason = '';
    this.eventNote = '';
    this.eventVisible = true;
  }

  sendEvent() {
    if (!this.eventReason) return;
    this.eventVisible = false;
    this.successMessage = `Evento "${this.eventReason}" enviado ao CCO.`;
  }

  selectSchedule(item: DriverScheduleItem) {
    this.schedule = this.schedule.map(s => ({ ...s, active: s === item }));
    this.tripStatus = item.status === 'Em andamento' ? 'Em andamento' : 'Em andamento';
    this.routeTitle = item.route;
    this.currentRoute = item.route;
    this.tripTitle = item.route;
    this.successMessage = `Viagem ${item.line} (${item.time}) selecionada.`;
  }
}
