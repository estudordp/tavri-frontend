import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputSwitchModule } from 'primeng/inputswitch';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';

type SettingsTab =
  | 'perfil'
  | 'usuarios'
  | 'filiais'
  | 'parametros'
  | 'notificacoes'
  | 'integracoes'
  | 'plano'
  | 'seguranca';

interface SettingUser {
  name: string;
  email: string;
  role: string;
  branches: string;
  status: 'active' | 'invited';
}

interface BranchCard {
  name: string;
  matrix?: boolean;
  active: boolean;
  cnpj: string;
  address: string;
  vehicles: number;
  contracts: number;
}

interface NotificationRule {
  key: string;
  title: string;
  description: string;
  enabled: boolean;
}

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, ButtonModule, InputTextModule, InputSwitchModule, TableModule, TagModule, DialogModule],
  template: `
    <section class="page-header">
      <div>
        <h1 class="page-title">Configurações do sistema</h1>
        <p class="page-subtitle">Gerencie perfil, equipe, filiais, regras operacionais, integrações e segurança do tenant.</p>
      </div>
      <div class="header-actions">
        <button pButton pRipple label="Salvar alterações" class="p-button-primary" (click)="saveAll()"></button>
      </div>
    </section>

    <div class="success-banner" *ngIf="successMessage">
      <span class="material-symbols-outlined">check_circle</span>
      <span>{{ successMessage }}</span>
      <button type="button" class="banner-close" (click)="successMessage = ''" aria-label="Fechar aviso">
        <span class="material-symbols-outlined">close</span>
      </button>
    </div>

    <!-- Horizontal Settings Tabs -->
    <div class="settings-tabs" role="tablist" aria-label="Seções de configuração">
      @for (tab of tabs; track tab.id) {
        <button
          type="button"
          role="tab"
          class="settings-tab"
          [class.active]="activeTab === tab.id"
          [attr.aria-selected]="activeTab === tab.id"
          (click)="activeTab = tab.id"
        >{{ tab.label }}</button>
      }
    </div>

    <!-- PERFIL E PREFERÊNCIAS -->
    @if (activeTab === 'perfil') {
      <div class="panel-stack">
        <article class="card-container">
          <h2 class="card-title">Perfil do usuário</h2>
          <p class="card-subtitle">Informações pessoais exibidas em aprovações, medições contratuais e logs de auditoria.</p>
          <div class="profile-row">
            <div class="profile-avatar">RM</div>
            <div class="profile-actions">
              <div class="profile-buttons">
                <button pButton pRipple label="Alterar foto" class="p-button-secondary p-button-sm"></button>
                <button pButton pRipple label="Remover" class="p-button-text p-button-sm"></button>
              </div>
              <span class="muted small">PNG ou JPG até 2 MB.</span>
            </div>
          </div>
          <div class="form-grid">
            <div class="form-field">
              <label for="profileName">Nome completo <span class="required">*</span></label>
              <input id="profileName" name="profileName" type="text" pInputText [(ngModel)]="profile.name" />
            </div>
            <div class="form-field">
              <label for="profileRole">Cargo / Função</label>
              <input id="profileRole" name="profileRole" type="text" pInputText [(ngModel)]="profile.jobTitle" />
            </div>
            <div class="form-field">
              <label for="profileEmail">E-mail corporativo <span class="required">*</span></label>
              <input id="profileEmail" name="profileEmail" type="email" pInputText [(ngModel)]="profile.email" />
            </div>
            <div class="form-field">
              <label for="profilePhone">Telefone comercial</label>
              <input id="profilePhone" name="profilePhone" type="tel" pInputText [(ngModel)]="profile.phone" />
            </div>
          </div>
        </article>

        <article class="card-container">
          <h2 class="card-title">Preferências regionais</h2>
          <p class="card-subtitle">Padrão de idioma, fuso horário das viagens e exibição de moeda.</p>
          <div class="form-grid">
            <div class="form-field">
              <label for="language">Idioma</label>
              <select id="language" name="language" [(ngModel)]="regional.language">
                <option value="pt-BR">Português (Brasil)</option>
                <option value="en-US">English (US)</option>
              </select>
            </div>
            <div class="form-field">
              <label for="dateFormat">Formato de data</label>
              <select id="dateFormat" name="dateFormat" [(ngModel)]="regional.dateFormat">
                <option value="dd/MM/yyyy">DD/MM/AAAA</option>
                <option value="yyyy-MM-dd">AAAA-MM-DD</option>
              </select>
            </div>
            <div class="form-field">
              <label for="timezone">Fuso horário</label>
              <select id="timezone" name="timezone" [(ngModel)]="regional.timezone">
                <option value="America/Sao_Paulo">America/Sao_Paulo (UTC-03:00)</option>
                <option value="America/Manaus">America/Manaus (UTC-04:00)</option>
              </select>
            </div>
          </div>
        </article>
      </div>
    }

    <!-- USUÁRIOS E PERMISSÕES -->
    @if (activeTab === 'usuarios') {
      <article class="card-container">
        <div class="card-head">
          <div>
            <h2 class="card-title">Usuários, papéis e permissões</h2>
            <p class="card-subtitle">Controle de acesso por perfil operacional e escopo de filiais.</p>
          </div>
          <a routerLink="/usuarios" pButton pRipple label="Convidar usuário" icon="pi pi-user-plus" class="p-button-primary"></a>
        </div>
        <p-table [value]="users" responsiveLayout="scroll">
          <ng-template pTemplate="header">
            <tr>
              <th>Usuário</th>
              <th>Papel</th>
              <th>Filiais autorizadas</th>
              <th>Status</th>
              <th style="text-align: right">Ação</th>
            </tr>
          </ng-template>
          <ng-template pTemplate="body" let-user>
            <tr>
              <td>
                <div class="cell-stack">
                  <strong>{{ user.name }}</strong>
                  <span class="muted small">{{ user.email }}</span>
                </div>
              </td>
              <td>{{ user.role }}</td>
              <td>{{ user.branches }}</td>
              <td><p-tag [value]="user.status === 'active' ? 'Ativo' : 'Convite pendente'" [severity]="user.status === 'active' ? 'success' : 'warn'"></p-tag></td>
              <td style="text-align: right">
                <button pButton pRipple [label]="user.status === 'active' ? 'Editar permissões' : 'Reenviar convite'" class="p-button-text p-button-sm" (click)="userAction(user)"></button>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </article>
    }

    <!-- FILIAIS -->
    @if (activeTab === 'filiais') {
      <article class="card-container">
        <div class="card-head">
          <div>
            <h2 class="card-title">Filiais cadastradas</h2>
            <p class="card-subtitle">Unidades operacionais da transportadora com garagem e centro de custo próprios.</p>
          </div>
          <button pButton pRipple label="Nova filial" icon="pi pi-plus" class="p-button-secondary" (click)="openBranchModal()"></button>
        </div>
        <div class="branches-grid">
          <article class="branch-card" *ngFor="let branch of branches">
            <div class="branch-head">
              <strong>{{ branch.name }}</strong>
              <p-tag [value]="branch.active ? 'Ativa' : 'Inativa'" [severity]="branch.active ? 'success' : 'secondary'"></p-tag>
            </div>
            <span class="muted small">CNPJ {{ branch.cnpj }}</span>
            <span class="branch-address">{{ branch.address }}</span>
            <div class="branch-stats">
              <span class="mono">{{ branch.vehicles }} veículos · {{ branch.contracts }} contratos</span>
              <button pButton pRipple label="Gerenciar" class="p-button-text p-button-sm" (click)="branchMessage(branch.name)"></button>
            </div>
          </article>
        </div>
      </article>
    }

    <!-- PARÂMETROS OPERACIONAIS -->
    @if (activeTab === 'parametros') {
      <article class="card-container">
        <h2 class="card-title">Parâmetros de viagem e SLA</h2>
        <p class="card-subtitle">Limites globais utilizados pelo painel operacional e pelo aplicativo do motorista.</p>
        <div class="form-grid">
          <div class="form-field">
            <label for="delayTolerance">Tolerância de atraso (minutos)</label>
            <input id="delayTolerance" name="delayTolerance" type="number" pInputText [(ngModel)]="operational.delayTolerance" />
          </div>
          <div class="form-field">
            <label for="expiryAlertDays">Alerta prévio de vencimento (dias)</label>
            <input id="expiryAlertDays" name="expiryAlertDays" type="number" pInputText [(ngModel)]="operational.expiryAlertDays" />
          </div>
        </div>
        <div class="toggle-list">
          <div class="toggle-row">
            <div class="toggle-text">
              <strong>Bloquear alocação com CNH ou inspeção vencida</strong>
              <span class="muted small">Impede confirmar viagem quando motorista ou veículo possuir documento irregular.</span>
            </div>
            <p-inputSwitch name="blockExpired" [(ngModel)]="operational.blockExpired"></p-inputSwitch>
          </div>
          <div class="toggle-row">
            <div class="toggle-text">
              <strong>Exigir registro de embarque por padrão</strong>
              <span class="muted small">Habilita lista de presença de passageiros na tela do motorista com veículo parado.</span>
            </div>
            <p-inputSwitch name="requireBoarding" [(ngModel)]="operational.requireBoarding"></p-inputSwitch>
          </div>
        </div>
      </article>
    }

    <!-- REGRAS DE NOTIFICAÇÃO -->
    @if (activeTab === 'notificacoes') {
      <article class="card-container">
        <h2 class="card-title">Regras de notificação</h2>
        <p class="card-subtitle">Defina quais eventos disparam alertas no sistema e por e-mail.</p>
        <div class="toggle-list">
          <div class="toggle-row" *ngFor="let rule of notificationRules">
            <div class="toggle-text">
              <strong>{{ rule.title }}</strong>
              <span class="muted small">{{ rule.description }}</span>
            </div>
            <p-inputSwitch [name]="rule.key" [(ngModel)]="rule.enabled"></p-inputSwitch>
          </div>
        </div>
      </article>
    }

    <!-- INTEGRAÇÕES -->
    @if (activeTab === 'integracoes') {
      <div class="panel-stack">
        <article class="card-container">
          <div class="integration-item">
            <div class="integration-info">
              <div class="integration-title">
                <strong>Telemetria &amp; GPS</strong>
                <p-tag value="Conectado" severity="success"></p-tag>
              </div>
              <span class="muted small">Sincroniza odômetro, alertas de velocidade e horários realizados dos veículos.</span>
            </div>
            <button pButton pRipple label="Configurar" class="p-button-secondary p-button-sm" (click)="integrationAction('Telemetria & GPS')"></button>
          </div>
        </article>
        <article class="card-container">
          <div class="integration-item">
            <div class="integration-info">
              <div class="integration-title">
                <strong>ERP Financeiro</strong>
                <p-tag value="Disponível" severity="info"></p-tag>
              </div>
              <span class="muted small">Exportação neutra de medições aprovadas, contas a receber e contas a pagar.</span>
            </div>
            <button pButton pRipple label="Conectar" class="p-button-secondary p-button-sm" (click)="integrationAction('ERP Financeiro')"></button>
          </div>
        </article>
        <article class="card-container">
          <div class="integration-item">
            <div class="integration-info">
              <div class="integration-title">
                <strong>API &amp; Webhooks</strong>
                <p-tag value="2 chaves ativas" severity="success"></p-tag>
              </div>
              <span class="muted small">Integrações customizadas para portais de RH das empresas contratantes.</span>
            </div>
            <button pButton pRipple label="Gerenciar chaves" class="p-button-secondary p-button-sm" (click)="integrationAction('API & Webhooks')"></button>
          </div>
        </article>
      </div>
    }

    <!-- PLANO E ASSINATURA -->
    @if (activeTab === 'plano') {
      <article class="card-container">
        <div class="plan-head">
          <div>
            <span class="plan-label">Assinatura atual</span>
            <h2 class="plan-name">Plano Enterprise · R$ 3.490,00 / mês</h2>
            <p class="card-subtitle">Próxima renovação em 05/01/2027 · Faturamento mensal consolidado</p>
          </div>
          <button pButton pRipple label="Alterar plano" class="p-button-primary" (click)="planAction()"></button>
        </div>
        <div class="usage-list">
          @for (usage of planUsage; track usage.label) {
            <div class="usage-row">
              <div class="usage-head">
                <span>{{ usage.label }}</span>
                <span class="mono">{{ usage.used }} / {{ usage.limit }}</span>
              </div>
              <div class="usage-bar">
                <div class="usage-fill" [style.width.%]="usagePercent(usage)"></div>
              </div>
            </div>
          }
        </div>
      </article>
    }

    <!-- SEGURANÇA E AUDITORIA -->
    @if (activeTab === 'seguranca') {
      <div class="panel-stack">
        <article class="card-container">
          <div class="toggle-row">
            <div class="toggle-text">
              <strong>Autenticação em duas etapas (2FA)</strong>
              <span class="muted small">Exigir verificação em dois fatores para perfis administrativos e financeiros.</span>
            </div>
            <p-inputSwitch name="twoFactor" [(ngModel)]="security.twoFactor"></p-inputSwitch>
          </div>
        </article>

        <article class="card-container">
          <h2 class="card-title">Registro recente de auditoria</h2>
          <p-table [value]="auditLogs" responsiveLayout="scroll">
            <ng-template pTemplate="header">
              <tr>
                <th>Data / Hora</th>
                <th>Usuário</th>
                <th>Evento</th>
                <th>Origem IP</th>
              </tr>
            </ng-template>
            <ng-template pTemplate="body" let-log>
              <tr>
                <td class="mono">{{ log.dateTime }}</td>
                <td>{{ log.user }}</td>
                <td>{{ log.event }}</td>
                <td class="mono">{{ log.ip }}</td>
              </tr>
            </ng-template>
          </p-table>
        </article>

        <article class="card-container danger-zone">
          <div class="toggle-row">
            <div class="toggle-text">
              <strong>Encerrar todas as sessões ativas</strong>
              <span class="muted small">Desconecta todos os usuários da transportadora imediatamente e exige novo login.</span>
            </div>
            <button pButton pRipple label="Encerrar sessões" class="p-button-danger p-button-outlined" (click)="terminateSessions()"></button>
          </div>
        </article>
      </div>
    }

    <p-dialog [(visible)]="branchModalVisible" header="Nova filial" [modal]="true" [style]="{ width: '480px' }" [draggable]="false" [resizable]="false">
      <div class="branch-form">
        <div class="form-field">
          <label>Nome da filial *</label>
          <input name="branchName" type="text" pInputText [(ngModel)]="newBranch.name" placeholder="Ex.: Filial Ribeirão Preto" />
        </div>
        <div class="form-field">
          <label>CNPJ *</label>
          <input name="branchCnpj" type="text" pInputText [(ngModel)]="newBranch.cnpj" placeholder="00.000.000/0001-00" />
        </div>
        <div class="form-field">
          <label>Endereço *</label>
          <input name="branchAddress" type="text" pInputText [(ngModel)]="newBranch.address" placeholder="Rua, número · Bairro, Cidade/UF" />
        </div>
        <div class="dialog-actions">
          <button pButton pRipple label="Cancelar" class="p-button-secondary" (click)="branchModalVisible = false"></button>
          <button pButton pRipple label="Salvar filial" class="p-button-primary" [disabled]="!newBranch.name || !newBranch.cnpj || !newBranch.address" (click)="saveBranch()"></button>
        </div>
      </div>
    </p-dialog>
  `,
  styles: [`
    .page-subtitle { margin: 4px 0 0; font-size: 12px; color: var(--text-color-secondary); }
    .success-banner { display: flex; align-items: center; gap: 8px; padding: 10px 14px; margin-bottom: 14px; background: var(--tavri-success-container); border: 1px solid #BBF7D0; color: var(--tavri-on-success-container); border-radius: var(--border-radius); font-size: 12px; font-weight: 500; }
    .success-banner .material-symbols-outlined { font-size: 18px; }
    .banner-close { margin-left: auto; border: none; background: transparent; color: inherit; cursor: pointer; display: inline-flex; padding: 2px; }
    .banner-close .material-symbols-outlined { font-size: 16px; }

    .settings-tabs { display: flex; flex-wrap: wrap; gap: 4px 20px; border-bottom: 1px solid var(--surface-border); margin-bottom: 18px; }
    .settings-tab { border: none; background: transparent; padding: 0 0 12px; border-bottom: 2px solid transparent; font-family: var(--font-family); font-size: 13px; font-weight: 600; color: var(--text-color-secondary); cursor: pointer; white-space: nowrap; }
    .settings-tab:hover { color: var(--text-color); }
    .settings-tab.active { color: var(--text-color); border-bottom-color: var(--tavri-color-primary); }

    .panel-stack { display: flex; flex-direction: column; gap: 14px; }
    .card-container { background: var(--surface-card); border: 1px solid var(--surface-border); border-radius: var(--border-radius-lg); padding: 18px; margin-bottom: 14px; }
    .panel-stack .card-container { margin-bottom: 0; }
    .card-title { margin: 0 0 4px; font-size: 14px; font-weight: 600; color: var(--text-color); }
    .card-subtitle { margin: 0 0 14px; font-size: 12px; color: var(--text-color-secondary); line-height: 1.5; }
    .card-head { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 10px; }
    .card-head .card-subtitle { margin-bottom: 0; }

    .profile-row { display: flex; align-items: center; gap: 14px; margin: 14px 0 16px; }
    .profile-avatar { width: 54px; height: 54px; border-radius: 50%; background: var(--tavri-color-primary); color: #fff; display: inline-flex; align-items: center; justify-content: center; font-size: 16px; font-weight: 700; flex-shrink: 0; }
    .profile-actions { display: flex; flex-direction: column; gap: 4px; }
    .profile-buttons { display: flex; gap: 6px; }

    .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; }
    .form-field { display: flex; flex-direction: column; gap: 5px; }
    .form-field label { font-size: 12px; font-weight: 600; color: var(--text-color); }
    .form-field input[type=text], .form-field input[type=email], .form-field input[type=tel], .form-field input[type=number], .form-field select { height: 38px; border: 1px solid var(--surface-border); border-radius: var(--border-radius-md); padding: 0 10px; font-family: var(--font-family); font-size: 12px; color: var(--text-color); background: var(--surface-card); box-sizing: border-box; width: 100%; outline: none; }
    .form-field input:focus, .form-field select:focus { border-color: var(--tavri-color-primary); box-shadow: 0 0 0 3px rgba(43, 58, 74, 0.1); }
    .required { color: var(--tavri-error); }

    .cell-stack { display: flex; flex-direction: column; gap: 1px; }
    .muted { color: var(--text-color-secondary); }
    .small { font-size: 11px; }
    .mono { font-family: var(--tavri-font-mono); font-size: 12px; font-variant-numeric: tabular-nums; white-space: nowrap; }
    :host ::ng-deep .p-datatable-thead > tr > th { background: var(--surface-card); color: var(--text-color-secondary); font-size: 11px; font-weight: 600; padding: 10px 14px; border-bottom: 1px solid var(--surface-border); }
    :host ::ng-deep .p-datatable-tbody > tr > td { padding: 10px 14px; font-size: 12px; border-bottom: 1px solid var(--surface-border); vertical-align: middle; }

    .branches-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px; margin-top: 12px; }
    .branch-card { border: 1px solid var(--surface-border); border-radius: var(--border-radius-lg); padding: 14px; display: flex; flex-direction: column; gap: 4px; }
    .branch-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .branch-head strong { font-size: 13px; font-weight: 700; color: var(--text-color); }
    .branch-address { font-size: 12px; color: var(--text-color); margin-top: 4px; }
    .branch-stats { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 8px; padding-top: 8px; border-top: 1px solid var(--surface-border); }

    .toggle-list { display: flex; flex-direction: column; gap: 0; margin-top: 8px; }
    .toggle-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 18px; padding: 14px 0; border-bottom: 1px solid var(--surface-border); }
    .toggle-row:last-child { border-bottom: none; }
    .toggle-text { display: flex; flex-direction: column; gap: 2px; }
    .toggle-text strong { font-size: 13px; font-weight: 600; color: var(--text-color); }
    .panel-stack .card-container .toggle-row { border-bottom: none; padding: 0; }

    .integration-item { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px; }
    .integration-info { display: flex; flex-direction: column; gap: 4px; max-width: 640px; }
    .integration-title { display: flex; align-items: center; gap: 8px; }
    .integration-title strong { font-size: 13px; font-weight: 700; color: var(--text-color); }

    .plan-head { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 14px; margin-bottom: 18px; }
    .plan-label { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-color-secondary); }
    .plan-name { margin: 6px 0 4px; font-size: 18px; font-weight: 700; color: var(--text-color); }
    .plan-head .card-subtitle { margin: 0; }
    .usage-list { display: flex; flex-direction: column; gap: 14px; }
    .usage-head { display: flex; justify-content: space-between; font-size: 12px; color: var(--text-color); margin-bottom: 5px; }
    .usage-bar { height: 8px; border-radius: 999px; background: var(--surface-container); overflow: hidden; }
    .usage-fill { height: 100%; border-radius: 999px; background: var(--tavri-color-secondary); }

    .danger-zone { border-color: #FECACA; }
    .branch-form { display: flex; flex-direction: column; }
    .branch-form .form-field { margin-bottom: 12px; }
    .dialog-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 6px; }
  `]
})
export class SettingsComponent {
  activeTab: SettingsTab = 'perfil';
  successMessage = '';

  tabs: { id: SettingsTab; label: string }[] = [
    { id: 'perfil', label: 'Perfil e preferências' },
    { id: 'usuarios', label: 'Usuários e permissões' },
    { id: 'filiais', label: 'Filiais' },
    { id: 'parametros', label: 'Parâmetros operacionais' },
    { id: 'notificacoes', label: 'Regras de notificação' },
    { id: 'integracoes', label: 'Integrações' },
    { id: 'plano', label: 'Plano e assinatura' },
    { id: 'seguranca', label: 'Segurança e auditoria' }
  ];

  profile = {
    name: 'Ricardo Mendes',
    jobTitle: 'Administrador Geral',
    email: 'ricardo.mendes@tavri.com.br',
    phone: '(11) 3490-8210'
  };

  regional = {
    language: 'pt-BR',
    dateFormat: 'dd/MM/yyyy',
    timezone: 'America/Sao_Paulo'
  };

  users: SettingUser[] = [
    { name: 'Ricardo Mendes', email: 'ricardo.mendes@tavri.com.br', role: 'Administrador Geral', branches: 'Todas (3)', status: 'active' },
    { name: 'Camila Duarte', email: 'camila.duarte@tavri.com.br', role: 'Coordenadora de Operações', branches: 'SP Capital, ABC Paulista', status: 'active' },
    { name: 'Eduardo Nogueira', email: 'eduardo.nogueira@tavri.com.br', role: 'Analista Financeiro', branches: 'Todas (3)', status: 'invited' }
  ];

  branches: BranchCard[] = [
    { name: 'Filial SP Capital (Matriz)', matrix: true, active: true, cnpj: '14.820.110/0001-42', address: 'Av. Marginal Tietê, 4.200 · Barra Funda, São Paulo/SP', vehicles: 48, contracts: 22 },
    { name: 'Filial Campinas', active: true, cnpj: '14.820.110/0002-23', address: 'Rod. Anhanguera, Km 98 · Jardim Nova Europa, Campinas/SP', vehicles: 28, contracts: 12 },
    { name: 'Filial ABC Paulista', active: true, cnpj: '14.820.110/0003-04', address: 'Av. Piraporinha, 1.150 · Diadema/SP', vehicles: 18, contracts: 8 }
  ];

  operational = {
    delayTolerance: 10,
    expiryAlertDays: 30,
    blockExpired: true,
    requireBoarding: true
  };

  notificationRules: NotificationRule[] = [
    { key: 'trip_incident', title: 'Atraso ou ocorrência em viagem', description: 'Notifica imediatamente o coordenador operacional da filial.', enabled: true },
    { key: 'expiry', title: 'Vencimento de contratos e documentos', description: 'Resumo diário para comercial, frota e diretoria.', enabled: true },
    { key: 'measurement', title: 'Medição contratual aguardando aprovação', description: 'Envia lembrete ao financeiro e ao responsável pelo contrato.', enabled: true }
  ];

  planUsage = [
    { label: 'Veículos ativos', used: 94, limit: 150 },
    { label: 'Usuários internos', used: 24, limit: 40 },
    { label: 'Filiais', used: 3, limit: 10 }
  ];

  security = { twoFactor: true };

  auditLogs = [
    { dateTime: '18/12/2026 17:12', user: 'Ricardo Mendes', event: 'Aprovou medição CTR-2026-014', ip: '189.40.112.18' },
    { dateTime: '18/12/2026 14:35', user: 'Camila Duarte', event: 'Atualizou escala de motoristas (Filial SP)', ip: '189.40.112.44' }
  ];

  branchModalVisible = false;
  newBranch = { name: '', cnpj: '', address: '' };

  usagePercent(usage: { used: number; limit: number }): number {
    return Math.min(100, Math.round((usage.used / usage.limit) * 100));
  }

  notify(message: string) {
    this.successMessage = message;
    setTimeout(() => {
      if (this.successMessage === message) this.successMessage = '';
    }, 4500);
  }

  saveAll() {
    this.notify('Alterações salvas com sucesso.');
  }

  userAction(user: SettingUser) {
    if (user.status === 'invited') {
      this.notify(`Convite reenviado para ${user.email}.`);
    } else {
      this.notify(`Permissões de ${user.name} atualizadas.`);
    }
  }

  branchMessage(name: string) {
    this.notify(`Gestão da ${name} aberta para configuração.`);
  }

  openBranchModal() {
    this.newBranch = { name: '', cnpj: '', address: '' };
    this.branchModalVisible = true;
  }

  saveBranch() {
    if (!this.newBranch.name || !this.newBranch.cnpj || !this.newBranch.address) return;
    this.branches = [...this.branches, {
      name: this.newBranch.name,
      active: true,
      cnpj: this.newBranch.cnpj,
      address: this.newBranch.address,
      vehicles: 0,
      contracts: 0
    }];
    this.branchModalVisible = false;
    this.notify(`Filial ${this.newBranch.name} cadastrada com sucesso.`);
  }

  integrationAction(name: string) {
    this.notify(`Integração ${name}: configuração aberta.`);
  }

  planAction() {
    this.notify('Plano e assinatura: alteração de plano aberta.');
  }

  terminateSessions() {
    this.notify('Todas as sessões ativas foram encerradas.');
  }
}
