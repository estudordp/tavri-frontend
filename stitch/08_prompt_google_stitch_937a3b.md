# Prompt completo para Google Stitch

Crie a experiência UI/UX de uma plataforma SaaS B2B premium para **gestão de empresas de transporte corporativo de passageiros**. O produto atende transportadoras pequenas, médias e grandes que prestam serviços de transporte de funcionários para empresas contratantes.

O sistema não é um aplicativo de venda de passagens e não é um TMS de cargas. É uma plataforma de gestão de transporte de pessoas por contratos empresariais.

## Objetivo do design

Desenhar um produto empresarial completo, consistente e pronto para orientar implementação real em Angular + TypeScript. A experiência deve transmitir confiança, controle operacional, eficiência, segurança e maturidade tecnológica.

Crie uma identidade visual original e profissional. Não use visual infantil, excesso de gradientes, excesso de cards, ícones decorativos sem função ou aparência de template administrativo genérico.

## Direção visual

- Interface desktop-first, totalmente responsiva.
- Visual SaaS contemporâneo, limpo e sofisticado.
- Sidebar lateral recolhível, header global e área de conteúdo organizada.
- Hierarquia tipográfica clara e excelente legibilidade.
- Densidade adequada para operações empresariais: tabelas informativas sem ficarem apertadas.
- Paleta profissional sugerida: azul-marinho ou grafite como base, azul vivo/teal como cor de ação e fundos neutros. Proponha tokens coerentes e acessíveis.
- Use cores semânticas para status, sempre acompanhadas de texto ou ícone.
- Componentes consistentes, grids alinhados, espaçamentos regulares, bordas discretas e sombras sutis.
- Evite gráficos 3D e visualizações sem significado operacional.

## Estrutura global da aplicação

Sidebar:
1. Visão geral
2. Comercial
   - CRM
   - Empresas
   - Oportunidades
   - Propostas
3. Contratos
4. Operações
   - Painel operacional
   - Passageiros
   - Linhas e itinerários
   - Programação
   - Viagens
   - Ocorrências
5. Frota
   - Veículos
   - Manutenções
   - Documentos
6. Pessoas
   - Motoristas
   - Escalas
   - Usuários e permissões
7. Financeiro
   - Visão financeira
   - Medições
   - Contas a receber
   - Contas a pagar
   - Despesas
8. Relatórios
9. Documentos
10. Notificações
11. Configurações

Header:
- breadcrumb;
- busca global;
- seletor de filial, quando aplicável;
- notificações;
- ajuda;
- avatar e menu do usuário.

O menu deve refletir permissões e plano do tenant.

## Telas a gerar

Gere um conjunto coerente de telas, mantendo a mesma identidade visual, navegação e componentes.

### A. Autenticação e onboarding
- login;
- recuperação de senha;
- convite e ativação de usuário;
- onboarding inicial da transportadora, com dados da empresa, filial, preferências e convite da equipe.

### B. Dashboard executivo
Exibir:
- contratos ativos;
- empresas contratantes;
- passageiros ativos;
- viagens programadas para hoje;
- viagens concluídas;
- ocorrências abertas;
- veículos disponíveis/indisponíveis;
- faturamento do período;
- contas a receber vencidas;
- visão de desempenho por período;
- gráficos de viagens, custos e receita;
- alertas de contratos, documentos e manutenção próximos do vencimento.

Use dados fictícios consistentes. Permita filtrar por período e filial.

### C. Dashboard operacional
Criar uma visão de operação do dia:
- viagens por status;
- horários previstos e realizados;
- linha, contrato e empresa;
- veículo e motorista;
- passageiros previstos;
- alertas de atraso e ocorrências;
- filtros por turno, unidade e status;
- ações rápidas para abrir viagem, substituir alocação ou registrar ocorrência.

### D. CRM
- pipeline Kanban com etapas configuráveis;
- lista de oportunidades;
- filtros por responsável, etapa, origem e período;
- detalhe de oportunidade com histórico de atividades;
- formulário de criação/edição;
- tarefas e agenda comercial.

### E. Empresas e contratos
- lista de empresas contratantes com status e indicadores;
- detalhe da empresa com abas: visão geral, contatos, unidades, contratos, passageiros, viagens, documentos e histórico;
- lista de contratos;
- detalhe do contrato com vigência, status, serviços, unidades, regras comerciais, SLA, anexos, aditivos e histórico;
- formulário de contrato dividido em etapas.

### F. Passageiros
- tabela de passageiros com busca e filtros;
- importação em lote com mapeamento de colunas, pré-visualização, validação e relatório de erros;
- detalhe do passageiro com vínculo empresarial, unidade, contrato, linha, parada e histórico;
- formulários com indicação clara de campos obrigatórios;
- proteger dados pessoais visualmente e exibir ações conforme permissão.

### G. Linhas e itinerários
- lista de linhas;
- detalhe de linha;
- editor visual de itinerário com sequência de paradas, horários e dias de operação;
- visualização em mapa como componente ilustrativo, sem depender de mapa real;
- capacidade planejada e passageiros vinculados;
- histórico de versões e vigência.

### H. Programação e viagens
- calendário semanal/mensal;
- grade diária de viagens por horário/turno;
- formulário de criação de viagem recorrente ou avulsa;
- alocação de veículo e motorista;
- indicação visual de conflito de disponibilidade e capacidade;
- detalhe da viagem com timeline, dados previstos e realizados, passageiros, eventos e ocorrências;
- estados: planejada, confirmada, em andamento, concluída, cancelada e não realizada.

### I. Frota
- tabela de veículos com placa, tipo, capacidade, situação e próxima manutenção;
- detalhe do veículo com documentos, histórico, custos, inspeções e manutenções;
- agenda de manutenção;
- formulários de veículo e manutenção;
- status de disponibilidade bem visível.

### J. Motoristas e escalas
- lista de motoristas;
- detalhe com documentos, habilitações, validade e histórico;
- visão de disponibilidade;
- calendário/grade de escalas;
- alertas de conflito;
- formulários e anexos.

### K. Ocorrências
- central de ocorrências com filtros por gravidade, status, contrato e período;
- detalhe com timeline, responsável, comentários, anexos e resolução;
- formulário rápido de abertura;
- indicadores de tempo de resolução.

### L. Financeiro
- dashboard financeiro;
- medição contratual por período com memória de cálculo;
- tela de revisão e aprovação da medição;
- contas a receber e a pagar;
- despesas e categorias;
- detalhe de lançamento;
- fluxo de caixa;
- relatórios de rentabilidade por contrato, cliente, linha e veículo.
Não invente emissão fiscal homologada; represente documentos e status de faturamento de forma neutra.

### M. Documentos
- biblioteca documental com categorias, filtros, validade e entidade relacionada;
- detalhe do documento, versões e permissões;
- alertas de vencimento.

### N. Relatórios
- catálogo de relatórios;
- filtros por período, filial, contrato e cliente;
- tabelas e gráficos com títulos, unidades, legendas e período;
- exportação visualmente representada.

### O. Portal da empresa contratante
Criar uma experiência separada e mais simples:
- dashboard da empresa;
- contratos e serviços;
- passageiros vinculados;
- consulta de viagens autorizadas;
- solicitações e ocorrências;
- documentos e faturas disponíveis;
- perfil e usuários do contratante.
O usuário externo nunca deve visualizar dados de outra empresa.

### P. Experiência do motorista
Criar uma interface mobile-first e simplificada:
- minhas viagens;
- detalhes da viagem;
- veículo e itinerário;
- iniciar viagem;
- registrar evento/ocorrência;
- concluir viagem;
- lista de passageiros e registro de embarque apenas se habilitado.
Botões grandes, contraste alto e poucos passos. Evitar exigir interação complexa durante a condução; registrar que ações devem ocorrer com o veículo parado.

### Q. Painel superadministrador SaaS
Experiência visual separada para o operador da plataforma:
- dashboard global;
- lista de transportadoras/tenants;
- detalhe do tenant;
- planos e assinaturas;
- limites e recursos;
- status de cobrança;
- uso da plataforma;
- suporte e auditoria.
Não misturar dados globais com a visão operacional de uma transportadora.

### R. Configurações
- perfil e preferências;
- usuários, papéis e permissões;
- filiais;
- parâmetros operacionais;
- regras de notificação;
- integrações;
- plano e assinatura;
- segurança e auditoria.

## Componentes e estados obrigatórios

Desenhe componentes reutilizáveis:
- botões primário, secundário, texto e destrutivo;
- campos, selects, date pickers, autocomplete e upload;
- tabelas, filtros, paginação e menus de ação;
- cards de KPI usados com moderação;
- badges de status;
- tabs;
- drawers e modais;
- timeline;
- calendário;
- gráficos;
- notificações/toasts;
- skeletons;
- empty states;
- error states;
- confirmação de ação;
- breadcrumbs.

Para cada fluxo crítico, mostrar:
- estado padrão;
- carregamento;
- vazio;
- erro de validação;
- sucesso;
- acesso negado quando relevante.

## Regras de UX

- Priorizar tarefas frequentes e reduzir cliques desnecessários.
- Não colocar todos os campos em uma única tela longa.
- Usar formulários em etapas para contratos, viagens e importações complexas.
- Mostrar contexto do contrato/empresa em telas operacionais.
- Evitar tabelas com muitas colunas em telas pequenas; usar adaptação responsiva.
- Exibir filtros ativos e permitir limpar filtros.
- Confirmar ações críticas e explicar consequências.
- Não depender apenas de cor para indicar status.
- Usar linguagem em português do Brasil, datas DD/MM/AAAA e moeda BRL nos exemplos.
- Não usar dados reais; criar dados demonstrativos fictícios.
- Manter consistência entre todas as telas.

## Entregáveis esperados do Stitch

1. Identidade visual e design tokens.
2. Sitemap e arquitetura de navegação.
3. Fluxos principais de usuário.
4. Telas desktop completas e suas versões responsivas.
5. Componentes reutilizáveis.
6. Estados de interação e feedback.
7. Protótipo navegável entre os fluxos prioritários.
8. Especificação visual suficiente para implementação em Angular.

Comece criando o design system e o shell principal da aplicação. Depois desenvolva as telas em grupos de módulos, sempre reutilizando os mesmos componentes e padrões. Não gere telas desconectadas ou com estilos diferentes.
