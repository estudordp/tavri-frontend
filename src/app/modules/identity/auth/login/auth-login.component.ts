import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-auth-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="login-page">
      <aside class="brand-panel">
        <div class="brand-panel-glow brand-panel-glow-top"></div>
        <div class="brand-panel-glow brand-panel-glow-bottom"></div>
        <div class="brand-grid" aria-hidden="true"></div>

        <div class="brand-panel-content">
          <img class="brand-logo" src="assets/brand/tavri-logo-horizontal.png" alt="TAVRI">

          <div class="brand-copy">
            <p class="brand-eyebrow">Plataforma SaaS de transporte corporativo</p>
            <h1 class="brand-headline">
              Sua operação de transporte<br>
              sob controle, do contrato<br>
              ao embarque.
            </h1>
            <p class="brand-subtitle">
              Centralize contratos, linhas, viagens, passageiros, frota e indicadores em uma única plataforma.
            </p>
          </div>

          <ul class="brand-highlights">
            <li>
              <span class="highlight-icon"><span class="material-symbols-outlined">route</span></span>
              <div class="highlight-copy">
                <strong>Programação e operação</strong>
                <span>Viagens, escalas e ocorrências integradas em tempo real.</span>
              </div>
            </li>
            <li>
              <span class="highlight-icon"><span class="material-symbols-outlined">groups</span></span>
              <div class="highlight-copy">
                <strong>Portal e app do motorista</strong>
                <span>Experiência conectada para contratante e motorista.</span>
              </div>
            </li>
            <li>
              <span class="highlight-icon"><span class="material-symbols-outlined">monitoring</span></span>
              <div class="highlight-copy">
                <strong>Gestão e indicadores</strong>
                <span>Contratos, financeiro e relatórios em uma só plataforma.</span>
              </div>
            </li>
          </ul>

          <div class="brand-stats" aria-label="Indicadores da plataforma">
            <div><strong>128</strong><span>transportadoras ativas</span></div>
            <div><strong>1.840</strong><span>veículos monitorados</span></div>
            <div><strong>99,98%</strong><span>disponibilidade da API</span></div>
          </div>
        </div>

        <footer class="brand-panel-footer">
          <span>© 2026 TAVRI Tecnologia · Todos os direitos reservados</span>
          <span class="brand-status"><i></i> Operação ativa 24/7</span>
        </footer>
      </aside>

      <main class="login-panel">
        <div class="login-container">
          <div class="mobile-brand">
            <span class="mobile-brand-mark">
              <img src="assets/brand/tavri-logo-mark.png" alt="">
            </span>
            <span class="mobile-brand-name">TAVRI</span>
          </div>

          <header class="login-header">
            <p class="login-eyebrow">Acesso à plataforma</p>
            <h2 class="login-title">Acesse sua conta</h2>
            <p class="login-subtitle">Entre com suas credenciais para gerenciar a operação.</p>
          </header>

          <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="login-form" novalidate>
            <div class="form-field">
              <label for="email" class="field-label">E-mail</label>
              <div class="input-wrap" [class.has-error]="loginForm.get('email')?.invalid && loginForm.get('email')?.touched">
                <span class="material-symbols-outlined input-icon">mail</span>
                <input
                  id="email"
                  type="email"
                  formControlName="email"
                  placeholder="seu@email.com"
                  autocomplete="email"
                  aria-describedby="email-error"
                >
              </div>
              <p id="email-error" class="field-error" *ngIf="loginForm.get('email')?.invalid && loginForm.get('email')?.touched">
                <span class="material-symbols-outlined">error</span>
                {{ loginForm.get('email')?.errors?.['required'] ? 'E-mail é obrigatório' : 'Informe um e-mail válido' }}
              </p>
            </div>

            <div class="form-field">
              <div class="field-label-row">
                <label for="password" class="field-label">Senha</label>
                <a routerLink="/auth/recuperar-senha" class="forgot-link">Esqueceu a senha?</a>
              </div>
              <div class="input-wrap" [class.has-error]="loginForm.get('password')?.invalid && loginForm.get('password')?.touched">
                <span class="material-symbols-outlined input-icon">lock</span>
                <input
                  id="password"
                  [type]="showPassword ? 'text' : 'password'"
                  formControlName="password"
                  placeholder="Digite sua senha"
                  autocomplete="current-password"
                  aria-describedby="password-error"
                >
                <button
                  type="button"
                  class="toggle-password"
                  (click)="showPassword = !showPassword"
                  [attr.aria-label]="showPassword ? 'Ocultar senha' : 'Mostrar senha'"
                >
                  <span class="material-symbols-outlined">{{ showPassword ? 'visibility_off' : 'visibility' }}</span>
                </button>
              </div>
              <p id="password-error" class="field-error" *ngIf="loginForm.get('password')?.invalid && loginForm.get('password')?.touched">
                <span class="material-symbols-outlined">error</span>
                Senha é obrigatória
              </p>
            </div>

            <div class="remember-row">
              <label class="checkbox-label" for="remember">
                <input type="checkbox" id="remember" formControlName="rememberMe">
                <span>Lembrar-me neste dispositivo</span>
              </label>
            </div>

            <div class="form-alert" *ngIf="loginError" role="alert">
              <span class="material-symbols-outlined">error</span>
              <span>{{ loginError }}</span>
            </div>

            <button type="submit" class="submit-btn" [disabled]="loginForm.invalid || submitting">
              <span *ngIf="!submitting">Entrar</span>
              <span *ngIf="submitting" class="submitting">
                <span class="spinner" aria-hidden="true"></span>
                Entrando...
              </span>
              <span class="material-symbols-outlined" *ngIf="!submitting">arrow_forward</span>
            </button>
          </form>

          <div class="demo-access">
            <div class="demo-access-icon">
              <span class="material-symbols-outlined">key</span>
            </div>
            <div class="demo-access-text">
              <span class="demo-access-title">Ambiente de demonstração</span>
              <span class="demo-access-credentials">demo&#64;tavri.com · demo123</span>
            </div>
            <button type="button" class="demo-access-fill" (click)="fillDemo()">Usar</button>
          </div>

          <div class="demo-access demo-access-saas">
            <div class="demo-access-icon">
              <span class="material-symbols-outlined">admin_panel_settings</span>
            </div>
            <div class="demo-access-text">
              <span class="demo-access-title">Superadmin SaaS</span>
              <span class="demo-access-credentials">admin&#64;tavri.io · admin123</span>
            </div>
            <button type="button" class="demo-access-fill" [disabled]="submitting" (click)="loginSuperadmin()">Entrar</button>
          </div>

          <footer class="login-footer">
            <p>Não tem uma conta? <a routerLink="/auth/ativar-conta">Solicite um convite</a></p>
            <p class="onboarding-link"><a routerLink="/onboarding">Configurar minha transportadora</a> · <a routerLink="/site">Conhecer a TAVRI</a></p>
          </footer>
        </div>
      </main>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
    .login-page {
      min-height: 100vh;
      display: grid;
      grid-template-columns: minmax(420px, 46%) 1fr;
      background-color: var(--tavri-color-surface);
    }

    /* Left brand panel */
    .brand-panel {
      position: relative;
      overflow: hidden;
      background: linear-gradient(155deg, #2B3A4A 0%, #22303F 55%, #1B2733 100%);
      color: #FFFFFF;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 32px 52px 26px;
      box-sizing: border-box;
    }
    .brand-grid {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background-image:
        linear-gradient(rgba(255, 255, 255, 0.035) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255, 255, 255, 0.035) 1px, transparent 1px);
      background-size: 52px 52px;
      mask-image: linear-gradient(180deg, rgba(0, 0, 0, 0.8), transparent 74%);
      -webkit-mask-image: linear-gradient(180deg, rgba(0, 0, 0, 0.8), transparent 74%);
    }
    .brand-panel-glow {
      position: absolute;
      border-radius: 50%;
      pointer-events: none;
      filter: blur(2px);
    }
    .brand-panel-glow-top {
      width: 560px;
      height: 560px;
      top: -260px;
      right: -220px;
      background: radial-gradient(circle, rgba(100, 132, 158, 0.26) 0%, rgba(100, 132, 158, 0) 70%);
    }
    .brand-panel-glow-bottom {
      width: 460px;
      height: 460px;
      bottom: -200px;
      left: -180px;
      background: radial-gradient(circle, rgba(245, 166, 35, 0.13) 0%, rgba(245, 166, 35, 0) 70%);
    }
    .brand-panel-content {
      position: relative;
      z-index: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 26px;
      max-width: 450px;
      width: 100%;
      flex: 1;
    }
    .brand-logo {
      width: 176px;
      height: auto;
      display: block;
      object-fit: contain;
    }
    .brand-copy {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .brand-eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      margin: 0;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: rgba(255, 255, 255, 0.58);
    }
    .brand-eyebrow::before {
      content: '';
      width: 18px;
      height: 1px;
      background: var(--tavri-color-accent);
      flex-shrink: 0;
    }
    .brand-headline {
      margin: 0;
      font-size: 30px;
      line-height: 1.22;
      font-weight: 700;
      letter-spacing: -0.025em;
      color: #FFFFFF;
      max-width: 430px;
    }
    .brand-subtitle {
      margin: 0;
      font-size: 13px;
      line-height: 1.65;
      color: rgba(255, 255, 255, 0.64);
      max-width: 380px;
    }
    .brand-highlights {
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .brand-highlights li {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 11px 13px;
      background: rgba(255, 255, 255, 0.045);
      border: 1px solid rgba(255, 255, 255, 0.075);
      border-radius: 12px;
      transition: background-color 160ms ease, border-color 160ms ease;
    }
    .brand-highlights li:hover {
      background: rgba(255, 255, 255, 0.065);
      border-color: rgba(255, 255, 255, 0.14);
    }
    .highlight-icon {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      background: rgba(245, 166, 35, 0.12);
      border: 1px solid rgba(245, 166, 35, 0.22);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .highlight-icon .material-symbols-outlined {
      font-size: 18px;
      color: #F5A623;
    }
    .highlight-copy {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }
    .highlight-copy strong {
      font-size: 12px;
      font-weight: 600;
      line-height: 1.35;
      color: rgba(255, 255, 255, 0.92);
    }
    .highlight-copy span {
      font-size: 11px;
      line-height: 1.45;
      color: rgba(255, 255, 255, 0.56);
    }
    .brand-stats {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 14px;
      padding-top: 18px;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
    }
    .brand-stats div {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .brand-stats strong {
      font-size: 18px;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: #FFFFFF;
      font-variant-numeric: tabular-nums;
    }
    .brand-stats span {
      font-size: 10px;
      line-height: 1.4;
      color: rgba(255, 255, 255, 0.5);
    }
    .brand-panel-footer {
      position: relative;
      z-index: 1;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin: 20px 0 0;
      font-size: 10px;
      color: rgba(255, 255, 255, 0.4);
    }
    .brand-status {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: rgba(255, 255, 255, 0.5);
      white-space: nowrap;
    }
    .brand-status i {
      display: inline-block;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #34D399;
      box-shadow: 0 0 0 3px rgba(52, 211, 153, 0.14);
    }

    /* Right form panel */
    .login-panel {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 48px 32px;
      box-sizing: border-box;
      background-color: var(--tavri-color-surface);
    }
    .login-container {
      width: 100%;
      max-width: 400px;
    }
    .mobile-brand {
      display: none;
      align-items: center;
      gap: 10px;
      margin-bottom: 28px;
    }
    .mobile-brand-mark {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      background: #2B3A4A;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }
    .mobile-brand-mark img {
      width: 28px;
      height: auto;
    }
    .mobile-brand-name {
      font-size: 18px;
      font-weight: 800;
      letter-spacing: 0.04em;
      color: var(--tavri-color-primary);
    }
    .login-header {
      margin-bottom: 28px;
    }
    .login-eyebrow {
      margin: 0 0 8px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--tavri-color-secondary);
    }
    .login-title {
      margin: 0 0 8px;
      font-size: 28px;
      line-height: 1.2;
      font-weight: 700;
      letter-spacing: -0.025em;
      color: var(--tavri-color-on-surface);
    }
    .login-subtitle {
      margin: 0;
      font-size: 13px;
      line-height: 1.55;
      color: var(--tavri-color-on-surface-variant);
    }
    .login-form {
      display: flex;
      flex-direction: column;
      gap: 18px;
    }
    .form-field {
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .field-label-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .field-label {
      font-size: 12px;
      font-weight: 600;
      color: var(--tavri-color-on-surface);
    }
    .forgot-link {
      font-size: 11px;
      font-weight: 600;
      color: var(--tavri-color-secondary);
      text-decoration: none;
    }
    .forgot-link:hover {
      color: var(--tavri-color-primary);
      text-decoration: underline;
    }
    .input-wrap {
      position: relative;
      display: flex;
      align-items: center;
      height: 46px;
      border: 1px solid var(--tavri-color-outline-variant);
      border-radius: var(--tavri-radius-md);
      background-color: var(--tavri-color-surface);
      transition: border-color 120ms ease, box-shadow 120ms ease;
    }
    .input-wrap:focus-within {
      border-color: var(--tavri-color-primary);
      box-shadow: 0 0 0 3px rgba(43, 58, 74, 0.1);
    }
    .input-wrap.has-error {
      border-color: var(--tavri-color-error);
    }
    .input-wrap.has-error:focus-within {
      box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.1);
    }
    .input-icon {
      position: absolute;
      left: 13px;
      font-size: 18px;
      color: var(--tavri-color-on-surface-variant);
      pointer-events: none;
    }
    .input-wrap input {
      width: 100%;
      height: 100%;
      box-sizing: border-box;
      border: none;
      background: transparent;
      outline: none;
      padding: 0 14px 0 42px;
      font-family: var(--tavri-font-sans);
      font-size: 13px;
      font-weight: 500;
      color: var(--tavri-color-on-surface);
    }
    .input-wrap input::placeholder {
      color: var(--tavri-color-on-surface-variant);
      font-weight: 400;
      opacity: 0.75;
    }
    .input-wrap input:-webkit-autofill {
      -webkit-box-shadow: 0 0 0 1000px #FFFFFF inset;
    }
    .toggle-password {
      position: absolute;
      right: 8px;
      width: 32px;
      height: 32px;
      border: none;
      background: transparent;
      color: var(--tavri-color-on-surface-variant);
      border-radius: var(--tavri-radius-sm);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }
    .toggle-password:hover {
      color: var(--tavri-color-primary);
      background-color: var(--tavri-color-surface-container);
    }
    .toggle-password .material-symbols-outlined {
      font-size: 18px;
    }
    .field-error {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      margin: 0;
      font-size: 11px;
      font-weight: 500;
      color: var(--tavri-color-error);
    }
    .field-error .material-symbols-outlined {
      font-size: 14px;
    }
    .remember-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: -2px;
    }
    .checkbox-label {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      color: var(--tavri-color-on-surface-variant);
      cursor: pointer;
      user-select: none;
    }
    .checkbox-label input[type="checkbox"] {
      width: 15px;
      height: 15px;
      margin: 0;
      accent-color: var(--tavri-color-primary);
      cursor: pointer;
    }
    .form-alert {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      padding: 10px 12px;
      border: 1px solid #FECACA;
      border-radius: var(--tavri-radius);
      background-color: var(--tavri-color-error-container);
      color: var(--tavri-color-on-error-container);
      font-size: 12px;
      line-height: 1.5;
      font-weight: 500;
    }
    .form-alert .material-symbols-outlined {
      font-size: 17px;
      color: var(--tavri-color-error);
    }
    .submit-btn {
      height: 46px;
      width: 100%;
      border: none;
      border-radius: var(--tavri-radius-md);
      background-color: var(--tavri-color-primary);
      color: #FFFFFF;
      font-family: var(--tavri-font-sans);
      font-size: 13px;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      cursor: pointer;
      transition: background-color 120ms ease, transform 120ms ease, box-shadow 120ms ease;
      box-shadow: 0 6px 16px rgba(43, 58, 74, 0.18);
    }
    .submit-btn .material-symbols-outlined {
      font-size: 18px;
    }
    .submit-btn:hover:not(:disabled) {
      background-color: #22303F;
      transform: translateY(-1px);
    }
    .submit-btn:active:not(:disabled) {
      transform: translateY(0);
    }
    .submit-btn:disabled {
      opacity: 0.55;
      cursor: not-allowed;
      box-shadow: none;
    }
    .submitting {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    .spinner {
      width: 15px;
      height: 15px;
      border: 2px solid rgba(255, 255, 255, 0.35);
      border-top-color: #FFFFFF;
      border-radius: 50%;
      animation: spin 0.7s linear infinite;
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    .demo-access {
      margin-top: 26px;
      padding: 12px;
      display: flex;
      align-items: center;
      gap: 10px;
      border: 1px solid var(--tavri-color-outline-variant);
      border-radius: var(--tavri-radius-md);
      background-color: var(--tavri-color-surface-container-low);
    }
    .demo-access-icon {
      width: 32px;
      height: 32px;
      border-radius: 8px;
      background-color: #FFFFFF;
      border: 1px solid var(--tavri-color-outline-variant);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      color: var(--tavri-color-secondary);
    }
    .demo-access-icon .material-symbols-outlined {
      font-size: 17px;
    }
    .demo-access-text {
      display: flex;
      flex-direction: column;
      gap: 1px;
      min-width: 0;
      flex: 1;
    }
    .demo-access-title {
      font-size: 11px;
      font-weight: 600;
      color: var(--tavri-color-on-surface);
    }
    .demo-access-credentials {
      font-family: var(--tavri-font-mono);
      font-size: 10px;
      color: var(--tavri-color-on-surface-variant);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .demo-access-fill {
      height: 30px;
      padding: 0 10px;
      border: 1px solid var(--tavri-color-outline-variant);
      background-color: #FFFFFF;
      border-radius: var(--tavri-radius-sm);
      font-family: var(--tavri-font-sans);
      font-size: 11px;
      font-weight: 600;
      color: var(--tavri-color-primary);
      cursor: pointer;
      transition: background-color 120ms ease, border-color 120ms ease;
    }
    .demo-access-fill:hover {
      background-color: var(--tavri-color-surface-container);
      border-color: var(--tavri-color-outline);
    }
    .demo-access-fill:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }
    .demo-access-saas {
      margin-top: 10px;
      background-color: var(--tavri-color-surface-container);
    }
    .login-footer {
      margin-top: 24px;
      text-align: center;
    }
    .login-footer p {
      margin: 0;
      font-size: 12px;
      color: var(--tavri-color-on-surface-variant);
    }
    .login-footer a {
      color: var(--tavri-color-primary);
      font-weight: 600;
      text-decoration: none;
    }
    .login-footer a:hover {
      text-decoration: underline;
    }
    .login-footer .onboarding-link {
      margin-top: 6px;
      font-size: 11px;
    }

    @media (max-width: 960px) {
      .login-page {
        grid-template-columns: 1fr;
      }
      .brand-panel {
        display: none;
      }
      .login-panel {
        padding: 32px 20px;
        align-items: flex-start;
      }
      .login-container {
        margin-top: 6vh;
      }
      .mobile-brand {
        display: flex;
      }
    }
  `]
})
export class AuthLoginComponent {
  loginForm: FormGroup;
  showPassword = false;
  submitting = false;
  loginError = '';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
      rememberMe: [false]
    });
  }

  async onSubmit() {
    if (this.loginForm.invalid || this.submitting) {
      return;
    }

    this.submitting = true;
    this.loginError = '';

    const { email, password } = this.loginForm.value;
    const success = await this.authService.login(email, password);

    this.submitting = false;

    if (success) {
      const defaultUrl = this.authService.hasRole('superadmin') ? '/saas/dashboard' : '/dashboard';
      const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') ?? defaultUrl;
      this.router.navigateByUrl(returnUrl);
    } else {
      this.loginError = 'Credenciais inválidas. Verifique seu e-mail e senha e tente novamente.';
    }
  }

  fillDemo() {
    this.loginForm.patchValue({
      email: 'demo@tavri.com',
      password: 'demo123'
    });
    this.loginError = '';
  }

  async loginSuperadmin() {
    if (this.submitting) {
      return;
    }
    this.submitting = true;
    this.loginError = '';
    const success = await this.authService.login('admin@tavri.io', 'admin123');
    this.submitting = false;
    if (success) {
      this.router.navigateByUrl('/saas/dashboard');
    } else {
      this.loginError = 'Não foi possível entrar como superadmin. Tente novamente.';
    }
  }
}
