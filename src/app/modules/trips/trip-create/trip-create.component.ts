import { Component } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { FloatLabelModule } from 'primeng/floatlabel';
import { CalendarModule } from 'primeng/calendar';
import { TextareaModule } from 'primeng/textarea';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-trip-create',
  standalone: true,
  imports: [CommonModule, CardModule, ButtonModule, InputTextModule, FloatLabelModule, CalendarModule, TextareaModule, FormsModule, DatePipe],
  template: `
    <section class="page-header">
      <h1 class="page-title">Agendar viagem</h1>
    </section>

    <article class="card-container">
      <h2 class="card-title">Dados da viagem</h2>
      <form (ngSubmit)="onSubmit()" class="trip-form">
        <div class="form-grid">
          <div class="form-field">
            <p-floatlabel>
              <input id="company" name="company" type="text" pInputText [(ngModel)]="trip.company" />
              <label for="company">Empresa</label>
            </p-floatlabel>
          </div>

          <div class="form-field">
            <p-floatlabel>
              <input id="origin" name="origin" type="text" pInputText [(ngModel)]="trip.origin" />
              <label for="origin">Origem</label>
            </p-floatlabel>
          </div>

          <div class="form-field">
            <p-floatlabel>
              <input id="destination" name="destination" type="text" pInputText [(ngModel)]="trip.destination" />
              <label for="destination">Destino</label>
            </p-floatlabel>
          </div>

          <div class="form-field">
            <p-floatlabel>
              <input id="datetime" name="datetime" type="text" pInputText [(ngModel)]="trip.datetimeStr" />
              <label for="datetime">Data/hora saída</label>
            </p-floatlabel>
          </div>

          <div class="form-field full-width">
            <p-floatlabel>
              <textarea id="observations" name="observations" rows="3" pInputText [(ngModel)]="trip.observations"></textarea>
              <label for="observations">Observações</label>
            </p-floatlabel>
          </div>
        </div>

        <div class="form-actions">
          <button pButton pRipple label="Agendar" icon="pi pi-send" class="p-button-primary" type="submit"></button>
        </div>
      </form>
    </article>
  `,
  styles: [`
    .card-container { background: var(--surface-card); border-radius: var(--border-radius-lg); padding: var(--tavri-space-lg); }
    .card-title { font-family: var(--font-family); font-size: 18px; font-weight: 600; color: var(--text-color); margin: 0 0 var(--tavri-space-lg); }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: var(--tavri-space-md); }
    .form-field { margin-bottom: var(--tavri-space-md); }
    .form-field.full-width { grid-column: 1 / -1; }
    .form-actions { margin-top: var(--tavri-space-xl); display: flex; gap: var(--tavri-space-md); }
  `]
})
export class TripCreateComponent {
  trip = {
    company: '',
    origin: '',
    destination: '',
    datetime: new Date(),
    datetimeStr: '',
    observations: ''
  };

  ngOnInit() {
    this.trip.datetimeStr = this.formatDate(this.trip.datetime);
  }

  formatDate(date: Date): string {
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  }

  onSubmit() {
    // Converter string para Date
    if (this.trip.datetimeStr) {
      const parts = this.trip.datetimeStr.split(' ');
      const dateParts = parts[0].split('/');
      const timeParts = parts[1] ? parts[1].split(':') : ['00', '00'];
      this.trip.datetime = new Date(
        parseInt(dateParts[2]),
        parseInt(dateParts[1]) - 1,
        parseInt(dateParts[0]),
        parseInt(timeParts[0]),
        parseInt(timeParts[1])
      );
    }
    console.log('Viagem agendada:', this.trip);
  }
}