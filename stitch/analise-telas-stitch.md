# TAVRI — Análise das telas Stitch vs. documentação

**Produto:** TAVRI — Plataforma SaaS de gestão de transporte corporativo de passageiros  
**Stack:** Laravel + PostgreSQL (backend) · Angular + TypeScript + PrimeNG (frontend)  
**Fontes:** `transporta_saas_documentacao/01-08.md` · `stitch/tavri_corporativo_design_system.md` · `stitch/*/code.html` (19 telas exportadas do Google Stitch)

---

## 1. Resumo do que foi gerado no Stitch

Foram exportadas **19 telas** cobrindo praticamente todos os grupos de módulos do prompt do Stitch (A–R), além do site institucional. Cada tela já traz o shell completo (sidebar, header, breadcrumb, busca global, seletor de filial, notificações, avatar de usuário), componentes com `data-component-id` para rastreabilidade e dados fictícios consistentes em pt-BR.

### Telas presentes (19)

| Arquivo | Tela | Tipo | Blocos principais |
|---|---|---|---|
| `estrutura_principal_vis_o_geral_dashboard_executivo` | Shell principal + Dashboard executivo | Dashboard | Shell, KPI strip (4), 2 gráficos, tabela de alertas de vencimento |
| `painel_operacional` | Painel operacional | Dashboard operacional | Resumo do dia, alerta ativo, filtros (turno/unidade/status), grade de viagens, ações substituir alocação / registrar ocorrência, drawer de detalhe, modais |
| `contratos` | Contratos | Listagem + formulário | Indicadores, filtros, lista, drawer de detalhe, wizard de criação em etapas |
| `crm_e_oportunidades` | CRM e oportunidades | Comercial | Indicadores comerciais, visões Kanban/lista |
| `financeiro` | Financeiro | Financeiro | Indicadores financeiros, revisão de medição (modal) |
| `frota_ve_culos_e_manuten_es` | Frota | Frota | Resumo da frota, listagem com filtros, drawer de detalhe do veículo |
| `linhas_e_itiner_rios` | Linhas e itinerários | Operações | Indicadores, filtros (empresa/turno), lista, editor visual de itinerário, diagrama ilustrativo de paradas |
| `motoristas_e_escalas` | Motoristas e escalas | Pessoas | Indicadores, filtros, grade de escalas (semana anterior/próxima), drawer de detalhe |
| `ocorr_ncias` | Ocorrências | Operações | Indicadores, filtros (gravidade/status), lista, modal de tratativa |
| `passageiros` | Passageiros | Cadastros | Resumo, filtros (empresa/linha/status), lista, drawer de detalhe |
| `programa_o_e_viagens` | Programação e viagens | Operações | Indicadores, filtros (turno/status), grade de programação |
| `relat_rios_e_documentos` | Relatórios e Documentos | Relatórios | Indicadores da área, visões de relatórios e documentos |
| `autentica_o_e_onboarding` | Autenticação e onboarding | Acesso | Recuperar acesso, ativar conta, onboarding da transportadora |
| `configura_es_do_sistema` | Configurações do sistema | Configurações | Seções de configuração do tenant |
| `gest_o_de_usu_rios_e_permiss_es` | Gestão de usuários e permissões | Identidade | Resumo de acessos, listagem com filtros, drawer de edição de usuário |
| `painel_superadministrador_saas` | Painel superadministrador SaaS | SaaS global | Indicadores globais, detalhe do tenant, planos, cobrança, uso, suporte, auditoria |
| `portal_da_empresa_contratante` | Portal da empresa contratante | Portal externo | Resumo do contrato, seções do portal (experiência separada e simplificada) |
| `experi_ncia_do_motorista` | Experiência do motorista | Mobile-first | Viagem ativa (rota), navegação simplificada, botões grandes |
| `site_institucional_tavri` | Site institucional TAVRI | Institucional | Hero, perfis da plataforma |

### Design system
`tavri_corporativo_design_system.md` com tokens de cor, tipografia (Inter + JetBrains Mono), layout (sidebar 248px/72px, header 64px, grid 12 colunas), elevation, shapes, motion, voice & content, e lista de componentes com `components/*.html`.

---

## 2. Cobertura vs. escopo solicitado

### Prompt do Stitch (grupos A–R)

| Grupo | Solicitado | Status no Stitch | Observações |
|---|---|---|---|
| A — Autenticação e onboarding | login, recuperação, convite, onboarding | ✅ Parcial | Telas: recuperar acesso, ativar conta, onboarding. Falta login explícito e convite/ativação detalhado |
| B — Dashboard executivo | 13 itens (KPIs, gráficos, alertas) | ✅ Coberto | KPI strip + 2 gráficos + tabela de alertas |
| C — Dashboard operacional | 9 itens | ✅ Coberto | Resumo do dia, alerta, grade de viagens, ações rápidas |
| D — CRM | Kanban, oportunidades, filtros, detalhe, formulário, tarefas | ✅ Parcial | Indicadores e visões CRM; Kanban e detalhamento de oportunidade não vistos claramente |
| E — Empresas e contratos | Lista empresas, detalhe com abas, lista contratos, detalhe contrato, formulário etapas | ✅ Parcial | Telas de contratos cobertas; detalhe da empresa com abas não identificado |
| F — Passageiros | Tabela, importação em lote, detalhe, formulários | ✅ Parcial | Lista e detalhe cobertos; importação em lote não identificada |
| G — Linhas e itinerários | Lista, detalhe, editor visual, mapa ilustrativo, capacidade, histórico | ✅ Parcial | Lista + editor visual + diagrama ilustrativo cobertos; histórico de versões não claro |
| H — Programação e viagens | Calendário, grade diária, formulário, alocação, conflito, detalhe com timeline, estados | ✅ Parcial | Grade de programação coberta; calendário e detalhe de viagem com timeline não identificados |
| I — Frota | Tabela veículos, detalhe, agenda manutenção, formulários | ✅ Parcial | Lista + drawer de detalhe cobertos; agenda de manutenção não identificada |
| J — Motoristas e escalas | Lista, detalhe, disponibilidade, calendário escalas, conflitos | ✅ Parcial | Lista + grade de escalas cobertos; detalhe completo e alertas de conflito não claros |
| K — Ocorrências | Central, detalhe com timeline, formulário rápido, SLA | ✅ Parcial | Lista + modal de tratativa cobertos; timeline de tratativa não identificada |
| L — Financeiro | Dashboard, medição, revisão/aprovação, contas, fluxo de caixa, relatórios | ✅ Parcial | Indicadores + revisão de medição (modal); fluxo de caixa e detalhamento não identificados |
| M — Documentos | Biblioteca, detalhe/versões, alertas vencimento | ✅ Parcial | Agrupado em Relatórios e Documentos; biblioteca detalhada não identificada |
| N — Relatórios | Catálogo, filtros, tabelas/gráficos, exportação | ✅ Parcial | Indicadores e visões cobertos; catálogo e exportação não identificados |
| O — Portal da contratante | Dashboard empresa, contratos, passageiros, viagens, solicitações, documentos | ✅ Coberto | Tela dedicada, experiência separada |
| P — Motorista (mobile-first) | Minhas viagens, detalhe, veículo, iniciar/registrar/concluir, embarque | ✅ Coberto | Tela dedicada mobile-first |
| Q — Superadministrador SaaS | Dashboard global, tenants, planos, cobrança, uso, suporte, auditoria | ✅ Coberto | Tela dedicada |
| R — Configurações | Perfil, usuários, filiais, parâmetros, notificações, integrações, plano, segurança | ✅ Coberto | Tela de configurações do sistema |

### Telas essenciais da doc 06 (23 itens)

Cobertura boa nos itens 1 (login/recuperação — parcial), 3 (dashboards), 4-7 (CRM, contratos, passageiros, linhas), 9-12 (viagens, frota, motoristas, ocorrências), 15-16 (financeiro, relatórios), 17 (usuários), 22 (configurações), 23 (painel global), 24 (portal), 25 (motorista).

**Falta verificar/gerar:** onboarding completo (item 2), detalhe da empresa com abas (item 5), importação em lote passageiros (item 8), editor de itinerário com mapa (item 9 — parcialmente), calendário de programação (item 10), detalhe de viagem com timeline (item 11), agenda de manutenção (item 12), biblioteca de documentos (item 18).

---

## 3. Convergência com o design system

### O que está alinhado ✅

- **Cores:** todas as telas usam `#2F3C4F` (primary), `#506F86` (secondary), `#FBB040` (accent) e superfícies `#F8FAFC` / `#FFFFFF`.
- **Tipografia:** Inter para corpo/títulos, JetBrains Mono para valores tabulares (BRL, datas, placas, códigos).
- **Shell:** sidebar recolhível 248px/72px, header 64px fixo, breadcrumb, busca global com `⌘ F`, seletor de filial, notificações com badge-dot, avatar de usuário.
- **Componentes com `data-component-id`:** `card-outlined`, `button-*`, `badge-*`, `table-standard`, `button-icon` — rastreáveis para implementação.
- **Estados:** carregamento/esqueleto não vistos nas telas estáticas; badges de status sempre com texto + ponto (não só cor).
- **Língua e formatação:** pt-BR, datas `DD/MM/AAAA`, moeda `R$`, sentence case em títulos e rótulos.

### Divergências / pontos de atenção ⚠️

1. **Gradiente/acentuação:** o design system proíbe gradientes decorativos e texto branco sobre `#FBB040`; as telas respeitam, mas o uso do âmbar como "warning" e "accent" com a mesma cor pode gerar ambiguidade visual (warning vs. destaque estratégico).
2. **KPIs em excesso:** o dashboard executivo usa 4 cards de KPI na strip principal — o doc 08 recomenda "cards de KPI usados com moderação". Avaliar se todos são necessários na visão inicial.
3. **Todos os gráficos sem legenda/período visível em algumas telas:** o doc 06 (item 89) exige título, unidade, legenda e período. Verificar nos gráficos de cada tela.
4. **Estados vazios/erro/sucesso:** não foram identificados nas telas estáticas exportadas. O DoD da doc 07 exige loading, vazio, erro e sucesso para cada funcionalidade — precisam ser desenhados ou implementados com estados condicionais no Angular.
5. **Formulários complexos:** o wizard de contratos está presente, mas formulários de passageiros, veículos e motoristas não foram vistos em detalhe (apenas listagem + drawer). O doc 06 exige validação inline e formulários divididos em seções lógicas.
6. **Mobile:** apenas a tela do motorista é mobile-first. O shell das telas principais precisa de adaptação responsável (< 1024px → sidebar drawer), já prevista no design system, mas não aparente nas telas estáticas.

---

## 4. Recomendações para implementação Angular + PrimeNG

### Estrutura sugerida (respeitando a arquitetura Laravel, doc 04)

```
src/app/
  core/               // shell, layout, sidebar, header, breadcrumb, auth guard
  shared/             // componentes reutilizáveis (tavri-button, tavri-card, tavri-badge, tavri-table)
  modules/
    identity/         // login, recuperação, onboarding, usuários e permissões
    crm/
    contracts/
    passengers/
    routes/           // linhas e itinerários
    scheduling/       // programação e viagens
    trips/            // detalhe da viagem
    fleet/
    drivers/
    occurrences/
    finance/
    documents/
    reporting/
    saas/             // painel superadministrador
    contractor-portal/
    driver-app/       // experiência do motorista (PWA)
```

- Usar **Standalone Components** + **Signals** para estado local.
- Theme PrimeNG leve (`lara-light-blue` ou `saga-blue`) com overrides via `tokens.scss`.
- Interceptador HTTP para resolver `tenant_id` e aplicar escopo em todas as chamadas (multi-tenancy, doc 04 item 3).
- Guards de rota por papel/permissão; menu reflete plano e tenant (doc 06, item 69).

### Ordem de implementação sugerida (seguindo a doc 07)

1. **Fase 1 — Fundação:** shell (sidebar/header/breadcrumb), autenticação, tenants, usuários, papéis e permissões. Telas: autenticação/onboarding, configurações, usuários e permissões.
2. **Fase 2 — Comercial e contratos:** CRM, empresas, contratos. Telas: CRM e oportunidades, contratos.
3. **Fase 3 — Cadastros operacionais:** passageiros, linhas e itinerários. Telas: passageiros, linhas e itinerários.
4. **Fase 4 — Planejamento e execução:** programação, viagens, escalas, ocorrências. Telas: programação e viagens, painel operacional, motoristas e escalas, ocorrências.
5. **Fase 5 — Frota:** veículos, manutenções.
6. **Fase 6 — Financeiro:** medição, contas, relatórios.
7. **Fase 7 — Portais:** portal da contratante, experiência do motorista.
8. **Fase 8 — SaaS global:** painel superadministrador.

---

## 5. Próximos passos imediatos

1. **Copiar `tokens.scss`** para o projeto Angular (ex.: `src/styles/_tavri-tokens.scss`) e importar no `styles.scss`.
2. **Aplicar overrides PrimeNG** conforme `primeng-mapping.md` (seção 15–16).
3. **Implementar o shell** (sidebar, header, breadcrumb) a partir da tela `estrutura_principal_vis_o_geral_dashboard_executivo`.
4. **Listar telas faltantes** do escopo A–R (login explícito, convite, detalhe da empresa com abas, importação em lote, calendário, detalhe de viagem com timeline, biblioteca de documentos) e gerá-las no Stitch ou desenhar diretamente no Angular seguindo o design system.
5. **Definir ADR de biblioteca visual** (PrimeNG confirmado pelo usuário) e registrar em `transporta_saas_documentacao/04-arquitetura-tecnica.md`.

### Arquivos produzidos nesta análise

- `stitch/tokens.scss` — variáveis SCSS e CSS custom properties do design system
- `stitch/primeng-mapping.md` — mapeamento componente Stitch → PrimeNG com props e classes
- `stitch/analise-telas-stitch.md` — este relatório
