# 06 — UI/UX e design system

## 1. Direção visual
Criar um produto B2B SaaS premium, profissional, confiável e contemporâneo. Evitar aparência de template genérico, excesso de gradientes, excesso de cards e dashboards visualmente poluídos.

Referência de qualidade: software empresarial moderno, com hierarquia clara, densidade de informação bem controlada e navegação consistente.

## 2. Estrutura global
- Sidebar recolhível à esquerda.
- Header superior com breadcrumb, busca global, notificações, ajuda e perfil.
- Seletor de tenant/filial quando o usuário possuir mais de um escopo.
- Área principal com título, descrição curta e ações primárias.
- Conteúdo responsivo para desktop, tablet e mobile.
- Layout próprio para portal do contratante e experiência simplificada de motorista.

## 3. Navegação sugerida
- Visão geral
- Comercial
  - CRM
  - Empresas
  - Oportunidades
  - Propostas
- Contratos
- Operações
  - Painel operacional
  - Linhas e itinerários
  - Programação
  - Viagens
  - Passageiros
  - Ocorrências
- Frota
  - Veículos
  - Manutenções
  - Documentos
- Pessoas
  - Motoristas
  - Escalas
  - Usuários
- Financeiro
  - Visão financeira
  - Medições
  - Contas a receber
  - Contas a pagar
  - Despesas
- Relatórios
- Documentos
- Notificações
- Configurações

Itens exibidos devem depender de permissões e plano contratado.

## 4. Telas essenciais a desenhar
1. Login, recuperação de senha e convite.
2. Onboarding da transportadora.
3. Dashboard executivo.
4. Dashboard operacional do dia.
5. CRM Kanban e lista de oportunidades.
6. Detalhe da empresa contratante com abas.
7. Lista, detalhe e formulário de contrato.
8. Cadastro/lista/importação de passageiros.
9. Gestão visual de linhas, itinerários e paradas.
10. Calendário/grade de programação de viagens.
11. Detalhe de viagem com timeline e passageiros.
12. Gestão de frota e detalhe do veículo.
13. Cadastro de motorista e documentos.
14. Escalas e disponibilidade.
15. Central de ocorrências.
16. Medição e faturamento de contrato.
17. Contas a pagar/receber.
18. Relatórios e indicadores.
19. Central de documentos.
20. Usuários, papéis e permissões.
21. Configurações do tenant.
22. Painel global SaaS.
23. Portal da empresa contratante.
24. Visão simplificada do motorista.

## 5. Padrões de interação
- Tabelas com busca, filtros, ordenação, paginação e seleção de colunas quando útil.
- Formulários divididos em seções lógicas, com validação inline.
- Drawer para edição rápida; página dedicada para fluxos complexos.
- Confirmação para ações irreversíveis.
- Toasts discretos e mensagens de erro acionáveis.
- Estados vazios com orientação para primeira ação.
- Skeletons de carregamento.
- Indicadores de status com texto e cor, nunca apenas cor.
- Timeline para histórico, contrato e viagem.
- Filtros de período e contexto claramente visíveis.
- Não usar gráficos sem unidade, legenda e período.
- Acessibilidade: contraste, foco visível, navegação por teclado, labels e mensagens compatíveis com leitores de tela.

## 6. Design tokens
Criar tokens semânticos para:
- cores de marca, fundo, superfície, borda, texto, sucesso, alerta, erro e informação;
- tipografia e escala;
- espaçamentos;
- raios;
- sombras;
- breakpoints;
- estados de foco, hover, disabled e loading.

A paleta deve transmitir confiança e clareza. O Stitch pode propor uma identidade visual, mas deve manter consistência entre todas as telas.

## 7. Dados demonstrativos
Usar nomes e dados fictícios. Criar exemplos coerentes entre contratos, empresas, passageiros, veículos, viagens e faturamento. Não usar dados reais da Zanca ou de pessoas.
