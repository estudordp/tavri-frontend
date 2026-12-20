import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-activate-account',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <a routerLink="/login" class="brand-link">
          <span class="brand-mark"><img src="assets/brand/tavri-logo-mark.png" alt=""></span>
          <span class="brand-name">TAVRI</span>
        </a>

        <ng-container *ngIf="!activated; else activatedState">
          <h1 class="auth-title">Ativar sua conta na TAVRI</h1>
          <p class="auth-subtitle">Você foi convidado para acessar a plataforma da transportadora. Defina sua senha para concluir a ativação.</p>

          <form (ngSubmit)="activate()" class="auth-form" novalidate>
            <div class="form-field">
              <label>E-mail vinculado</label>
              <div class="input-wrap disabled">
                <span class="material-symbols-outlined">mail</span>
                <input type="email" value="ricardo.mendes@tavri.com.br" readonly />
              </div>
            </div>
            <div class="form-field">
              <label for="fullName">Nome completo <span class="required">*</span></label>
              <div class="input-wrap">
                <span class="material-symbols-outlined">person</span>
                <input id="fullName" name="fullName" type="text" [(ngModel)]="name" placeholder="Seu nome completo" />
              </div>
              <span class="field-error" *ngIf="submitted && !name.trim()">Informe seu nome completo.</span>
            </div>
            <div class="form-field">
              <label for="password">Definir senha de acesso <span class="required">*</span></label>
              <div class="input-wrap">
                <span class="material-symbols-outlined">lock</span>
                <input id="password" name="password" [type]="showPassword ? 'text' : 'password'" [(ngModel)]="password" placeholder="Crie uma senha segura" autocomplete="new-password" />
                <button type="button" class="toggle-password" (click)="showPassword = !showPassword" [attr.aria-label]="showPassword ? 'Ocultar senha' : 'Mostrar senha'">
                  <span class="material-symbols-outlined">{{ showPassword ? 'visibility_off' : 'visibility' }}</span>
                </button>
              </div>
              <div class="requirements">
                <span class="req" [class.ok]="hasMinLength"><span class="material-symbols-outlined">{{ hasMinLength ? 'check_circle' : 'radio_button_unchecked' }}</span>Mínimo de 8 caracteres</span>
                <span class="req" [class.ok]="hasUpperAndNumber"><span class="material-symbols-outlined">{{ hasUpperAndNumber ? 'check_circle' : 'radio_button_unchecked' }}</span>Letra maiúscula e número</span>
              </div>
              <span class="field-error" *ngIf="submitted && !passwordValid">A senha não atende aos requisitos de segurança.</span>
            </div>
            <button type="submit" class="submit-btn">Ativar conta e acessar</button>
          </form>
          <a routerLink="/login" class="back-link"><span class="material-symbols-outlined">arrow_back</span> Voltar para o login</a>
        </ng-container>

        <ng-template #activatedState>
          <div class="success-state">
            <span class="success-icon material-symbols-outlined">verified</span>
            <h1 class="auth-title">Conta ativada com sucesso!</h1>
            <p class="auth-subtitle">Iniciando sessão na filial <strong>Matriz</strong>. Você já pode acessar a plataforma com suas credenciais.</p>
            <button type="button" class="submit-btn" (click)="goToLogin()">Ativar conta e acessar</button>
          </div>
        </ng-template>
      </div>
    </div>
  `,
  styles: [`
    .auth-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; background: var(--tavri-color-surface-container-low); }
    .auth-card { width: 100%; max-width: 440px; background: var(--surface-card); border: 1px solid var(--surface-border); border-radius: var(--border-radius-xl); padding: 32px; box-shadow: 0 12px 32px rgba(15, 23, 42, 0.06); }
    .brand-link { display: inline-flex; align-items: center; gap: 8px; text-decoration: none; margin-bottom: 24px; }
    .brand-mark { width: 32px; height: 32px; border-radius: 8px; background: #2B3A4A; display: inline-flex; align-items: center; justify-content: center; overflow: hidden; }
    .brand-mark img { width: 24px; height: auto; }
    .brand-name { font-size: 16px; font-weight: 800; letter-spacing: 0.04em; color: var(--tavri-color-primary); }
    .auth-title { margin: 0 0 8px; font-size: 22px; font-weight: 700; letter-spacing: -0.02em; color: var(--text-color); }
    .auth-subtitle { margin: 0 0 20px; font-size: 12px; line-height: 1.6; color: var(--text-color-secondary); }
    .auth-form { display: flex; flex-direction: column; gap: 14px; }
    .form-field { display: flex; flex-direction: column; gap: 5px; }
    .form-field label { font-size: 12px; font-weight: 600; color: var(--text-color); }
    .required { color: var(--tavri-error); }
    .input-wrap { position: relative; display: flex; align-items: center; height: 44px; border: 1px solid var(--surface-border); border-radius: var(--border-radius-md); }
    .input-wrap:focus-within { border-color: var(--tavri-color-primary); box-shadow: 0 0 0 3px rgba(43, 58, 74, 0.1); }
    .input-wrap.disabled { background: var(--surface-container); opacity: 0.8; }
    .input-wrap > .material-symbols-outlined { position: absolute; left: 12px; font-size: 18px; color: var(--text-color-secondary); pointer-events: none; }
    .input-wrap input { width: 100%; height: 100%; border: none; outline: none; background: transparent; padding: 0 40px; font-size: 13px; box-sizing: border-box; }
    .toggle-password { position: absolute; right: 6px; width: 32px; height: 32px; border: none; background: transparent; color: var(--text-color-secondary); cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }
    .toggle-password .material-symbols-outlined { font-size: 18px; }
    .requirements { display: flex; flex-direction: column; gap: 4px; padding-top: 4px; }
    .req { display: inline-flex; align-items: center; gap: 5px; font-size: 11px; color: var(--text-color-secondary); }
    .req .material-symbols-outlined { font-size: 15px; }
    .req.ok { color: var(--tavri-on-success-container); }
    .field-error { font-size: 11px; color: var(--tavri-error); font-weight: 500; }
    .submit-btn { height: 44px; display: inline-flex; align-items: center; justify-content: center; border: none; border-radius: var(--border-radius-md); background: var(--tavri-color-primary); color: #fff; font-family: var(--font-family); font-size: 13px; font-weight: 600; cursor: pointer; }
    .submit-btn:hover { background: #22303F; }
    .back-link { margin-top: 18px; display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; color: var(--tavri-color-secondary); text-decoration: none; }
    .back-link:hover { color: var(--tavri-color-primary); }
    .back-link .material-symbols-outlined { font-size: 16px; }
    .success-state { display: flex; flex-direction: column; }
    .success-icon { width: 46px; height: 46px; border-radius: 50%; background: var(--tavri-success-container); color: var(--tavri-on-success-container); display: inline-flex; align-items: center; justify-content: center; font-size: 24px; margin-bottom: 16px; }
  `]
})
export class ActivateAccountComponent {
  name = '';
  password = '';
  showPassword = false;
  submitted = false;
  activated = false;

  constructor(private router: Router) {}

  get hasMinLength(): boolean { return this.password.length >= 8; }
  get hasUpperAndNumber(): boolean { return /[A-Z]/.test(this.password) && /\d/.test(this.password); }
  get passwordValid(): boolean { return this.hasMinLength && this.hasUpperAndNumber; }

  activate() {
    this.submitted = true;
    if (!this.name.trim() || !this.passwordValid) return;
    this.activated = true;
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }
}
