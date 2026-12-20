import { Component } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { FloatLabelModule } from 'primeng/floatlabel';
import { DropdownModule } from 'primeng/dropdown';
import { TagModule } from 'primeng/tag';
import { FormsModule } from '@angular/forms';
import { TagSeverity } from '../../../core/models/ui';

interface Opportunity {
  company: string;
  trip: string;
  value: number;
  status: string;
  statusTag: TagSeverity;
  deadline: Date;
}

@Component({
  selector: 'app-opportunities',
  standalone: true,
  imports: [CommonModule, CardModule, TableModule, ButtonModule, TagModule, DialogModule, InputTextModule, FloatLabelModule, DropdownModule, FormsModule, CurrencyPipe, DatePipe],
  template: `
    <section class="page-header">
      <h1 class="page-title">Oportunidades</h1>
      <div class="header-actions">
        <button pButton pRipple label="Nova oportunidade" icon="pi pi-plus" class="p-button-primary"></button>
      </div>
    </section>

    <article class="card-container">
      <h2 class="card-title">Lista de oportunidades</h2>
      <p-table [value]="opportunities" [paginator]="true" [rows]="10" responsiveLayout="scroll">
        <ng-template pTemplate="header">
          <tr>
            <th>Empresa</th>
            <th>Viagem</th>
            <th>Valor previsto</th>
            <th>Status</th>
            <th>Data limite</th>
            <th class="text-center">Ações</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-opp>
          <tr>
            <td>{{ opp.company }}</td>
            <td>{{ opp.trip }}</td>
            <td>{{ opp.value | currency: 'BRL' }}</td>
            <td>
              <p-tag [value]="opp.status" [severity]="opp.statusTag"></p-tag>
            </td>
            <td>{{ opp.deadline | date: 'dd/MM/yyyy' }}</td>
            <td class="text-center">
              <button pButton pRipple icon="pi pi-eye" class="p-button-text p-button-sm"></button>
              <button pButton pRipple icon="pi pi-cog" class="p-button-text p-button-sm"></button>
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
export class OpportunitiesComponent {
  opportunities: Opportunity[] = [
    { company: 'Indústria Alpha Ltda', trip: 'SP → RJ', value: 25000, status: 'Aguardando resposta', statusTag: 'warn', deadline: new Date('2024-03-15') },
    { company: 'Logística Beta S.A.', trip: 'BH → FOR', value: 18000, status: 'Em análise', statusTag: 'info', deadline: new Date('2024-03-10') },
    { company: 'Comércio Delta ME', trip: 'CAMP → MGA', value: 12000, status: 'Proposta enviada', statusTag: 'success', deadline: new Date('2024-03-08') }
  ];
}