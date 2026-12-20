# Status dos Módulos - Tavri Frontend

> Atualizado após correção dos erros de compilação/runtime e validação com `ng serve` + smoke test das rotas.
> **Importante:** a maioria das telas é um scaffold visual com dados mock estáticos/hardcoded. Ainda não há integração real com backend, CRUD persistente, validação de formulários, autorização por papéis/permissões nem estados completos de loading/erro/vazio.

## Como executar

```bash
npm start          # http://127.0.0.1:4200 (dev server)
npm run build      # build development
npm run build:prod # build production (fileReplacements usa environment.prod.ts)
```

- Login de demonstração (modo mock): `demo@tavri.com` / `demo123`
- `environment.ts` (`mockMode: true`) carrega dados de `mocks/api/*.json` servidos em `/assets/mocks/api/*.json` (mapeado no `angular.json`).
- `environment.prod.ts` (`mockMode: false`) chama a API real em `apiUrl`.
- Tema PrimeNG 18 com preset `Aura` customizado (@primeng/themes) e tokens TAVRI em `src/styles`.

## ✅ Telas implementadas (UI navegável com dados mock)

### Dashboard
- [x] `executive-dashboard.component.ts` - KPIs, gráfico, alertas e tabela (dados estáticos)
- [ ] Ainda não consome `DashboardService` para exibir KPIs/viagens recentes

### Operação
- [x] `operational-panel.component.ts` - Painel operacional (filtros, tabela, drawer, modal de substituição, modal de ocorrência; ações apenas em memória/console)

### CRM / Comercial
- [x] `crm-dashboard.component.ts` - Pipeline Kanban com dados mock
- [x] `opportunities.component.ts` - Lista de oportunidades (mock)
- [x] `companies.component.ts` - Lista de empresas (mock)
- [x] `proposals.component.ts` - Lista de propostas (mock)

### Contratos
- [x] `contracts-list.component.ts` - Lista de contratos (mock)
- [x] `contract-form.component.ts` - Criar/editar (mock; salvar apenas navega/console)
- [x] `contract-detail.component.ts` - Detalhe do contrato (mock)

### Passageiros
- [x] `passengers-list.component.ts` - Lista de passageiros (mock)
- [x] `passenger-detail.component.ts` - Detalhe do passageiro (mock)
- [ ] `import-passenger.component.ts` - Apenas UI de upload; sem leitura/validação CSV, sem persistência

### Linhas
- [x] `routes-list.component.ts` - Lista de linhas (mock)
- [ ] Itinerários, paradas, versões, calendários e turnos não implementados

### Viagens
- [x] `trips-list.component.ts` - Lista de viagens (mock)
- [x] `trip-create.component.ts` - Formulário de agendamento (mock; console)
- [x] `trip-detail.component.ts` - Detalhe da viagem (mock)

### Frota & Motoristas
- [x] `vehicles.component.ts` - Lista de veículos (mock)
- [x] `drivers.component.ts` - Lista de motoristas (mock)
- [ ] Manutenções, inspeções, documentos e escalas: rotas placeholder "Em desenvolvimento"

### Administração
- [x] `occurrences.component.ts` - Lista de ocorrências (mock)
- [x] `reports.component.ts` - Relatórios com gráficos Chart.js (mock)
- [x] `documents.component.ts` - Lista de documentos (mock; sem upload/download real)
- [x] `settings.component.ts` - Formulário de configurações (mock; console)
- [ ] Notificações: rota placeholder
- [ ] Usuários, papéis e permissões: rota placeholder

### Financeiro
- [x] `finance-dashboard.component.ts` - Visão financeira com KPIs e contas a receber (mock)
- [ ] Medições/faturamento, contas a pagar, despesas, conciliação: rotas placeholder

### SaaS (Multi-tenant)
- [x] `saas-layout.component.ts` - Layout com menu lateral
- [x] `global-dashboard.component.ts` - Visão global (mock)
- [x] `tenants.component.ts` - Transportadoras (mock)
- [x] `plans.component.ts` - Planos (mock)
- [x] `billing.component.ts` - Cobrança (mock)
- [x] `audit.component.ts` - Auditoria (mock)

### Portal Contratante
- [x] `portal-layout.component.ts` - Layout simplificado com navegação
- [x] `dashboard.component.ts` - Dashboard cliente (mock)
- [x] `trips.component.ts` - Minhas viagens (mock)
- [x] `passengers.component.ts` - Passageiros (mock)
- [x] `documents.component.ts` - Documentos (mock)
- [ ] `import-passengers.component.ts` existe, mas não está roteado e não é funcional

### App Motorista
- [x] `driver-app.component.ts` - Layout mobile-first
- [x] `trips.component.ts` - Viagens do motorista (mock)
- [x] `trip-detail.component.ts` - Detalhe da viagem (mock)
- [x] `profile.component.ts` - Perfil (mock; console)

## ⏳ Pendências principais (vs. documentação)

1. **Integração com API real**
   - Criar services por módulo (hoje só `AuthService` usa mock do `auth.json` e `DashboardService` está preparado para mock/API).
   - Estados de loading, erro, vazio e sucesso em todas as telas.
   - Paginação/filtros/ordenação no servidor.

2. **Autenticação e autorização**
   - Guards de papel/permissão não aplicados nas rotas; `roleGuard` e `tenantGuard` existem mas não estão em uso.
   - Sem recuperação de senha, convite, MFA, logout na UI, histórico de acessos.
   - Separação de acesso SaaS/tenant/portal/motorista ainda apenas por layout.

3. **CRUD e formulários**
   - Ações de criar/editar/excluir são majoritariamente `console.log` ou botões sem handler.
   - Sem validação inline, confirmação de ações destrutivas, toasts ou tratamento de erro.
   - Importação CSV/XLSX de passageiros não implementada.

4. **Módulos ainda ausentes**
   - Usuários/papéis/permissões, notificações, manutenções/inspeções, escalas, medição/faturamento, contas a pagar/despesas, comunicação, IA, onboarding, detalhes de empresa/veículo/motorista, itinerários/paradas.
   - Rotas placeholder criadas para manter o menu funcional.

5. **Multi-tenant e dados**
   - `TenantService` tem dados fixos; não há troca real de tenant/contexto na API.
   - `tenantInterceptor` envia `X-Tenant-ID`, mas backend ainda não existe neste repositório.

6. **Qualidade**
   - Sem testes unitários/E2E, sem tratamento de acessibilidade/responsividade completo, sem revisão de segurança/LGPD no frontend.

## 🗂 Estrutura de Arquivos

```
src/app/
├── core/               # Auth/Tenant services, guards, interceptors, models
├── shared/             # Layout principal, sidebar, header, tenant selector, navigation
├── modules/
│   ├── identity/       # Auth (login)
│   ├── dashboard/      # Executive dashboard
│   ├── scheduling/     # Operational panel
│   ├── crm/            # Comercial
│   ├── contracts/      # Contratos
│   ├── passengers/     # Passageiros
│   ├── routes/         # Linhas e itinerários
│   ├── trips/          # Viagens
│   ├── fleet/          # Veículos
│   ├── drivers/        # Motoristas
│   ├── occurrences/    # Ocorrências
│   ├── reporting/      # Relatórios
│   ├── finance/        # Financeiro
│   ├── documents/      # Documentos
│   ├── settings/       # Configurações
│   ├── saas/           # Painel multi-tenant
│   ├── contractor-portal/ # Portal cliente
│   ├── driver-app/     # App motorista
│   └── shared/         # Placeholder
mocks/api/              # JSONs de mock (copiados para /assets/mocks no build)
```
