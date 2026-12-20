# 07 — Plano de entrega e qualidade

## 1. Estratégia
O produto é especificado de forma abrangente, mas implementado em incrementos verticais. Cada incremento deve entregar fluxo funcional de ponta a ponta, não apenas CRUD isolado.

## 2. Sequência recomendada

### Fase 0 — Descoberta e decisões
- Entrevistas com operação, comercial, financeiro e motoristas.
- Confirmar modelo de serviço, turnos, linhas, embarque, cobrança e integrações.
- Criar glossário e ADRs.
- Validar protótipos com usuários.

### Fase 1 — Fundação SaaS
- repositório, CI, Docker, Laravel, Angular e PostgreSQL;
- autenticação, tenants, usuários, papéis e permissões;
- auditoria, configurações, storage e observabilidade;
- testes de isolamento.

### Fase 2 — Comercial e contratos
- CRM, empresas, contatos, oportunidades, propostas;
- contratos, serviços, vigência, reajustes e documentos;
- conversão comercial para contrato.

### Fase 3 — Cadastros operacionais
- passageiros, unidades, linhas, itinerários, paradas e turnos;
- importação e validação em lote.

### Fase 4 — Planejamento e execução
- programação, viagens, escalas, alocação de veículos/motoristas;
- conflitos, capacidade, eventos e ocorrências;
- experiência simplificada do motorista.

### Fase 5 — Frota
- veículos, disponibilidade, documentos, inspeções e manutenção;
- custos e histórico.

### Fase 6 — Financeiro
- medição contratual, faturamento, contas a pagar/receber;
- despesas, conciliação e relatórios financeiros;
- validar regras fiscais e integrações antes de automatizar.

### Fase 7 — Portais e comunicação
- portal da contratante;
- notificações e provedores;
- documentos e exportações.

### Fase 8 — Inteligência e análises
- dashboards avançados;
- IA com permissões, limites e confirmação humana;
- previsões somente quando houver dados suficientes e validação.

### Fase 9 — Homologação e produção
- segurança, desempenho, acessibilidade, backup/restore;
- testes E2E, UAT e plano de implantação;
- documentação de operação e suporte.

## 3. Definition of Done
Uma funcionalidade só está concluída quando:
- requisitos e critérios de aceite foram atendidos;
- UI implementada com loading, vazio, erro e sucesso;
- API validada e documentada;
- autorização verificada no backend;
- isolamento multi-tenant testado;
- persistência e integridade verificadas;
- testes unitários e integração aprovados;
- logs/auditoria incluídos quando necessários;
- acessibilidade e responsividade verificadas;
- não há dados fictícios hardcoded em produção;
- documentação atualizada;
- revisão de segurança concluída para operações sensíveis.

## 4. Testes mínimos
- autenticação e autorização;
- acesso cruzado entre tenants;
- conflitos de escala e alocação;
- capacidade de veículo;
- vigência de contrato;
- cálculo de medição e arredondamento;
- cancelamento e retificação de viagem;
- importação parcial e duplicidades;
- upload e autorização de documentos;
- falhas e retentativas de notificações;
- exportações e permissões;
- concorrência em faturamento e alocação.

## 5. Gestão de agentes de IA
Papéis sugeridos:
- **Product/Business Analyst:** requisitos, casos de uso, critérios de aceite e pendências.
- **Software Architect:** arquitetura, ADRs, contratos de módulos e revisão de impactos.
- **Backend Laravel:** API, domínio, migrations e testes.
- **Frontend Angular:** telas, componentes, estados e integração.
- **UI/UX Designer:** fluxos, protótipos, acessibilidade e design system.
- **QA:** plano de testes, automação e regressão.
- **Security Reviewer:** tenant isolation, autorização, dados pessoais e ameaças.

Regras:
- Um agente não deve alterar decisões de domínio sem aprovação.
- O agente de frontend não define regra de negócio.
- O agente de backend não inventa fluxo de UX.
- O QA deve testar requisitos, não apenas implementação.
- O Architect revisa alterações que afetem contratos entre módulos.
- Toda tarefa deve apontar para requisitos e critérios de aceite.

## 6. Entregáveis por módulo
- resumo funcional;
- decisões e dúvidas;
- modelo de dados;
- endpoints;
- telas e fluxos;
- testes;
- documentação;
- evidência de aceite.
