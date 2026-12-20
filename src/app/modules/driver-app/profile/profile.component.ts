import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { FloatLabelModule } from 'primeng/floatlabel';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-driver-profile',
  standalone: true,
  imports: [CommonModule, CardModule, ButtonModule, InputTextModule, FloatLabelModule, FormsModule],
  template: `
    <section class="page-header">
      <h1 class="page-title">Meu perfil</h1>
    </section>

    <article class="card-container">
      <h2 class="card-title">Dados pessoais</h2>
      <form (ngSubmit)="onSave()" class="profile-form">
        <div class="form-grid">
          <div class="form-field">
            <p-floatlabel>
              <input id="name" name="name" type="text" pInputText [(ngModel)]="profile.name" />
              <label for="name">Nome completo</label>
            </p-floatlabel>
          </div>

          <div class="form-field">
            <p-floatlabel>
              <input id="phone" name="phone" type="tel" pInputText [(ngModel)]="profile.phone" />
              <label for="phone">Telefone</label>
            </p-floatlabel>
          </div>

          <div class="form-field">
            <p-floatlabel>
              <input id="email" name="email" type="email" pInputText [(ngModel)]="profile.email" />
              <label for="email">E-mail</label>
            </p-floatlabel>
          </div>

          <div class="form-field">
            <p-floatlabel>
              <input id="vehicle" name="vehicle" type="text" pInputText [(ngModel)]="profile.vehicle" />
              <label for="vehicle">Veículo</label>
            </p-floatlabel>
          </div>
        </div>

        <article class="card-container card-small">
          <h3 class="card-title">CNH</h3>
          <div class="form-grid">
            <div class="form-field">
              <p-floatlabel>
                <input id="cnh" name="cnh" type="text" pInputText [(ngModel)]="profile.cnh" />
                <label for="cnh">Número da CNH</label>
              </p-floatlabel>
            </div>
            <div class="form-field">
              <p-floatlabel>
                <input id="cnhExpiry" name="cnhExpiry" type="text" pInputText [(ngModel)]="profile.cnhExpiry" />
                <label for="cnhExpiry">Validade</label>
              </p-floatlabel>
            </div>
          </div>
        </article>

        <div class="form-actions">
          <button pButton pRipple label="Salvar" icon="pi pi-save" class="p-button-primary"></button>
        </div>
      </form>
    </article>
  `,
  styles: [`
    .card-container { background: var(--surface-card); border-radius: var(--border-radius-lg); padding: var(--tavri-space-lg); }
    .card-title { font-family: var(--font-family); font-size: 18px; font-weight: 600; color: var(--text-color); margin: 0 0 var(--tavri-space-lg); }
    .profile-form { display: flex; flex-direction: column; gap: var(--tavri-space-xl); }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: var(--tavri-space-md); }
    .form-field { margin-bottom: var(--tavri-space-md); }
    .card-small { margin: 0; }
    .form-actions { margin-top: var(--tavri-space-lg); }
  `]
})
export class DriverProfileComponent implements OnInit {
  profile = { name: '', phone: '', email: '', vehicle: '', cnh: '', cnhExpiry: '' };

  ngOnInit() {
    // Dados mock para demonstração
    this.profile = {
      name: 'Carlos Silva',
      phone: '(11) 99999-1111',
      email: 'carlos@tavri.com',
      vehicle: 'ABC-1234',
      cnh: '123456789012345',
      cnhExpiry: '30/06/2025'
    };
  }

  onSave() {
    console.log('Perfil salvo:', this.profile);
  }
}