import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { TabViewModule } from 'primeng/tabview';
import { TooltipModule } from 'primeng/tooltip';

type UserStatus = 'active' | 'invited' | 'suspended';

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  branches: string[];
  lastAccess: string;
  mfa: boolean;
  mfaPending?: boolean;
  status: UserStatus;
}

interface RoleCard {
  name: string;
  count: number;
  description: string;
}

interface MatrixRow {
  module: string;
  view: boolean;
  create: boolean;
  approve: boolean;
  export: boolean;
}

const ROLES: RoleCard[] = [
  { name: 'Administrador', count: 3, description: 'Acesso total a módulos, filiais e segurança.' },
  { name: 'Gestor de Operações', count: 6, description: 'Linhas, viagens, frota, motoristas e ocorrências.' },
  { name: 'Analista Financeiro', count: 4, description: 'Medições contratuais, contas e fluxo de caixa.' },
  { name: 'Coordenador Comercial', count: 5, description: 'CRM, empresas clientes, propostas e contratos.' },
  { name: 'Auditoria / Leitura', count: 6, description: 'Consulta irrestrita sem permissão de escrita.' }
];

const MODULES = ['Dashboard executivo', 'CRM e oportunidades', 'Contratos', 'Passageiros', 'Linhas e itinerários', 'Programação e viagens', 'Frota e manutenções', 'Motoristas e escalas', 'Ocorrências', 'Financeiro e medições', 'Relatórios e documentos', 'Configurações e usuários'];
const BRANCH_NAMES = ['SP Capital', 'Campinas', 'ABC Paulista'];

function buildMatrix(role: string): MatrixRow[] {
  const admin = role === 'Administrador';
  const ops = role === 'Gestor de Operações';
  const finance = role === 'Analista Financeiro';
  const commercial = role === 'Coordenador Comercial';
  const auditor = role === 'Auditoria / Leitura';
  return MODULES.map(module => {
    const allowedFor = (): boolean => {
      if (admin) return true;
      if (auditor) return false;
      if (ops) return ['Linhas e itinerários', 'Programação e viagens', 'Frota e manutenções', 'Motoristas e escalas', 'Ocorrências', 'Passageiros'].includes(module);
      if (finance) return ['Financeiro e medições', 'Contratos', 'Relatórios e documentos'].includes(module);
      if (commercial) return ['CRM e oportunidades', 'Contratos', 'Relatórios e documentos'].includes(module);
      return false;
    };
    const canWrite = allowedFor();
    return {
      module,
      view: admin || auditor || allowedFor(),
      create: canWrite,
      approve: admin || finance || ops,
      export: admin || auditor || finance || commercial || ops
    };
  });
}

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule, TableModule, ButtonModule, TagModule, DropdownModule, InputTextModule, DialogModule, TabViewModule, TooltipModule],
  template: `
    <section class="page-header">
      <div>
        <h1 class="page-title">Gestão de usuários e permissões</h1>
        <p class="page-subtitle">Gerencie contas corporativas, papéis operacionais, escopo por filial e políticas de acesso.</p>
      </div>
      <div class="header-actions">
        <button pButton pRipple label="Matriz de permissões" icon="pi pi-sliders-h" class="p-button-secondary" (click)="openMatrix('Administrador')"></button>
        <button pButton pRipple label="Convidar usuário" icon="pi pi-user-plus" class="p-button-primary" (click)="openUserModal()"></button>
      </div>
    </section>

    <div class="success-banner" *ngIf="successMessage">
      <span class="material-symbols-outlined">check_circle</span>
      <span>{{ successMessage }}</span>
    </div>

    <section class="kpi-grid">
      <article class="kpi-card">
        <div class="kpi-icon"><span class="material-symbols-outlined">group</span></div>
        <div class="kpi-body"><span class="kpi-label">Usuários ativos</span><span class="kpi-value">24</span><span class="kpi-sub">3 convites pendentes</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon amber"><span class="material-symbols-outlined">admin_panel_settings</span></div>
        <div class="kpi-body"><span class="kpi-label">Papéis configurados</span><span class="kpi-value">5</span><span class="kpi-sub">Escopo multi-filial ativo</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon"><span class="material-symbols-outlined">apartment</span></div>
        <div class="kpi-body"><span class="kpi-label">Escopo multi-filial</span><span class="kpi-value ok">Ativo</span><span class="kpi-sub">3 filiais cadastradas</span></div>
      </article>
      <article class="kpi-card">
        <div class="kpi-icon green"><span class="material-symbols-outlined">verified_user</span></div>
        <div class="kpi-body"><span class="kpi-label">Adoção de MFA</span><span class="kpi-value">91,7%</span><span class="kpi-sub">22 de 24 contas protegidas</span></div>
      </article>
    </section>

    <article class="card-container">
      <p-tabView [(activeIndex)]="activeTab">
        <p-tabPanel header="Usuários">
          <div class="filters-bar">
            <div class="filter-group">
              <span class="material-symbols-outlined search-icon">search</span>
              <input type="search" pInputText placeholder="Buscar nome ou e-mail..." [(ngModel)]="searchQuery" class="filter-input" aria-label="Buscar usuários">
            </div>
            <p-dropdown [options]="roleFilterOptions" [(ngModel)]="selectedRole" optionLabel="label" optionValue="value" placeholder="Todos os papéis" [style]="{width:'200px'}" styleClass="tavri-dropdown"></p-dropdown>
            <p-dropdown [options]="branchFilterOptions" [(ngModel)]="selectedBranch" optionLabel="label" optionValue="value" placeholder="Todas as filiais" [style]="{width:'190px'}" styleClass="tavri-dropdown"></p-dropdown>
            <p-dropdown [options]="statusFilterOptions" [(ngModel)]="selectedStatus" optionLabel="label" optionValue="value" placeholder="Todos os status" [style]="{width:'180px'}" styleClass="tavri-dropdown"></p-dropdown>
            <button pButton pRipple label="Limpar filtros" icon="pi pi-filter-slash" class="p-button-text p-button-sm users-clear" (click)="clearFilters()"></button>
          </div>

          <p-table *ngIf="filteredUsers.length > 0" [value]="filteredUsers" [paginator]="filteredUsers.length > 10" [rows]="10" responsiveLayout="scroll">
            <ng-template pTemplate="header">
              <tr>
                <th>Usuário</th>
                <th>Papel</th>
                <th>Filiais autorizadas</th>
                <th>Último acesso</th>
                <th>MFA</th>
                <th>Status</th>
                <th style="text-align: right">Ações</th>
              </tr>
            </ng-template>
            <ng-template pTemplate="body" let-user>
              <tr>
                <td>
                  <div class="user-cell">
                    <span class="avatar">{{ initials(user.name) }}</span>
                    <div class="cell-stack">
                      <strong>{{ user.name }}</strong>
                      <span class="muted small">{{ user.email }}</span>
                    </div>
                  </div>
                </td>
                <td>{{ user.role }}</td>
                <td>{{ user.branches.length === 3 ? 'Todas as filiais (3)' : user.branches.join(', ') }}</td>
                <td><span class="mono">{{ user.lastAccess }}</span></td>
                <td>
                  <span class="mfa-cell" [class.pending]="!(user.mfa && !user.mfaPending)">
                    <span class="material-symbols-outlined">verified_user</span>
                    {{ (user.mfa && !user.mfaPending) ? 'Ativo' : 'Pendente' }}
                  </span>
                </td>
                <td><p-tag [value]="statusLabel(user.status)" [severity]="statusSeverity(user.status)"></p-tag></td>
                <td>
                  <div class="row-actions">
                    <button pButton pRipple icon="pi pi-pencil" class="p-button-text p-button-sm" pTooltip="Editar usuário" tooltipPosition="top" aria-label="Editar usuário" (click)="openUserModal(user)"></button>
                    <button *ngIf="user.status === 'invited'" pButton pRipple icon="pi pi-send" class="p-button-text p-button-sm" pTooltip="Reenviar convite" tooltipPosition="top" aria-label="Reenviar convite" (click)="resendInvite(user)"></button>
                  </div>
                </td>
              </tr>
            </ng-template>
          </p-table>

          <div class="empty-state" *ngIf="filteredUsers.length === 0">
            <span class="material-symbols-outlined">person_search</span>
            <strong>Nenhum usuário encontrado</strong>
            <p>Ajuste os filtros aplicados ou limpe a busca para visualizar todas as contas.</p>
            <button pButton pRipple label="Limpar filtros" class="p-button-secondary" (click)="clearFilters()"></button>
          </div>
          <p class="table-footer">Exibindo {{ filteredUsers.length }} de {{ users.length }} registros filtrados (24 usuários no total)</p>
        </p-tabPanel>

        <p-tabPanel header="Papéis e permissões">
          <div class="roles-grid">
            <article class="role-card" *ngFor="let role of roles" (click)="openMatrix(role.name)">
              <div class="role-head">
                <span class="material-symbols-outlined">admin_panel_settings</span>
                <span class="role-count">{{ role.count }}</span>
              </div>
              <h3>{{ role.name }}</h3>
              <p>{{ role.description }}</p>
              <span class="role-action">Editar permissões <span class="material-symbols-outlined">arrow_forward</span></span>
            </article>
          </div>
        </p-tabPanel>
      </p-tabView>
    </article>

    <p-dialog [(visible)]="inviteModalVisible" [header]="editingUser ? 'Editar usuário' : 'Convidar novo usuário'" [modal]="true" [style]="{ width: '520px' }" [draggable]="false" [resizable]="false">
      <form (ngSubmit)="saveUser()" class="user-form">
        <div class="form-field">
          <label>Nome completo <span class="required">*</span></label>
          <input name="userName" type="text" pInputText [(ngModel)]="userForm.name" placeholder="Ex.: Fernanda Costa" />
        </div>
        <div class="form-field">
          <label>E-mail corporativo <span class="required">*</span></label>
          <input name="userEmail" type="email" pInputText [(ngModel)]="userForm.email" placeholder="nome@tavri.com.br" />
        </div>
        <div class="form-field">
          <label>Papel operacional <span class="required">*</span></label>
          <p-dropdown name="role" [options]="roleFormOptions" [(ngModel)]="userForm.role" optionLabel="label" optionValue="value" placeholder="Selecione o papel" [style]="{width:'100%'}" styleClass="tavri-dropdown"></p-dropdown>
        </div>
        <div class="form-field">
          <label>Filiais autorizadas <span class="required">*</span></label>
          <div class="branch-checks">
            <label class="check-item" *ngFor="let branch of branchNames">
              <input type="checkbox" [checked]="userForm.branches.includes(branch)" (change)="toggleBranch(branch, $event)" />
              <span>{{ branch }}</span>
            </label>
          </div>
        </div>
        <label class="check-item mfa-check">
          <input type="checkbox" name="requireMfa" [(ngModel)]="userForm.requireMfa" />
          <span>Exigir autenticação em dois fatores (MFA) no primeiro acesso</span>
        </label>
        <div class="dialog-actions">
          <button type="button" pButton pRipple label="Cancelar" class="p-button-secondary" (click)="inviteModalVisible = false"></button>
          <button type="submit" pButton pRipple [label]="editingUser ? 'Salvar alterações' : 'Enviar convite'" [icon]="editingUser ? 'pi pi-check' : 'pi pi-send'" class="p-button-primary" [disabled]="!canSaveUser"></button>
        </div>
      </form>
    </p-dialog>

    <p-dialog [(visible)]="matrixVisible" [header]="'Matriz de permissões: ' + matrixRole" [modal]="true" [style]="{ width: '720px' }" [draggable]="false" [resizable]="false">
      <div class="matrix-head">
        <label>Papel</label>
        <p-dropdown [options]="matrixRoleOptions" [(ngModel)]="matrixRole" (onChange)="refreshMatrix()" optionLabel="label" optionValue="value" [style]="{width:'260px'}" styleClass="tavri-dropdown"></p-dropdown>
      </div>
      <p-table [value]="matrixRows" responsiveLayout="scroll">
        <ng-template pTemplate="header">
          <tr>
            <th>Módulo da plataforma</th>
            <th style="text-align: center">Visualizar</th>
            <th style="text-align: center">Criar / Editar</th>
            <th style="text-align: center">Aprovar</th>
            <th style="text-align: center">Exportar</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-row>
          <tr>
            <td><strong>{{ row.module }}</strong></td>
            <td style="text-align: center"><span class="perm-icon" [class.ok]="row.view"><span class="material-symbols-outlined">{{ row.view ? 'check_circle' : 'cancel' }}</span></span></td>
            <td style="text-align: center"><span class="perm-icon" [class.ok]="row.create"><span class="material-symbols-outlined">{{ row.create ? 'check_circle' : 'cancel' }}</span></span></td>
            <td style="text-align: center"><span class="perm-icon" [class.ok]="row.approve"><span class="material-symbols-outlined">{{ row.approve ? 'check_circle' : 'cancel' }}</span></span></td>
            <td style="text-align: center"><span class="perm-icon" [class.ok]="row.export"><span class="material-symbols-outlined">{{ row.export ? 'check_circle' : 'cancel' }}</span></span></td>
          </tr>
        </ng-template>
      </p-table>
      <div class="dialog-actions">
        <button pButton pRipple label="Cancelar" class="p-button-secondary" (click)="matrixVisible = false"></button>
        <button pButton pRipple label="Salvar permissões" icon="pi pi-check" class="p-button-primary" (click)="saveMatrix()"></button>
      </div>
    </p-dialog>
  `,
  styles: [`
    :host { display: block; }
    .page-subtitle { margin: 4px 0 0; font-size: 12px; color: var(--text-color-secondary); }
    .success-banner { display: flex; align-items: center; gap: 8px; padding: 10px 14px; margin-bottom: 14px; background: var(--tavri-success-container); border: 1px solid #BBF7D0; color: var(--tavri-on-success-container); border-radius: var(--border-radius); font-size: 12px; font-weight: 500; }
    .success-banner .material-symbols-outlined { font-size: 18px; }
    .kpi-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-bottom: 16px; }
    @media (min-width: 1000px) { .kpi-grid { grid-template-columns: repeat(4, 1fr); } }
    .kpi-card { background: var(--surface-card); border: 1px solid var(--surface-border); border-radius: var(--border-radius-lg); padding: 14px; display: flex; gap: 10px; align-items: flex-start; }
    .kpi-icon { width: 36px; height: 36px; border-radius: var(--border-radius-md); background: #EEF3F7; color: #2B3A4A; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .kpi-icon.amber { background: #FEF6E6; color: #B45309; }
    .kpi-icon.green { background: #ECFDF5; color: #15803D; }
    .kpi-icon .material-symbols-outlined { font-size: 18px; }
    .kpi-body { display: flex; flex-direction: column; gap: 1px; }
    .kpi-label { font-size: 11px; font-weight: 500; color: var(--text-color-secondary); }
    .kpi-value { font-size: 21px; font-weight: 700; line-height: 26px; color: var(--text-color); font-variant-numeric: tabular-nums; }
    .kpi-value.ok { font-size: 16px; color: var(--tavri-on-success-container); padding: 4px 0; }
    .kpi-sub { font-size: 11px; color: var(--text-color-secondary); }
    .card-container { background: var(--surface-card); border: 1px solid var(--surface-border); border-radius: var(--border-radius-lg); padding: 4px 16px 12px; overflow: hidden; }
    :host .filters-bar { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; padding: 12px 0; background: transparent; border: none; border-radius: 0; box-shadow: none; margin-bottom: 10px; }
    :host ::ng-deep .users-clear.p-button { color: var(--text-color-secondary); font-size: 12px; padding: 0 10px; height: 38px; white-space: nowrap; flex-shrink: 0; }
    :host ::ng-deep .users-clear.p-button:hover { background: var(--tavri-color-surface-container); color: var(--text-color); }
    :host ::ng-deep .users-clear.p-button .p-button-icon { font-size: 14px; }
    .filter-group { position: relative; flex: 1 1 220px; min-width: 200px; }
    .search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--text-color-secondary); pointer-events: none; font-size: 18px; }
    .filter-input { padding-left: 38px; width: 100%; height: 38px; font-size: 12px; box-sizing: border-box; }
    :host ::ng-deep .tavri-dropdown .p-dropdown { width: 100%; height: 38px; align-items: center; }
    :host ::ng-deep .tavri-dropdown .p-dropdown-label { padding: 0 10px; font-size: 12px; display: flex; align-items: center; }
    :host ::ng-deep .p-datatable-thead > tr > th { background: var(--surface-card); color: var(--text-color-secondary); font-size: 11px; font-weight: 600; padding: 12px 14px; border-bottom: 1px solid var(--surface-border); }
    :host ::ng-deep .p-datatable-tbody > tr > td { padding: 12px 14px; font-size: 12px; border-bottom: 1px solid var(--surface-border); vertical-align: middle; }
    .user-cell { display: flex; align-items: center; gap: 10px; }
    .avatar { width: 32px; height: 32px; border-radius: 50%; background: var(--tavri-color-primary); color: #fff; display: inline-flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; flex-shrink: 0; }
    .cell-stack { display: flex; flex-direction: column; gap: 1px; }
    .muted { color: var(--text-color-secondary); }
    .small { font-size: 11px; }
    .mono { font-family: var(--tavri-font-mono); font-size: 12px; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .mfa-cell { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 600; color: var(--tavri-on-success-container); }
    .mfa-cell .material-symbols-outlined { font-size: 16px; }
    .mfa-cell.pending { color: var(--tavri-on-warning-container); }
    .row-actions { display: flex; justify-content: flex-end; gap: 2px; }
    .table-footer { margin: 0; padding: 10px 2px; font-size: 11px; color: var(--text-color-secondary); border-top: 1px solid var(--surface-border); }
    .empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; padding: 42px 24px; text-align: center; }
    .empty-state .material-symbols-outlined { font-size: 36px; color: var(--text-color-secondary); opacity: 0.6; }
    .empty-state strong { font-size: 14px; color: var(--text-color); }
    .empty-state p { margin: 0 0 10px; font-size: 12px; color: var(--text-color-secondary); }
    .roles-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; padding: 14px 0; }
    .role-card { border: 1px solid var(--surface-border); border-radius: var(--border-radius-lg); padding: 14px; display: flex; flex-direction: column; gap: 6px; cursor: pointer; transition: border-color 120ms ease, box-shadow 120ms ease; background: var(--surface-card); }
    .role-card:hover { border-color: var(--tavri-color-primary); box-shadow: 0 4px 14px rgba(15, 23, 42, 0.06); }
    .role-head { display: flex; align-items: center; justify-content: space-between; color: var(--tavri-color-secondary); }
    .role-head .material-symbols-outlined { font-size: 20px; }
    .role-count { font-family: var(--tavri-font-mono); font-size: 11px; font-weight: 600; background: var(--surface-container); padding: 2px 8px; border-radius: var(--border-radius-full); color: var(--text-color-secondary); }
    .role-card h3 { margin: 2px 0 0; font-size: 13px; font-weight: 700; color: var(--text-color); }
    .role-card p { margin: 0; font-size: 11px; line-height: 1.5; color: var(--text-color-secondary); min-height: 32px; }
    .role-action { display: inline-flex; align-items: center; gap: 4px; margin-top: 4px; font-size: 11px; font-weight: 600; color: var(--tavri-color-primary); }
    .role-action .material-symbols-outlined { font-size: 14px; }
    .user-form { display: flex; flex-direction: column; gap: 0; }
    .form-field { display: flex; flex-direction: column; gap: 5px; margin-bottom: 12px; }
    .form-field label { font-size: 12px; font-weight: 600; color: var(--text-color); }
    .form-field input[type=text], .form-field input[type=email] { height: 38px; font-size: 12px; box-sizing: border-box; width: 100%; }
    .required { color: var(--tavri-error); }
    .branch-checks { display: flex; flex-wrap: wrap; gap: 12px; padding: 4px 0; }
    .check-item { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 500; color: var(--text-color); cursor: pointer; }
    .check-item input { accent-color: var(--tavri-color-primary); width: 15px; height: 15px; }
    .mfa-check { margin: 4px 0 0; align-items: flex-start; }
    .mfa-check span { font-weight: 500; font-size: 11px; color: var(--text-color-secondary); line-height: 1.4; }
    .dialog-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 16px; }
    .matrix-head { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
    .matrix-head label { font-size: 12px; font-weight: 600; color: var(--text-color); }
    .perm-icon { display: inline-flex; color: var(--tavri-color-error); opacity: 0.65; }
    .perm-icon.ok { color: var(--tavri-on-success-container); opacity: 1; }
    .perm-icon .material-symbols-outlined { font-size: 18px; }
  `]
})
export class UsersComponent {
  private roleStorage = 'tavri_users';

  activeTab = 0;
  searchQuery = '';
  selectedRole = 'all';
  selectedBranch = 'all';
  selectedStatus = 'all';
  successMessage = '';

  roles = ROLES;
  branchNames = [...BRANCH_NAMES];

  users: UserRow[] = this.loadUsers();

  inviteModalVisible = false;
  editingUser: UserRow | null = null;
  userForm = { name: '', email: '', role: '', branches: [] as string[], requireMfa: true };

  matrixVisible = false;
  matrixRole = 'Administrador';
  matrixRows: MatrixRow[] = buildMatrix('Administrador');

  roleFilterOptions = [
    { label: 'Todos os papéis', value: 'all' },
    ...ROLES.map(role => ({ label: role.name, value: role.name }))
  ];

  branchFilterOptions = [
    { label: 'Todas as filiais', value: 'all' },
    ...this.branchNames.map(branch => ({ label: `Filial ${branch}`, value: branch }))
  ];

  statusFilterOptions = [
    { label: 'Todos os status', value: 'all' },
    { label: 'Ativo', value: 'active' },
    { label: 'Convite pendente', value: 'invited' },
    { label: 'Suspenso', value: 'suspended' }
  ];

  roleFormOptions = ROLES.map(role => ({ label: role.name, value: role.name }));
  matrixRoleOptions = ROLES.map(role => ({ label: role.name, value: role.name }));

  private loadUsers(): UserRow[] {
    const initial: UserRow[] = [
      { id: '1', name: 'Ricardo Mendes', email: 'ricardo.mendes@tavri.com.br', role: 'Administrador', branches: [...BRANCH_NAMES], lastAccess: '18/12/2026 14:22', mfa: true, status: 'active' },
      { id: '2', name: 'Camila Ferreira', email: 'camila.ferreira@tavri.com.br', role: 'Gestor de Operações', branches: ['SP Capital', 'Campinas'], lastAccess: '18/12/2026 11:05', mfa: true, status: 'active' },
      { id: '3', name: 'Eduardo Vasconcelos', email: 'eduardo.v@tavri.com.br', role: 'Analista Financeiro', branches: [...BRANCH_NAMES], lastAccess: '17/12/2026 17:48', mfa: true, status: 'active' },
      { id: '4', name: 'Juliana Almeida', email: 'juliana.almeida@tavri.com.br', role: 'Coordenador Comercial', branches: ['SP Capital', 'ABC Paulista'], lastAccess: '18/12/2026 09:30', mfa: true, status: 'active' },
      { id: '5', name: 'Marcos Vinícius', email: 'marcos.vinicius@tavri.com.br', role: 'Despachante de Frota', branches: ['Campinas'], lastAccess: '18/12/2026 08:10', mfa: false, mfaPending: true, status: 'invited' },
      { id: '6', name: 'Patrícia Nogueira', email: 'patricia.nogueira@tavri.com.br', role: 'Auditoria / Leitura', branches: [...BRANCH_NAMES], lastAccess: '10/12/2026 16:02', mfa: true, status: 'suspended' }
    ];
    if (typeof localStorage === 'undefined') return initial;
    try {
      const raw = localStorage.getItem(this.roleStorage);
      if (raw) {
        const parsed = JSON.parse(raw) as UserRow[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch { /* ignore */ }
    return initial;
  }

  private persistUsers() {
    try {
      localStorage.setItem(this.roleStorage, JSON.stringify(this.users));
    } catch { /* ignore */ }
  }

  get filteredUsers(): UserRow[] {
    const query = this.searchQuery.trim().toLowerCase();
    return this.users.filter(user => {
      if (query && !`${user.name} ${user.email}`.toLowerCase().includes(query)) return false;
      if (this.selectedRole !== 'all' && user.role !== this.selectedRole) return false;
      if (this.selectedBranch !== 'all' && !user.branches.includes(this.selectedBranch)) return false;
      if (this.selectedStatus !== 'all' && user.status !== this.selectedStatus) return false;
      return true;
    });
  }

  get canSaveUser(): boolean {
    return Boolean(
      this.userForm.name.trim() &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.userForm.email.trim()) &&
      this.userForm.role &&
      this.userForm.branches.length > 0
    );
  }

  initials(name: string): string {
    return name.split(' ').filter(Boolean).slice(0, 2).map(p => p[0]?.toUpperCase() ?? '').join('');
  }

  statusLabel(status: UserStatus): string {
    return status === 'active' ? 'Ativo' : status === 'invited' ? 'Convite pendente' : 'Suspenso';
  }

  statusSeverity(status: UserStatus): 'success' | 'warn' | 'danger' {
    return status === 'active' ? 'success' : status === 'invited' ? 'warn' : 'danger';
  }

  clearFilters() {
    this.searchQuery = '';
    this.selectedRole = 'all';
    this.selectedBranch = 'all';
    this.selectedStatus = 'all';
  }

  openUserModal(user?: UserRow) {
    if (user) {
      this.editingUser = user;
      this.userForm = {
        name: user.name,
        email: user.email,
        role: user.role,
        branches: [...user.branches],
        requireMfa: user.mfa
      };
    } else {
      this.editingUser = null;
      this.userForm = { name: '', email: '', role: '', branches: [], requireMfa: true };
    }
    this.inviteModalVisible = true;
  }

  toggleBranch(branch: string, event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    if (checked) {
      if (!this.userForm.branches.includes(branch)) this.userForm.branches = [...this.userForm.branches, branch];
    } else {
      this.userForm.branches = this.userForm.branches.filter(b => b !== branch);
    }
  }

  saveUser() {
    if (!this.canSaveUser) return;
    const form = this.userForm;
    if (this.editingUser) {
      this.users = this.users.map(user => user.id === this.editingUser!.id ? {
        ...user,
        name: form.name.trim(),
        email: form.email.trim(),
        role: form.role,
        branches: [...form.branches],
        mfa: form.requireMfa
      } : user);
      this.successMessage = `Usuário ${form.name.trim()} atualizado com sucesso.`;
    } else {
      const newUser: UserRow = {
        id: String(Date.now()),
        name: form.name.trim(),
        email: form.email.trim(),
        role: form.role,
        branches: [...form.branches],
        lastAccess: '—',
        mfa: false,
        mfaPending: true,
        status: 'invited'
      };
      this.users = [newUser, ...this.users];
      this.successMessage = `Convite enviado para ${form.email.trim()}.`;
    }
    this.persistUsers();
    this.inviteModalVisible = false;
  }

  resendInvite(user: UserRow) {
    this.successMessage = `Convite reenviado para ${user.email}.`;
  }

  openMatrix(role: string) {
    this.matrixRole = role;
    this.matrixRows = buildMatrix(role);
    this.matrixVisible = true;
  }

  refreshMatrix() {
    this.matrixRows = buildMatrix(this.matrixRole);
  }

  saveMatrix() {
    this.matrixVisible = false;
    this.successMessage = `Permissões do papel ${this.matrixRole} salvas com sucesso.`;
  }
}
