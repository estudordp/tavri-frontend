import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

const placeholder = (title: string, description: string, icon: string) => ({
  loadComponent: () => import('./modules/shared/placeholder/placeholder.component').then(m => m.PlaceholderComponent),
  data: { breadcrumb: title, title, description, icon }
});

export const routes: Routes = [
  { path: 'site', loadComponent: () => import('./modules/site/site.component').then(m => m.SiteComponent) },
  { path: 'institucional', redirectTo: 'site', pathMatch: 'full' },
  { path: 'login', loadComponent: () => import('./modules/identity/auth/login/auth-login.component').then(m => m.AuthLoginComponent) },
  { path: 'onboarding', loadComponent: () => import('./modules/identity/auth/onboarding/onboarding.component').then(m => m.OnboardingComponent) },
  { path: 'auth', loadChildren: () => import('./modules/identity/auth.routes').then(m => m.AUTH_ROUTES) },

  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./shared/layout/main-layout.component').then(m => m.MainLayoutComponent),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },

      // ============ Dashboard ============
      { path: 'dashboard', loadComponent: () => import('./modules/dashboard/executive/executive-dashboard.component').then(m => m.ExecutiveDashboardComponent), data: { breadcrumb: 'Dashboard' } },

      // ============ Operação ============
      { path: 'operacional', loadComponent: () => import('./modules/scheduling/operational-panel/operational-panel.component').then(m => m.OperationalPanelComponent), data: { breadcrumb: 'Painel operacional' } },

      // ============ Comercial / CRM ============
      { path: 'comercial', children: [
        { path: '', redirectTo: 'crm', pathMatch: 'full' },
        { path: 'crm', loadComponent: () => import('./modules/crm/crm-dashboard/crm-dashboard.component').then(m => m.CrmDashboardComponent), data: { breadcrumb: 'CRM' } },
        { path: 'oportunidades', loadComponent: () => import('./modules/crm/opportunities/opportunities.component').then(m => m.OpportunitiesComponent), data: { breadcrumb: 'Oportunidades' } },
        { path: 'empresas', loadComponent: () => import('./modules/crm/companies/companies.component').then(m => m.CompaniesComponent), data: { breadcrumb: 'Empresas' } },
        { path: 'propostas', loadComponent: () => import('./modules/crm/proposals/proposals.component').then(m => m.ProposalsComponent), data: { breadcrumb: 'Propostas' } }
      ] },

      // ============ Contratos ============
      { path: 'contratos', children: [
        { path: '', loadComponent: () => import('./modules/contracts/contracts-list/contracts-list.component').then(m => m.ContractsListComponent), data: { breadcrumb: 'Contratos' } },
        { path: 'novo', loadComponent: () => import('./modules/contracts/contract-form/contract-form.component').then(m => m.ContractFormComponent), data: { breadcrumb: 'Novo contrato' } },
        { path: ':id', loadComponent: () => import('./modules/contracts/contract-detail/contract-detail.component').then(m => m.ContractDetailComponent), data: { breadcrumb: 'Detalhe' } },
        { path: ':id/editar', loadComponent: () => import('./modules/contracts/contract-form/contract-form.component').then(m => m.ContractFormComponent), data: { breadcrumb: 'Editar' } }
      ] },

      // ============ Passageiros ============
      { path: 'passageiros', children: [
        { path: '', loadComponent: () => import('./modules/passengers/passengers-list/passengers-list.component').then(m => m.PassengersListComponent), data: { breadcrumb: 'Passageiros' } },
        { path: 'importar', loadComponent: () => import('./modules/passengers/import-passenger/import-passenger.component').then(m => m.PassengerImportComponent), data: { breadcrumb: 'Importar passageiros' } },
        { path: ':id', loadComponent: () => import('./modules/passengers/passenger-detail/passenger-detail.component').then(m => m.PassengerDetailComponent), data: { breadcrumb: 'Detalhe' } }
      ] },

      // ============ Linhas e itinerários ============
      { path: 'linhas', loadComponent: () => import('./modules/routes/routes-list/routes-list.component').then(m => m.RoutesListComponent), data: { breadcrumb: 'Linhas e itinerários' } },

      // ============ Programação e viagens ============
      { path: 'viagens', children: [
        { path: '', loadComponent: () => import('./modules/trips/trips-list/trips-list.component').then(m => m.TripsListComponent), data: { breadcrumb: 'Programação e viagens' } },
        { path: 'agendar', redirectTo: '', pathMatch: 'full' },
        { path: ':id', loadComponent: () => import('./modules/trips/trip-detail/trip-detail.component').then(m => m.TripDetailComponent), data: { breadcrumb: 'Detalhe da viagem' } }
      ] },

      // ============ Frota ============
      { path: 'veiculos', loadComponent: () => import('./modules/fleet/vehicles/vehicles.component').then(m => m.VehiclesComponent), data: { breadcrumb: 'Frota' } },
      { path: 'manutencoes', loadComponent: () => import('./modules/fleet/vehicles/vehicles.component').then(m => m.VehiclesComponent), data: { breadcrumb: 'Manutenções', initialTab: 'maintenance' } },

      // ============ Motoristas / Pessoas ============
      { path: 'motoristas', loadComponent: () => import('./modules/drivers/drivers.component').then(m => m.DriversComponent), data: { breadcrumb: 'Motoristas e escalas' } },
      { path: 'escalas', loadComponent: () => import('./modules/drivers/drivers.component').then(m => m.DriversComponent), data: { breadcrumb: 'Escalas', initialTab: 'schedule' } },
      { path: 'usuarios', loadComponent: () => import('./modules/identity/users/users.component').then(m => m.UsersComponent), data: { breadcrumb: 'Usuários e permissões' } },

      // ============ Ocorrências ============
      { path: 'ocorrencias', loadComponent: () => import('./modules/occurrences/occurrences.component').then(m => m.OccurrencesComponent), data: { breadcrumb: 'Ocorrências' } },

      // ============ Financeiro ============
      { path: 'financeiro', data: { breadcrumb: 'Financeiro' }, children: [
        { path: '', loadComponent: () => import('./modules/finance/finance-dashboard/finance-dashboard.component').then(m => m.FinanceDashboardComponent), data: { breadcrumb: 'Visão financeira e medições', tab: 'cash' } },
        { path: 'medicoes', loadComponent: () => import('./modules/finance/finance-dashboard/finance-dashboard.component').then(m => m.FinanceDashboardComponent), data: { breadcrumb: 'Visão financeira e medições', tab: 'measurements' } },
        { path: 'receber', loadComponent: () => import('./modules/finance/finance-dashboard/finance-dashboard.component').then(m => m.FinanceDashboardComponent), data: { breadcrumb: 'Visão financeira e medições', tab: 'accounts' } },
        { path: 'pagar', loadComponent: () => import('./modules/finance/finance-dashboard/finance-dashboard.component').then(m => m.FinanceDashboardComponent), data: { breadcrumb: 'Visão financeira e medições', tab: 'accounts' } },
        { path: 'despesas', loadComponent: () => import('./modules/finance/finance-dashboard/finance-dashboard.component').then(m => m.FinanceDashboardComponent), data: { breadcrumb: 'Visão financeira e medições', tab: 'accounts' } }
      ] },

      // ============ Relatórios e documentos ============
      { path: 'relatorios', loadComponent: () => import('./modules/reporting/reports.component').then(m => m.ReportsComponent), data: { breadcrumb: 'Relatórios', initialTab: 'reports' } },
      { path: 'documentos', loadComponent: () => import('./modules/reporting/reports.component').then(m => m.ReportsComponent), data: { breadcrumb: 'Documentos', initialTab: 'documents' } },

      // ============ Notificações ============
      { path: 'notificacoes', ...placeholder('Notificações', 'Central de notificações ainda não implementada.', 'notifications') },

      // ============ Configurações ============
      { path: 'configuracoes', loadComponent: () => import('./modules/settings/settings.component').then(m => m.SettingsComponent), data: { breadcrumb: 'Configurações do sistema' } }
    ]
  },

  // SaaS Super Admin (layout separado)
  { path: 'saas', canActivate: [authGuard], loadComponent: () => import('./modules/saas/saas-layout/saas-layout.component').then(m => m.SaasLayoutComponent), children: [
    { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    { path: 'dashboard', loadComponent: () => import('./modules/saas/global-dashboard/global-dashboard.component').then(m => m.GlobalDashboardComponent), data: { breadcrumb: 'Visão global' } },
    { path: 'tenants', redirectTo: 'dashboard', pathMatch: 'full' },
    { path: 'planos', loadComponent: () => import('./modules/saas/plans/plans.component').then(m => m.PlansComponent), data: { breadcrumb: 'Planos e assinaturas' } },
    { path: 'cobranca', loadComponent: () => import('./modules/saas/billing/billing.component').then(m => m.BillingComponent), data: { breadcrumb: 'Status de cobrança' } },
    { path: 'uso', loadComponent: () => import('./modules/saas/usage/saas-usage.component').then(m => m.SaasUsageComponent), data: { breadcrumb: 'Uso da plataforma' } },
    { path: 'suporte', loadComponent: () => import('./modules/saas/support/saas-support.component').then(m => m.SaasSupportComponent), data: { breadcrumb: 'Suporte' } },
    { path: 'auditoria', loadComponent: () => import('./modules/saas/audit/audit.component').then(m => m.AuditComponent), data: { breadcrumb: 'Auditoria global' } }
  ] },

  // Portal da empresa contratante (layout simplificado)
  { path: 'portal', canActivate: [authGuard], loadComponent: () => import('./modules/contractor-portal/portal-layout/portal-layout.component').then(m => m.PortalLayoutComponent), children: [
    { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    { path: 'dashboard', loadComponent: () => import('./modules/contractor-portal/dashboard/dashboard.component').then(m => m.PortalDashboardComponent), data: { breadcrumb: 'Empresa' } },
    { path: 'viagens', redirectTo: 'dashboard', pathMatch: 'full' },
    { path: 'passageiros', redirectTo: 'dashboard', pathMatch: 'full' },
    { path: 'documentos', redirectTo: 'dashboard', pathMatch: 'full' }
  ] },

  // App driver mobile-first (sem sidebar)
  { path: 'motorista', canActivate: [authGuard], loadComponent: () => import('./modules/driver-app/driver-app.component').then(m => m.DriverAppComponent), children: [
    { path: '', redirectTo: 'viagem-atual', pathMatch: 'full' },
    { path: 'viagem-atual', loadComponent: () => import('./modules/driver-app/active-trip/active-trip.component').then(m => m.DriverActiveTripComponent), data: { breadcrumb: 'Viagem atual' } },
    { path: 'viagens', loadComponent: () => import('./modules/driver-app/trips/trips.component').then(m => m.DriverTripsComponent), data: { breadcrumb: 'Minhas viagens' } },
    { path: 'viagens/:id', loadComponent: () => import('./modules/driver-app/trip-detail/trip-detail.component').then(m => m.DriverTripDetailComponent), data: { breadcrumb: 'Detalhe' } },
    { path: 'embarque', loadComponent: () => import('./modules/driver-app/boarding/boarding.component').then(m => m.DriverBoardingComponent), data: { breadcrumb: 'Embarque' } },
    { path: 'perfil', loadComponent: () => import('./modules/driver-app/profile/profile.component').then(m => m.DriverProfileComponent), data: { breadcrumb: 'Perfil' } }
  ] },

  { path: '**', redirectTo: 'dashboard' }
];
