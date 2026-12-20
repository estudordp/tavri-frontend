import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-recover-access',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <a routerLink="/login" class="brand-link">
          <span class="brand-mark"><img src="assets/brand/tavri-logo-mark.png" alt=""></span>
          <span class="brand-name">TAVRI</span>
        </a>

        <ng-container *ngIf="!sent; else sentState">
          <h1 class="auth-title">Recuperar acesso</h1>
          <p class="auth-subtitle">Informe o e-mail corporativo vinculado à sua conta e enviaremos as instruções de redefinição de senha.</p>
          <form (ngSubmit)="send()" class="auth-form" novalidate>
            <div class="form-field">
              <label for="recover-email">E-mail corporativo <span class="required">*</span></label>
              <div class="input-wrap">
                <span class="material-symbols-outlined">mail</span>
                <input id="recover-email" name="email" type="email" [(ngModel)]="email" placeholder="nome@transportadora.com.br" autocomplete="email" />
              </div>
              <span class="field-error" *ngIf="submitted && !isValidEmail">Informe um e-mail corporativo válido.</span>
            </div>
            <button type="submit" class="submit-btn">Enviar instruções por e-mail</button>
          </form>
          <a routerLink="/login" class="back-link"><span class="material-symbols-outlined">arrow_back</span> Voltar para o login</a>
        </ng-container>

        <ng-template #sentState>
          <div class="success-state">
            <span class="success-icon material-symbols-outlined">mark_email_read</span>
            <h1 class="auth-title">Instruções enviadas</h1>
            <p class="auth-subtitle">Enviamos um link válido por 30 minutos para <strong>{{ email }}</strong>. Verifique também sua caixa de spam.</p>
            <a routerLink="/login" class="submit-btn">Voltar para o login</a>
          </div>
        </ng-template>
      </div>
    </div>
  `,
  styles: [`
    .auth-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; background: var(--tavri-color-surface-container-low); }
    .auth-card { width: 100%; max-width: 420px; background: var(--surface-card); border: 1px solid var(--surface-border); border-radius: var(--border-radius-xl); padding: 32px; box-shadow: 0 12px 32px rgba(15, 23, 42, 0.06); }
    .brand-link { display: inline-flex; align-items: center; gap: 8px; text-decoration: none; margin-bottom: 24px; }
    .brand-mark { width: 32px; height: 32px; border-radius: 8px; background: #2B3A4A; display: inline-flex; align-items: center; justify-content: center; overflow: hidden; }
    .brand-mark img { width: 24px; height: auto; }
    .brand-name { font-size: 16px; font-weight: 800; letter-spacing: 0.04em; color: var(--tavri-color-primary); }
    .auth-title { margin: 0 0 8px; font-size: 22px; font-weight: 700; letter-spacing: -0.02em; color: var(--text-color); }
    .auth-subtitle { margin: 0 0 20px; font-size: 12px; line-height: 1.6; color: var(--text-color-secondary); }
    .auth-form { display: flex; flex-direction: column; gap: 16px; }
    .form-field { display: flex; flex-direction: column; gap: 5px; }
    .form-field label { font-size: 12px; font-weight: 600; color: var(--text-color); }
    .required { color: var(--tavri-error); }
    .input-wrap { position: relative; display: flex; align-items: center; height: 44px; border: 1px solid var(--surface-border); border-radius: var(--border-radius-md); }
    .input-wrap:focus-within { border-color: var(--tavri-color-primary); box-shadow: 0 0 0 3px rgba(43, 58, 74, 0.1); }
    .input-wrap .material-symbols-outlined { position: absolute; left: 12px; font-size: 18px; color: var(--text-color-secondary); pointer-events: none; }
    .input-wrap input { width: 100%; height: 100%; border: none; outline: none; background: transparent; padding: 0 12px 0 40px; font-size: 13px; box-sizing: border-box; }
    .field-error { font-size: 11px; color: var(--tavri-error); font-weight: 500; }
    .submit-btn { height: 44px; display: inline-flex; align-items: center; justify-content: center; border: none; border-radius: var(--border-radius-md); background: var(--tavri-color-primary); color: #fff; font-family: var(--font-family); font-size: 13px; font-weight: 600; cursor: pointer; text-decoration: none; }
    .submit-btn:hover { background: #22303F; }
    .back-link { margin-top: 18px; display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; color: var(--tavri-color-secondary); text-decoration: none; }
    .back-link:hover { color: var(--tavri-color-primary); }
    .back-link .material-symbols-outlined { font-size: 16px; }
    .success-state { display: flex; flex-direction: column; }
    .success-icon { width: 46px; height: 46px; border-radius: 50%; background: var(--tavri-success-container); color: var(--tavri-on-success-container); display: inline-flex; align-items: center; justify-content: center; font-size: 24px; margin-bottom: 16px; }
  `]
})
export class RecoverAccessComponent {
  email = '';
  submitted = false;
  sent = false;

  get isValidEmail(): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email.trim());
  }

  send() {
    this.submitted = true;
    if (!this.isValidEmail) return;
    this.sent = true;
  }
}
