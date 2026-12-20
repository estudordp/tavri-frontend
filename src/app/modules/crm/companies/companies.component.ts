import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { FloatLabelModule } from 'primeng/floatlabel';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-companies',
  standalone: true,
  imports: [CommonModule, CardModule, TableModule, ButtonModule, InputTextModule, FloatLabelModule, FormsModule],
  template: `
    <section class="page-header">
      <h1 class="page-title">Empresas</h1>
      <div class="header-actions">
        <button pButton pRipple label="Nova empresa" icon="pi pi-plus" class="p-button-primary"></button>
      </div>
    </section>

    <article class="card-container">
      <h2 class="card-title">Cadastro de empresas</h2>
      <p-table [value]="companies" [paginator]="true" [rows]="10" responsiveLayout="scroll">
        <ng-template pTemplate="header">
          <tr>
            <th>Nome fantasia</th>
            <th>Razão social</th>
            <th>CNPJ</th>
            <th>Contato</th>
            <th class="text-center">Ações</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-company>
          <tr>
            <td>{{ company.fantasyName }}</td>
            <td>{{ company.legalName }}</td>
            <td>{{ company.cnpj }}</td>
            <td>{{ company.contact }}</td>
            <td class="text-center">
              <button pButton pRipple icon="pi pi-eye" class="p-button-text p-button-sm"></button>
              <button pButton pRipple icon="pi pi-pencil" class="p-button-text p-button-sm"></button>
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
export class CompaniesComponent {
  companies = [
    { fantasyName: 'Transporte Sul', legalName: 'Transporte Sul Ltda', cnpj: '12.345.678/0001-90', contact: 'João Silva (11) 99999-8888' },
    { fantasyName: 'Logística Norte', legalName: 'Logística Norte S.A.', cnpj: '23.456.789/0001-91', contact: 'Maria Souza (11) 99999-7777' },
    { fantasyName: 'Expresso Leste', legalName: 'Expresso Leste ME', cnpj: '34.567.890/0001-92', contact: 'Pedro Costa (11) 99999-6666' }
  ];
}