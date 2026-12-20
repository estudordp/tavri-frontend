import { Component } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { FloatLabelModule } from 'primeng/floatlabel';
import { TagModule } from 'primeng/tag';
import { FormsModule } from '@angular/forms';
import { TagSeverity } from '../../../core/models/ui';

interface Proposal {
  company: string;
  trip: string;
  value: number;
  status: string;
  statusTag: TagSeverity;
}

@Component({
  selector: 'app-proposals',
  standalone: true,
  imports: [CommonModule, CardModule, TableModule, ButtonModule, TagModule, InputTextModule, FloatLabelModule, FormsModule, CurrencyPipe],
  template: `
    <section class="page-header">
      <h1 class="page-title">Propostas</h1>
      <div class="header-actions">
        <button pButton pRipple label="Nova proposta" icon="pi pi-plus" class="p-button-primary"></button>
      </div>
    </section>

    <article class="card-container">
      <h2 class="card-title">Propostas em andamento</h2>
      <p-table [value]="proposals" [paginator]="true" [rows]="10" responsiveLayout="scroll">
        <ng-template pTemplate="header">
          <tr>
            <th>Empresa</th>
            <th>Viagem</th>
            <th>Valor</th>
            <th>Status</th>
            <th class="text-center">Ações</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-prop>
          <tr>
            <td>{{ prop.company }}</td>
            <td>{{ prop.trip }}</td>
            <td>{{ prop.value | currency: 'BRL' }}</td>
            <td>
              <p-tag [value]="prop.status" [severity]="prop.statusTag"></p-tag>
            </td>
            <td class="text-center">
              <button pButton pRipple icon="pi pi-eye" class="p-button-text p-button-sm"></button>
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
export class ProposalsComponent {
  proposals: Proposal[] = [
    { company: 'Indústria Alpha Ltda', trip: 'SP → RJ (25 passageiros)', value: 25000, status: 'Aguardando resposta', statusTag: 'warn' },
    { company: 'Logística Beta S.A.', trip: 'BH → FOR (18 passageiros)', value: 18000, status: 'Rejeitada', statusTag: 'danger' },
    { company: 'Comércio Delta ME', trip: 'CAMP → MGA (12 passageiros)', value: 12000, status: 'Aceita', statusTag: 'success' }
  ];
}