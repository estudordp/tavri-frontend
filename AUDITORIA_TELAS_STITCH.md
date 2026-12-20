# Auditoria — Telas Stitch × Implementação Angular

**Data:** 19/12/2026
**Atualização P0 (19/12/2026):** Painel operacional, Contratos, Passageiros, Usuários/Permissões e Autenticação/Onboarding receberam implementação alinhada ao Stitch (dados mock + interações reais em memória/localStorage). Navegação mobile (drawer) e ações principais corrigidas. Ver seção 8 para o detalhamento do que foi entregue.

**Atualização final (19/12/2026):** todas as 19 telas da pasta `stitch/` foram implementadas no frontend em modo mock funcional — ver seção 9. Restam apenas integrações reais de backend/homologações externas (SSO, storage, gateways), não telas da pasta.

**Fontes comparadas:**
- `stitch/*/code.html` (19 telas exportadas do Stitch)
- `stitch/tavri_corporativo_design_system.md`, `stitch/primeng-mapping.md`, `stitch/analise-telas-stitch.md`
- `transporta_saas_documentacao/01-08.md`
- Implementação atual em `src/app/**` (`app.routes.ts`, módulos e componentes)

**Legenda:** ✅ Implementado (fiel) · 🟡 Parcial (existe tela, mas simplificada/incompleta) · 🔴 Não implementado / apenas placeholder

> **Observação sobre design:** por solicitação sua, a tipografia foi trocada para **Plus Jakarta Sans** e as cores passaram a seguir o **brand kit dos logos** (`#2B3A4A`, `#64849E`, `#F5A623`) em vez de Inter + `#2F3C4F/#506F86/#FBB040` do Stitch. Estrutura de shell (sidebar 248/72px, header 64px, breadcrumb, busca global, seletor de filial, notificações, avatar) foi mantida. Se o objetivo for fidelidade absoluta ao Stitch, será necessário reverter tokens/fonte ou validar o brand kit como nova fonte oficial.

---

## 1. Resumo quantitativo

| Status | Qtd | Telas |
|---|---:|---|
| ✅ Implementado (visual estático) | 1 | Dashboard executivo |
| 🟡 Parcial (P0 evoluído para mock funcional) | 17 | Painel operacional, Contratos, CRM/Oportunidades, Financeiro, Frota, Linhas/Itinerários, Motoristas/Escalas, Ocorrências, Passageiros, Portal Contratante, Programação/Viagens, Relatórios/Documentos, Autenticação/Onboarding, Configurações, Gestão de Usuários/Permissões, Painel SaaS, Experiência do Motorista |
| 🔴 Não implementado | 1 | Site institucional |

**Conclusão geral:** nenhuma tela está integrada a backend real; apenas **login** (mock `auth.json` + guard) e **DashboardService** (preparado para mock/API, mas ainda não consumido pelo dashboard) têm service. A grande maioria das telas é **scaffold visual com arrays hardcoded**, botões sem handler, sem modais/drawers, sem estados de loading/erro/vazio, sem CRUD e sem persistência. O `MODULO_STATUS.md` já foi corrigido para refletir isso.

---

## 2. Tabela mestre — Stitch × Angular

| # | Tela Stitch | Rota/Componente atual | Status | Principal lacuna |
|---:|---|---|---|---|
| 1 | `estrutura_principal_vis_o_geral_dashboard_executivo` | `/dashboard` → `ExecutiveDashboardComponent` | ✅ (visual) | Dados estáticos; botões sem ação; sem service/estados |
| 2 | `painel_operacional` | `/operacional` → `OperationalPanelComponent` | 🟡 | Colunas/KPIs divergentes, filtro de unidade quebrado, timeline simples, ações só `console.log` |
| 3 | `contratos` | `/contratos`, `/contratos/novo`, `/contratos/:id`, `/contratos/:id/editar` | 🟡 | Sem KPIs/filtros/tabs/aditivos/wizard; tabela simplificada; botões sem navegação |
| 4 | `crm_e_oportunidades` | `/comercial/crm`, `/comercial/oportunidades`, `/comercial/empresas`, `/comercial/propostas` | 🟡 | Dividido em 4 telas simples; sem abas Kanban/Lista/Agenda, detalhe/histórico, modal |
| 5 | `financeiro` | `/financeiro` → `FinanceDashboardComponent` | 🟡 | Só 4 KPIs estáticos + 1 tabela; faltam abas, gráfico de fluxo, medições, contas/despesas, rentabilidade, modal |
| 6 | `frota_ve_culos_e_manuten_es` | `/veiculos` → `VehiclesComponent`; `/manutencoes` placeholder | 🟡 | Só lista de 3 veículos; faltam KPIs/filtros/tabs/drawer/modais/agenda de manutenção |
| 7 | `linhas_e_itiner_rios` | `/linhas` → `RoutesListComponent` | 🟡 | Só tabela de 4 rotas; faltam KPIs/filtros/editor de itinerário/paradas/histórico/modal |
| 8 | `motoristas_e_escalas` | `/motoristas` → `DriversComponent`; `/escalas` placeholder | 🟡 | Só tabela de 3 motoristas; faltam KPIs/filtros/tabs/grade semanal/documentos/detalhe/modal |
| 9 | `ocorr_ncias` | `/ocorrencias` → `OccurrencesComponent` | 🟡 | Só tabela de 3 ocorrências; faltam KPIs/filtros/timeline/tratativa/modal/SLA |
| 10 | `passageiros` | `/passageiros`, `/passageiros/:id`, `/passageiros/importar` | 🟡 | Lista/detalhe simplificados; faltam KPIs/filtros/LGPD mascarado/importação em etapas/formulário |
| 11 | `portal_da_empresa_contratante` | `/portal/dashboard`, `/portal/viagens`, `/portal/passageiros`, `/portal/documentos` | 🟡 | Layout básico com abas por rota; faltam contexto de contrato, KPIs, solicitações, suporte, medição, usuários |
| 12 | `programa_o_e_viagens` | `/viagens`, `/viagens/agendar`, `/viagens/:id` | 🟡 | Sem KPIs/abas/calendário/conflitos/filtros/drawer/timeline/modal; form simples |
| 13 | `relat_rios_e_documentos` | `/relatorios` e `/documentos` separados | 🟡 | Relatórios só com 3 gráficos; documentos só lista; faltam catálogo/biblioteca/KPIs/export/modal upload |
| 14 | `autentica_o_e_onboarding` | `/login` (+ `/auth` só login) | 🟡 | Só login; faltam Recuperar acesso, Ativar conta, Onboarding da transportadora, SSO e links de ambiente |
| 15 | `configura_es_do_sistema` | `/configuracoes` → `SettingsComponent` | 🟡 (mock funcional) | 8 abas do Stitch implementadas: Perfil e preferências, Usuários e permissões, Filiais, Parâmetros operacionais, Regras de notificação, Integrações, Plano e assinatura, Segurança e auditoria |
| 16 | `gest_o_de_usu_rios_e_permiss_es` | `/usuarios` → `UsersComponent` | 🟡 (mock funcional) | KPIs, abas, filtros, tabela, matriz de permissões e modal de convite/edição implementados |
| 17 | `painel_superadministrador_saas` | `/saas/dashboard`, `/saas/tenants`, `/saas/planos`, `/saas/cobranca`, `/saas/auditoria` | 🟡 | 5 telas separadas simplificadas; faltam uso, suporte, detalhe do tenant, tabs, ações/modais |
| 18 | `experi_ncia_do_motorista` | `/motorista/viagens`, `/motorista/viagens/:id`, `/motorista/perfil` | 🟡 | Sem viagem ativa/itinerário/embarque/evento/banner de segurança; nav diferente do Stitch |
| 19 | `site_institucional_tavri` | — | 🔴 | Não existe rota/componente institucional |

> Observação: a tabela acima agrupa 19 telas Stitch. Na prática, **16 telas têm alguma implementação parcial**, **1 está visualmente completa (dashboard)** e **2 não existem**.

---

## 3. Detalhamento por tela

### 1. Shell + Dashboard executivo — ✅ visual
- **Implementado:** shell completo (sidebar recolhível, header, breadcrumb, busca global, tenant/filial, notificações, menu usuário), 4 KPIs, gráfico de conclusão, receita vs custos por filial, tabela de alertas de vencimento/manutenção, filtro de período.
- **Gaps:** KPIs/gráficos/alertas ainda hardcoded (não usam `DashboardService`); `Exportar resumo`, `Programar viagem` e `Ver todos` sem handler; sem skeletons/loading/erro/vazio; ícones e dados hardcoded.

### 2. Painel operacional — 🟡
- **Implementado:** alerta ativo, 4 summary cards, filtros (busca/turno/unidade/status), grade de viagens, drawer de detalhe, modal de substituição (veículo/motorista + motivo), modal de ocorrência, badges de status.
- **Gaps:** colunas da grade diferem do Stitch (falta horário real, contrato, capacidade, ação "Abrir"; sobram coluna índice/colunas separadas); KPIs divergem (Stitch: Em andamento 14 / Concluídas 38/64 / Em atraso 2 / Ocorrências 3); **filtro de unidade retorna sempre vazio** (`if (selectedBranch !== 'all') return false`); falta "Limpar filtros" e botão "Nova viagem" → rota; drawer sem timeline real (eventos fixos e contrato fixo), ações Iniciar/Concluir sem handler; confirmar substituição/ocorrência só `console.log` (não atualiza grade); labels/opções do modal diferem em detalhes.

### 3. Contratos — 🟡
- **Implementado:** lista básica, detalhe básico, formulário criar/editar com campos company/number/datas/total, Cancelar/Salvar navegando.
- **Gaps:** sem KPIs (18 contratos, receita mensal, vencimentos), sem filtros (busca/filial/modalidade/status), tabela atual tem 5 colunas vs 8 do Stitch (sem modalidade/linhas/SLA), botão "Novo contrato" na lista sem routerLink, sem exportar, sem paginação/empty state; detalhe deveria ter tabs "Regras comerciais e medição" e "Aditivos e anexos" e drawer; formulário deveria ser wizard em 2 etapas com empresa (select), vigência (datepicker), modalidade, linhas, valor mensal, SLA; sem aditivos/anexos; botões de linha (editar) etc.

### 4. CRM e oportunidades — 🟡
- **Implementado:** Kanban na rota `/comercial/crm` (5 estágios, 4 cards), lista de oportunidades (3 linhas, 6 colunas), empresas (3), propostas (3).
- **Gaps:** Stitch é uma tela com abas **Pipeline Kanban / Lista de oportunidades / Agenda comercial**; faltam KPIs corretos (Pipeline R$342k/14, Propostas R$168,5k/5, Conversão 32,4%, Agenda 6), dados dos 7 cards do Kanban, tabela de lista (4 colunas: Empresa/Oportunidade, Etapa, Responsável, Valor mensal), agenda, drawer de histórico de atividades, modal "Nova oportunidade comercial" (empresa, valor mensal, etapa inicial), exportar pipeline; botões sem ação; sem detalhe/histórico; entidades separadas (`companies`, `proposals`) existem mas simplificadas.

### 5. Financeiro — 🟡
- **Implementado:** 4 KPIs estáticos + tabela "Contas a receber" (3 linhas, 5 colunas).
- **Gaps:** Stitch tem 4 KPIs específicos (Receita prevista R$482.600, Medições em revisão R$138.400, Contas a receber vencidas R$19.850, Saldo líquido R$164.220/Margem 34%), abas **Fluxo de caixa** (gráfico Jul–Dez + resumo Dezembro), **Medições contratuais** (tabela 6 colunas + modal de revisão com memória de cálculo e Aprovar/Solicitar ajuste), **Contas e despesas** (tabela 6 colunas + modal Novo lançamento), **Rentabilidade** (tabela 4 colunas); tudo ausente; buttons Exportar demonstrativo/Novo lançamento sem ação; rotas `/financeiro/medicoes|receber|pagar|despesas` são placeholders.

### 6. Frota — 🟡
- **Implementado:** lista de veículos (3 linhas, colunas Placa/Modelo/Marca/Status/Ações).
- **Gaps:** faltam KPIs (48 veículos, 39 disponíveis, 6 em manutenção, 3 documentos a vencer), abas Veículos/Agenda de manutenção, filtros (tipo/situação/unidade/busca/limpar), colunas do Stitch (Prefixo/Placa, Tipo/Capacidade, Unidade/Alocação, Situação, Próxima manutenção, Ações), 6 linhas mock, drawer do veículo com abas (Documentos, Manutenções, Custos e inspeções, Histórico), modais Cadastrar veículo e Agendar manutenção, tabela de ordens/agenda; `/manutencoes` é placeholder e botão "Novo" sem ação.

### 7. Linhas e itinerários — 🟡
- **Implementado:** lista simples com 4 rotas (Origem/Destino/Distância/Duração/Pontos/Ações).
- **Gaps:** faltam KPIs (Linhas ativas 18, Paradas 142, Ocupação 86,4%, Versão vigente), filtros (empresa/turno/busca/limpar), colunas corretas (Linha/Vigência, Empresa/Contrato, Dias/horários, Capacidade/Vinculados, Itinerário), editor visual de itinerário (dias Seg–Dom, paradas numeradas com origem/intermediárias/destino, embarques, horários, Adicionar parada, Salvar versão), esquema ilustrativo do trajeto, histórico de versões e vigência, modal Nova linha contratual; sem ações.

### 8. Motoristas e escalas — 🟡
- **Implementado:** lista de 3 motoristas (Nome, CNH, Telefone, Status, Ações).
- **Gaps:** faltam KPIs (42 motoristas, 3 documentação a vencer, 1 conflito), abas Lista/Grade de escalas/Disponibilidade e documentos, filtros (filial/disponibilidade/documentação), colunas do Stitch (Motorista, Filial, CNH/Validade, Curso Res. 789, Disponibilidade, Ações), 6 linhas, banner de conflito de interjornada, grade semanal 14–20/12, drawer do motorista (Habilitações, Histórico de viagens, Documentos anexados, Substituir condutor), modal Cadastrar motorista; `/escalas` é placeholder.

### 9. Ocorrências — 🟡
- **Implementado:** lista de 3 ocorrências (Data/hora, Viagem, Tipo, Status, Ações).
- **Gaps:** faltam KPIs (Abertas 7, Em tratativa 4, Tempo médio 42 min, Resolvidas 38/94,7%), filtros (gravidade/status/busca/limpar), colunas do Stitch (Protocolo/Abertura, Ocorrência/Linha, Contrato/Empresa, Gravidade, Responsável, Status, Ação), 4 linhas, modal de tratativa com timeline/comentários/anexos/registrar resolução/concluir, modal Registrar ocorrência (título, contrato/linha, gravidade, descrição), exportar relatório.

### 10. Passageiros — 🟡
- **Implementado:** lista (3 passageiros), detalhe (dados + 2 viagens), página de importação só com área de upload.
- **Gaps:** faltam KPIs (2.840 ativos, 18 pendentes, 12 bloqueados, LGPD ativa), filtros (empresa/linha/status/busca/limpar), colunas do Stitch com CPF/matrícula **mascarados** e linha/parada, 5 linhas, drawer de detalhe com "Linha e ponto de embarque", "Histórico recente", "Revelar dados" (LGPD), importação em lote funcional em 3 etapas (Mapeamento, Validação 145, Erros 3, Importar 142 válidos) — hoje é só UI de upload sem handler; modal Cadastrar passageiro; detalhe ignora ID real e usa dados fixos; sem histórico/solicitações.

### 11. Portal da empresa contratante — 🟡
- **Implementado:** layout com header/portal nav, dashboard simples, viagens (3 linhas), passageiros (4 linhas), documentos (3 linhas).
- **Gaps:** Stitch mostra contexto da empresa/contrato (BioFarma Labs, CTR-2026-014), KPIs (12 viagens, 318 passageiros, 99,2% pontualidade, R$68.400 em revisão), abas **Viagens autorizadas / Passageiros e linhas / Documentos e faturas / Solicitações e usuários**, tabelas com colunas específicas (horário/linha/itinerário/passageiros/situação; linhas com colaboradores; documentos/medições; usuários autorizados), modais Nova solicitação, Suporte Operacional e Detalhe da Medição; botão Suporte TAVRI; componente `PortalImportPassengersComponent` existe mas não está roteado nem funcional; sem solicitações/ocorrências/faturas.

### 12. Programação e viagens — 🟡
- **Implementado:** lista (3 viagens), formulário de agendamento (empresa/origem/destino/data-hora/observações), detalhe (resumo + rota).
- **Gaps:** faltam KPIs (48 programadas, 14 em andamento, 29/1 concluídas/não realizadas, 2 conflitos), abas Grade diária / Calendário semanal / Alocações e conflitos, banner e resolução de conflito, filtros (turno/status/busca/limpar), colunas do Stitch (Horário/Turno, Viagem/Linha, Contrato/Empresa, Veículo/Motorista, Lotação, Status, Ação), 5 linhas, drawer de detalhe com timeline de execução, modal Programar nova viagem (recorrente/avulsa, linha/contrato, veículo, motorista), semana 14–20/12 e 312 viagens; formulário atual não corresponde ao modal do Stitch e salva só no console; detalhe sem passageiros/timeline/eventos.

### 13. Relatórios e documentos — 🟡
- **Implementado:** `/relatorios` com 3 abas e 3 gráficos Chart.js; `/documentos` com lista de 3 documentos.
- **Gaps:** Stitch é uma única tela com KPIs (12 modelos, 148 arquivos/94,9%, 6 vencendo, 2 vencidos), abas **Catálogo de relatórios** (cards SLA/Rentabilidade com período/unidade + tabela 4 colunas + Exportar CSV) e **Biblioteca documental** (tabela 4 colunas Documento/Categoria-Entidade/Validade/Status + alertas), modal Enviar documento (título/categoria/validade), exportar CSV; hoje são duas rotas separadas e simplificadas, sem upload/download reais, sem filtros/vencimentos.

### 14. Autenticação e onboarding — 🟡
- **Implementado:** login completo e funcional (mock auth.json, guard, `returnUrl`), redesign split-screen, validação, mostrar senha, credenciais demo.
- **Gaps:** Stitch também inclui **Recuperar acesso** (envio de instruções/confirmação), **Ativar sua conta na TAVRI** (e-mail vinculado, nome, senha com requisitos, sucesso), **Onboarding da Transportadora** em 4 etapas (Dados da empresa, Filial principal, Preferências, Convite da equipe), botões SSO (Microsoft Entra/Google Workspace) e links diretos para ambientes (Painel Transportadora / Portal do Contratante / Superadmin SaaS). Só `/auth` com login; `/auth/register` linka para rota inexistente (wildcard joga para dashboard/login); não há rotas de recuperação/ativação/onboarding.

### 15. Configurações do sistema — 🟡
- **Implementado:** 1 card "Preferências da empresa" com nome/email/telefone, 3 switches de notificação, timeout, salvar (console.log).
- **Gaps:** faltam todas as seções do Stitch: navegação lateral (Perfil e preferências, Usuários e permissões, Filiais, Parâmetros operacionais, Regras de notificação, Integrações, Plano e assinatura, Segurança e auditoria); Perfil do usuário (avatar/foto/cargo); Preferências regionais (idioma/formato data/fuso/moeda); tabela de usuários; cards de filiais; parâmetros de SLA/tolerâncias/toggles (bloquear alocação por CNH/inspeção vencida, exigir registro de embarque); regras de notificação; integrações; plano Enterprise R$3.490/mês; 2FA/sessões/auditoria (tabela Data/Hora/Usuário/Evento/IP); tombstones/botões sem ação.

### 16. Gestão de usuários e permissões — 🔴
- **Status:** rota `/usuarios` é apenas `PlaceholderComponent` ("Em desenvolvimento").
- **Faltando:** KPIs (24 ativos, 5 papéis, multi-filial, 91,7% MFA), abas Usuários / Papéis e permissões, filtros (papel/filial/status/busca), tabela 7 colunas (Usuário, Papel, Filiais, Último acesso, MFA, Status, Ações), matriz de permissões por papel (módulo × visualizar/criar-editar/aprovar/exportar), modal Convidar usuário (nome, e-mail, papel, filiais checkboxes, MFA), ações editar/reenviar convite.

### 17. Painel superadministrador SaaS — 🟡
- **Implementado:** 5 rotas separadas — `/saas/dashboard` (4 KPIs + tabela 4 linhas), `/saas/tenants` (4 linhas, botões sem ação), `/saas/planos` (3 cards com preços/features diferentes do Stitch), `/saas/cobranca` (3 KPIs + tabela 3 linhas), `/saas/auditoria` (tabela 5 linhas).
- **Gaps:** Stitch é um painel integrado com navegação própria (Visão global & Tenants, Planos e assinaturas, Status de cobrança, Uso da plataforma, Suporte 2, Auditoria global), 5 KPIs no topo (128 tenants, R$284.600 MRR, 48.920 uso mensal, 2 chamados críticos etc.), tabela de tenants com plano/uso/cobrança/ação Inspecionar, histórico recente, detalhe do tenant (limites/recursos/auditoria/ajustar plano/suspender), planos corretos (Starter 32 R$790, Pro 62 R$1.890, Enterprise 34 R$3.890+), tabela de cobrança 4 colunas, telas de Uso e Suporte não existem, modais Provisionar tenant / Ajustar plano e limites / Confirmar suspensão ausentes; ações `console.log`/vazias; layout SaaS sem menu persistente no desktop (sidebar drawer).

### 18. Experiência do motorista — 🟡
- **Implementado:** layout mobile-first com nav inferior (Viagens/Perfil), lista de 2 viagens, detalhe com informações e lista de 5 passageiros, perfil com formulário.
- **Gaps:** Stitch é mobile-first com banner de segurança ("Opere o aplicativo apenas com o veículo parado..."), abas **Viagem atual / Minhas viagens / Embarque**, viagem ativa (VG-1912-01 · L-104, rota, empresa, turno, horário previsto, veículo/lotação 42/46, Concluir viagem, Registrar evento), itinerário com 4 paradas e status/horários, escala do dia (3 viagens), lista de embarque 42/46 com passageiros/Embarcou/Confirmar, modal Registrar evento (motivo rápido + observação + Enviar ao CCO). Nenhuma dessas telas/componentes existe; rotas atuais `/motorista/viagens`, `/motorista/viagens/:id`, `/motorista/perfil` diferem da navegação do Stitch; botões Iniciar/Visualizar sem handler.

### 19. Site institucional TAVRI — 🔴
- **Status:** não implementado (sem rota).
- **Faltando:** página pública completa (hero, três experiências — Transportadora/Contratante/Motorista, arquitetura/módulos, planos Essencial/Pro/Enterprise, CTA "Solicitar demonstração", modal de solicitação com nome/transportadora/e-mail/plano), link "Acessar plataforma".

---

## 4. Lacunas transversais (afetam todas as telas)

1. **Dados e API:** apenas `AuthService` (mock `auth.json`) e `DashboardService` (preparado para mock/API, ainda não usado pela UI) existem. As demais telas usam arrays hardcoded; `mocks/api/dashboard.json`, `drivers.json`, `trips.json` não estão ligados aos componentes (só `auth.json` é usado).
2. **Ações sem efeito:** maioria dos botões de criar/editar/exportar/filtrar/ver detalhes não tem handler ou só faz `console.log`; não há persistência em localStorage/backend.
3. **Estados de tela:** ausentes loading/skeleton, vazio, erro e sucesso em quase todas as telas; sem toasts (`p-toast`), confirmação destrutiva (`p-confirmDialog`), `p-timeline`, `p-skeleton` (importado no dashboard mas não usado).
4. **Filtros/paginação:** a maioria das telas não tem os filtros do Stitch; a paginação PrimeNG é client-side; filtro de unidade do painel operacional está quebrado.
5. **Modais/drawers/formulários:** só o painel operacional tem drawer/modais funcionando visualmente; contratos, veículos, motoristas, passageiros, ocorrências, usuários, linhas, viagens, financeiro, documentos, SaaS e portal não têm os modais/drawers/wizards do Stitch; formulários atuais são básicos e com poucos campos/validação.
6. **Autenticação/autorização:** somente login mock + `authGuard`; `roleGuard`/`tenantGuard` não aplicados; sem perfis/permissões efetivas; `/usuarios` placeholder; rotas SaaS/portal/motorista só exigem login.
7. **Responsividade:** shell mobile ainda sem drawer funcional (botão menu no header apenas alterna `sidebarCollapsed`, sidebar é `display:none` <1024px); tabelas sem tratamento mobile; portal/app motorista parciais.
8. **Acessibilidade/LGPD:** dados pessoais não mascarados na lista de passageiros; sem auditoria de revelação de dados; foco/Escape/aria parciais; ícones com texto alternativo parcial.
9. **Design system:** fontes/cores atuais seguem brand kit/Plus Jakarta (alteração solicitada) e não os tokens Inter/#2F3C4F do Stitch; radius/tokens atualizados; `primeicons` incluído; ícones Material Symbols usados amplamente.

---

## 5. Rotas existentes hoje

**Implementadas:** `/login`, `/auth` (só login), `/dashboard`, `/operacional`, `/comercial/crm|oportunidades|empresas|propostas`, `/contratos`, `/contratos/novo`, `/contratos/:id`, `/contratos/:id/editar`, `/passageiros`, `/passageiros/importar`, `/passageiros/:id`, `/linhas`, `/viagens`, `/viagens/agendar`, `/viagens/:id`, `/veiculos`, `/motoristas`, `/ocorrencias`, `/financeiro`, `/relatorios`, `/documentos`, `/configuracoes`, `/saas/dashboard|tenants|planos|cobranca|auditoria`, `/portal/dashboard|viagens|passageiros|documentos`, `/motorista/viagens|viagens/:id|perfil`.

**Placeholders:** `/manutencoes`, `/escalas`, `/usuarios`, `/notificacoes`, `/financeiro/medicoes|receber|pagar|despesas`.

**Rotas ausentes relevantes:** `/auth/recuperar-senha`, `/auth/ativar-conta`, `/onboarding`, `/site-institucional` (ou `/`), `/saas/uso`, `/saas/suporte`, `/portal/solicitacoes`, `/portal/importar-passageiros`, detalhes/drawers de CRM/linhas/viagens/frota/motoristas/ocorrências/usuários.

---

## 6. Próximos passos recomendados (ordem sugerida)

**P0 — Fluxos básicos que já têm rota (fechar lacunas visíveis):**
1. Corrigir navegação: botões "Novo contrato", "Agendar/Programar viagem", "Importar", "Novo passageiro", "Nova linha", "Novo veículo", "Novo motorista", "Registrar ocorrência", "Novo lançamento", "Convidar usuário" etc.
2. Painel operacional: corrigir filtro de unidade, alinhar colunas/KPIs ao Stitch, timeline real no drawer, ações de substituir/ocorrência atualizando estado, botão "Nova viagem" → `/viagens/agendar`.
3. Fechar telas com maior aderência já existente: Contratos (KPIs/filtros/tabs/detalhe/drawer + wizard), Passageiros (LGPD/filtros/importação), Frota (tabs/agenda/manutenção), Linhas (itinerário/paradas/histórico), Viagens (KPIs/abas/calendário/conflitos/modal).
4. Implementar telas ausentes/bloqueantes: **Gestão de usuários e permissões** e **Recuperar acesso / Ativar conta / Onboarding**.

**P1 — Completar módulos e integrações:**
5. Financeiro completo (abas, gráfico, medições, contas/despesas, rentabilidade, modal).
6. Ocorrências com timeline/tratativa/modal; Motoristas com escalas/grade/documentos; Relatórios+Docs combinados; Configurações completas.
7. Portal Contratante (abas/solicitações/suporte/medição) e App Motorista (viagem ativa/itinerário/embarque/evento).
8. Painel SaaS completo (uso/suporte/detalhe tenant/modais).

**P2 — Qualidade e produto:**
9. Services por módulo + integração mock/API + estados loading/vazio/erro/sucesso + toasts/confirm.
10. Responsividade mobile (drawer da sidebar, tabelas), acessibilidade, testes e site institucional.

**Decisão pendente:** manter o **brand kit atual (Plus Jakarta Sans + cores dos logos)** ou voltar fielmente aos tokens do Stitch (Inter + `#2F3C4F/#506F86/#FBB040`).

---

## 8. Atualização P0 entregue (19/12/2026)

- **Navegação/shell:** drawer mobile funcional (sidebar off-canvas + backdrop), fechamento ao navegar, grupo ativo da sidebar expandido automaticamente, links de login (`recuperar-senha`, `ativar-conta`, `onboarding`) e botão "Programar viagem" do dashboard.
- **Painel operacional:** KPIs, alerta, filtros (turno/unidade/status/busca/limpar — filtro de unidade corrigido), tabela com 6 colunas e 6 viagens do Stitch, drawer com timeline real, ações Iniciar/Concluir, modal de substituição (veículo/motorista/motivo) e modal de ocorrência atualizando o estado; sucesso exibido em banner.
- **Contratos:** `ContractsService` (signal + localStorage) com 6 contratos do Stitch; lista com KPIs, filtros, busca, tabela de 8 colunas, empty state e exportação CSV; detalhe com resumo + abas "Regras comerciais e medição" e "Aditivos e anexos" + registro de aditivo; formulário wizard em 2 etapas com validação inline, criação/edição persistida e redirecionamento ao detalhe.
- **Passageiros:** `PassengersService` (signal + localStorage); lista com KPIs, filtros, tabela com CPF mascarado (LGPD), empty state, modal de cadastro; detalhe com "Revelar dados" auditado e suspensão/reativação de vínculo; importação em lote com etapas Mapeamento/Validação/Erros, exemplo e importação adicionando passageiros.
- **Usuários e permissões:** tela nova em `/usuarios` com KPIs, abas Usuários/Papéis e permissões, filtros, tabela, matriz de permissões por papel (modal), convite/edição com filiais e MFA, persistência em localStorage.
- **Autenticação/Onboarding:** novas telas `/auth/recuperar-senha`, `/auth/ativar-conta` (com requisitos de senha e sucesso) e `/onboarding` (4 etapas com validação e conclusão); rotas públicas e links no login.
- **Configurações do sistema (`/configuracoes`):** reproduzida com as 8 abas do Stitch — Perfil do usuário e Preferências regionais; Usuários/papéis/permissões (tabela + link para `/usuarios`); Filiais (3 cards do Stitch + modal Nova filial); Parâmetros de viagem e SLA (tolerância, alerta, toggles de bloqueio e embarque); Regras de notificação (3 regras); Integrações (Telemetria & GPS, ERP Financeiro, API & Webhooks); Plano Enterprise R$ 3.490,00/mês com barras de uso; Segurança e auditoria (2FA, log de auditoria, encerrar sessões). Botão Salvar alterações com feedback.
- **Validação:** smoke test headless 25 rotas OK, sem erros de console; build de produção ok. Ainda são dados mock locais (sem backend) e restam melhorias finas de fidelidade (ex.: SSO no login, anexos reais de contrato, paginação server-side).

---

## 9. Atualização final — todas as telas da pasta Stitch (19/12/2026)

- **CRM e oportunidades (`/comercial/crm`):** tela única do Stitch com KPIs, abas Pipeline Kanban / Lista de oportunidades / Agenda comercial, 7 oportunidades nos 4 estágios, drawer de histórico de atividades, modal Nova oportunidade comercial e exportação CSV.
- **Financeiro (`/financeiro`):** KPIs, abas Fluxo de caixa (gráfico Jul–Dez + resumo Dez/26), Medições contratuais (tabela + modal de memória de cálculo com Aprovar/Solicitar ajuste), Contas e despesas, Rentabilidade, modal Novo lançamento e exportação CSV; subrotas antigas redirecionam para a tela.
- **Ocorrências (`/ocorrencias`):** KPIs, filtros, tabela de 7 colunas com 4 ocorrências do Stitch, modal de tratativa com timeline/anexos/resolução e modal Registrar ocorrência, exportação CSV.
- **Frota (`/veiculos` e `/manutencoes`):** KPIs, abas Veículos (filtros + 6 veículos do Stitch + modal de detalhe com Documentos/Manutenções/Custos/Histórico + modal Cadastrar veículo) e Agenda de manutenção (tabela + modal Agendar manutenção).
- **Linhas e itinerários (`/linhas`):** KPIs, filtros, tabela do Stitch, editor de itinerário com dias de operação, paradas numeradas, esquema ilustrativo, histórico de versões, modais Nova linha e Adicionar parada, salvar versão e exportar CSV.
- **Motoristas e escalas (`/motoristas` e `/escalas`):** KPIs, abas Lista de motoristas (filtros + 6 motoristas + modal de detalhe com habilitações/histórico/documentos), Grade de escalas semanal e Disponibilidade e documentos, banner de conflito de interjornada, modais Novo motorista e Anexar documento.
- **Portal da empresa contratante (`/portal/dashboard`):** contexto BioFarma Labs/CTR-2026-014, KPIs, abas Viagens autorizadas / Passageiros e linhas / Documentos e faturas / Solicitações e usuários, modais Nova solicitação, Suporte TAVRI e Detalhe da Medição; rotas antigas redirecionam.
- **Programação e viagens (`/viagens`):** KPIs, banner e abas de conflitos, abas Grade diária / Calendário semanal / Alocações e conflitos, filtros, tabela de 7 colunas com 5 viagens do Stitch, modal de detalhe com timeline, modal Programar nova viagem e resolver conflitos.
- **Relatórios e documentos (`/relatorios` e `/documentos`):** tela única com KPIs, abas Catálogo de relatórios (SLA + Rentabilidade com tabelas e exportação CSV) e Biblioteca documental (3 documentos + status de validade), modal Enviar documento.
- **Painel superadministrador SaaS (`/saas/*`):** sidebar persistente com Visão global & Tenants, Planos e assinaturas, Status de cobrança, Uso da plataforma, Suporte (2) e Auditoria global; dashboard com KPIs, tabela de tenants, auditoria recente, drawer do tenant (limites/auditoria), modais Provisionar tenant / Ajustar plano e limites / Confirmar suspensão; telas de Uso e Suporte criadas; planos e cobrança alinhados ao Stitch.
- **Experiência do motorista (`/motorista/*`):** banner de segurança, navegação inferior (Viagem atual, Minhas viagens, Embarque, Perfil), tela de viagem ativa com rota/horário/veículo, itinerário de 4 paradas, escala do dia, modal Registrar evento (motivo rápido + observação + Enviar ao CCO), tela de Embarque com confirmação de passageiros, lista de viagens e detalhe.
- **Site institucional (`/site`):** landing pública com hero, indicadores, três experiências integradas, arquitetura de módulos, planos Essencial/Pro/Enterprise, CTA e modal Agendar demonstração; link no login.
- **Validação final:** smoke test headless das 48 rotas (todas as telas + subrotas + legado/redirects) sem erros de console; build de produção ok. Observação: as 4 subrotas antigas do financeiro redirecionam para `/financeiro` (comportamento esperado).
