import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { Passenger, PassengersService } from '../passengers.service';
import { maskCpf } from '../../../core/utils/csv';

@Component({
  selector: 'app-passenger-detail',
  standalone: true,
  imports: [CommonModule, CardModule, ButtonModule, TagModule, RouterLink],
  template: `
    <section class="page-header">
      <div>
        <h1 class="page-title">{{ passenger ? passenger.name : 'Passageiro não encontrado' }}</h1>
        <p class="page-subtitle" *ngIf="passenger">{{ passenger.company }} · {{ passenger.unit }} ({{ passenger.contract }})</p>
      </div>
      <div class="header-actions">
        <a [routerLink]="['/passageiros']" pButton pRipple label="Voltar" icon="pi pi-arrow-left" class="p-button-secondary"></a>
        <button *ngIf="passenger" pButton pRipple [label]="passenger.status === 'blocked' ? 'Reativar vínculo' : 'Suspender vínculo'" icon="pi pi-user-minus" class="p-button-secondary" (click)="toggleStatus()"></button>
      </div>
    </section>

    <div class="success-banner" *ngIf="successMessage">
      <span class="material-symbols-outlined">check_circle</span>
      <span>{{ successMessage }}</span>
    </div>

    <ng-container *ngIf="passenger; else notFound">
      <section class="detail-grid">
        <article class="card-container">
          <div class="card-head">
            <h2 class="card-title">Dados pessoais (Proteção LGPD)</h2>
            <button pButton pRipple [label]="revealed ? 'Ocultar dados' : 'Revelar dados'" [icon]="revealed ? 'pi pi-eye-slash' : 'pi pi-eye'" class="p-button-text p-button-sm" (click)="toggleReveal()"></button>
          </div>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">CPF</span>
              <span class="info-value mono">{{ revealed ? passenger.cpf : maskCpf(passenger.cpf) }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Matrícula</span>
              <span class="info-value mono">{{ passenger.matricula }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Telefone</span>
              <span class="info-value mono">{{ revealed ? (passenger.phone || '—') : '••• ••••-••••' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Status</span>
              <p-tag [value]="statusLabel(passenger.status)" [severity]="statusSeverity(passenger.status)"></p-tag>
            </div>
          </div>
          <p class="lgpd-note" *ngIf="revealed">
            <span class="material-symbols-outlined">verified_user</span>
            Dados pessoais revelados a usuários autorizados. Este acesso foi registrado na trilha de auditoria.
          </p>
        </article>

        <article class="card-container">
          <h2 class="card-title">Linha e ponto de embarque</h2>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">Empresa / Contrato</span>
              <span class="info-value">{{ passenger.company }} · {{ passenger.contract }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Unidade</span>
              <span class="info-value">{{ passenger.unit }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Linha</span>
              <span class="info-value">{{ passenger.line }} · {{ passenger.shift }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Parada de embarque</span>
              <span class="info-value">{{ passenger.stop }}</span>
            </div>
          </div>
        </article>
      </section>

      <article class="card-container">
        <h2 class="card-title">Histórico recente</h2>
        <div class="history-list">
          <div class="history-item" *ngFor="let event of passenger.history">
            <span class="history-dot"></span>
            <div class="history-body">
              <span class="history-date mono">{{ event.date }}</span>
              <strong>{{ event.title }}</strong>
              <span class="muted small" *ngIf="event.description">{{ event.description }}</span>
            </div>
          </div>
        </div>
      </article>
    </ng-container>

    <ng-template #notFound>
      <article class="card-container not-found">
        <span class="material-symbols-outlined">person_search</span>
        <strong>Passageiro não encontrado</strong>
        <p>O passageiro solicitado não existe ou foi removido.</p>
        <a routerLink="/passageiros" pButton pRipple label="Voltar para passageiros" class="p-button-primary"></a>
      </article>
    </ng-template>
  `,
  styles: [`
    .page-subtitle { margin: 4px 0 0; font-size: 12px; color: var(--text-color-secondary); }
    .success-banner { display: flex; align-items: center; gap: 8px; padding: 10px 14px; margin-bottom: 14px; background: var(--tavri-success-container); border: 1px solid #BBF7D0; color: var(--tavri-on-success-container); border-radius: var(--border-radius); font-size: 12px; font-weight: 500; }
    .success-banner .material-symbols-outlined { font-size: 18px; }
    .detail-grid { display: grid; grid-template-columns: 1fr; gap: 14px; margin-bottom: 14px; }
    @media (min-width: 900px) { .detail-grid { grid-template-columns: 1fr 1fr; } }
    .card-container { background: var(--surface-card); border: 1px solid var(--surface-border); border-radius: var(--border-radius-lg); padding: 18px; margin-bottom: 14px; }
    .detail-grid .card-container { margin-bottom: 0; }
    .card-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 12px; }
    .card-title { font-size: 14px; font-weight: 600; color: var(--text-color); margin: 0 0 12px; }
    .card-head .card-title { margin: 0; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .info-item { display: flex; flex-direction: column; gap: 3px; }
    .info-label { font-size: 11px; color: var(--text-color-secondary); }
    .info-value { font-size: 13px; font-weight: 600; color: var(--text-color); }
    .mono { font-family: var(--tavri-font-mono); font-variant-numeric: tabular-nums; }
    .muted { color: var(--text-color-secondary); }
    .small { font-size: 11px; }
    .lgpd-note { display: flex; align-items: center; gap: 6px; margin: 14px 0 0; padding: 8px 10px; border-radius: var(--border-radius); background: var(--tavri-info-container); color: var(--tavri-on-info-container); font-size: 11px; }
    .lgpd-note .material-symbols-outlined { font-size: 16px; }
    .history-list { display: flex; flex-direction: column; gap: 0; }
    .history-item { display: flex; gap: 10px; position: relative; padding-bottom: 14px; }
    .history-item:not(:last-child)::before { content: ''; position: absolute; left: 4px; top: 12px; bottom: 0; width: 1px; background: var(--surface-border); }
    .history-dot { width: 9px; height: 9px; border-radius: 50%; background: var(--tavri-color-secondary); margin-top: 4px; flex-shrink: 0; }
    .history-body { display: flex; flex-direction: column; gap: 1px; }
    .history-date { font-size: 11px; color: var(--text-color-secondary); }
    .history-body strong { font-size: 12px; font-weight: 600; color: var(--text-color); }
    .not-found { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 48px 24px; text-align: center; }
    .not-found .material-symbols-outlined { font-size: 36px; color: var(--text-color-secondary); opacity: 0.6; }
    .not-found strong { font-size: 14px; }
    .not-found p { margin: 0 0 8px; font-size: 12px; color: var(--text-color-secondary); }
  `]
})
export class PassengerDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private store = inject(PassengersService);

  passenger: Passenger | undefined;
  revealed = false;
  successMessage = '';

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.passenger = this.store.getById(id);
  }

  maskCpf(cpf: string): string {
    return maskCpf(cpf);
  }

  toggleReveal() {
    this.revealed = !this.revealed;
    if (this.revealed) {
      this.successMessage = 'Acesso aos dados pessoais registrado na trilha de auditoria (LGPD).';
    }
  }

  toggleStatus() {
    if (!this.passenger) return;
    const next = this.passenger.status === 'blocked' ? 'active' : 'blocked';
    this.store.setStatus(this.passenger.id, next);
    this.passenger = this.store.getById(this.passenger.id);
    this.successMessage = next === 'blocked' ? 'Vínculo do passageiro suspenso.' : 'Vínculo do passageiro reativado.';
  }

  statusLabel(status: Passenger['status']): string {
    return status === 'active' ? 'Ativo' : status === 'pending' ? 'Pendente' : 'Bloqueado';
  }

  statusSeverity(status: Passenger['status']): 'success' | 'warn' | 'danger' {
    return status === 'active' ? 'success' : status === 'pending' ? 'warn' : 'danger';
  }
}
