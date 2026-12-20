import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { TagSeverity } from '../../../core/models/ui';

interface TenantRow {
  name: string;
  status: string;
  statusTag: TagSeverity;
  plan: string;
  clients: number;
}

@Component({
  selector: 'app-tenants',
  standalone: true,
  imports: [CommonModule, CardModule, TableModule, ButtonModule, TagModule],
  template: `
    <section class="page-header">
      <h1 class="page-title">Transportadoras</h1>
      <div class="header-actions">
        <button pButton pRipple label="Nova" icon="pi pi-plus" class="p-button-primary"></button>
      </div>
    </section>

    <article class="card-container">
      <h2 class="card-title">Gestão de transportadoras</h2>
      <p-table [value]="tenants" [paginator]="true" [rows]="10">
        <ng-template pTemplate="header">
          <tr>
            <th>Nome</th>
            <th>Status</th>
            <th>Plano</th>
            <th>Clientes</th>
            <th class="text-center">Ações</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-tenant>
          <tr>
            <td>{{ tenant.name }}</td>
            <td>
              <p-tag [value]="tenant.status" [severity]="tenant.statusTag"></p-tag>
            </td>
            <td>{{ tenant.plan }}</td>
            <td>{{ tenant.clients }}</td>
            <td class="text-center">
              <button pButton pRipple icon="pi pi-cog" class="p-button-text p-button-sm"></button>
              <button pButton pRipple icon="pi pi-trash" class="p-button-text p-button-sm p-button-danger"></button>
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
export class TenantsComponent {
  tenants: TenantRow[] = [
    { name: 'Transporte Sul Ltda', status: 'Ativa', statusTag: 'success', plan: 'Enterprise', clients: 24 },
    { name: 'Logística Norte S.A.', status: 'Ativa', statusTag: 'success', plan: 'Enterprise', clients: 18 },
    { name: 'Expresso Leste ME', status: 'Ativa', statusTag: 'success', plan: 'Professional', clients: 8 },
    { name: 'Distribuidora Oeste Ltda', status: 'Suspensa', statusTag: 'danger', plan: 'Basic', clients: 5 }
  ];
}