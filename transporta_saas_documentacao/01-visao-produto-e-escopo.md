# 01 — Visão do produto e escopo

## 1. Visão

Uma plataforma SaaS de gestão de transporte corporativo de passageiros que permita a uma transportadora administrar sua carteira de empresas contratantes, contratos, passageiros, linhas, itinerários, escalas, viagens, frota, motoristas, ocorrências, faturamento e indicadores em um ambiente integrado.

## 2. Público-alvo

- Pequenas transportadoras que atendem uma ou poucas empresas.
- Transportadoras médias com múltiplos contratos, linhas, veículos e equipes.
- Operadores maiores com filiais, departamentos, múltiplas operações e necessidades de integração.

## 3. Personas e perfis

### Plataforma SaaS
- **Superadministrador:** administra tenants, planos, assinaturas, recursos globais e suporte.
- **Suporte SaaS:** consulta informações técnicas e operacionais estritamente autorizadas, com trilha de auditoria.

### Dentro da transportadora (tenant)
- **Proprietário/Diretor:** visão consolidada, indicadores, contratos, resultados e configurações.
- **Administrador da empresa:** configura usuários, filiais, cadastros e parâmetros.
- **Comercial:** prospects, clientes, oportunidades, propostas e contratos.
- **Gestor operacional/Despachante:** linhas, itinerários, programação, viagens e ocorrências.
- **Gestor de frota:** veículos, manutenção, documentos, disponibilidade e custos.
- **Gestor de motoristas/RH operacional:** motoristas, habilitações, escalas e alocações.
- **Financeiro:** faturamento, contas a pagar/receber, despesas, conciliação e relatórios.
- **Atendimento:** solicitações, reclamações, avisos e comunicação.
- **Motorista:** consulta de viagens designadas e atualização de eventos, conforme permissões.
- **Gestor da empresa contratante:** portal limitado aos contratos, passageiros e informações autorizadas da própria empresa.
- **Solicitante da empresa contratante:** solicitações e consultas autorizadas.

## 4. Módulos do produto

1. **SaaS e administração global**
   - cadastro, ativação, suspensão e encerramento de transportadoras;
   - planos, assinaturas, limites, recursos e cobrança SaaS;
   - indicadores de uso e saúde da plataforma;
   - trilha de auditoria de ações administrativas.

2. **Identidade, usuários e permissões**
   - autenticação, recuperação de senha e sessões;
   - usuários, papéis, permissões e escopo por filial;
   - convite, ativação, bloqueio e desligamento;
   - autenticação multifator como capacidade configurável;
   - histórico de acessos e eventos de segurança.

3. **CRM**
   - empresas prospectadas, contatos, atividades, tarefas e oportunidades;
   - etapas de funil configuráveis;
   - origem do lead, responsável, valor estimado, probabilidade e previsão;
   - histórico de interações e anexos;
   - conversão de oportunidade em cliente/contrato sem duplicar cadastro.

4. **Clientes e contratos**
   - empresas contratantes, unidades e locais atendidos;
   - contatos e responsáveis;
   - contratos, anexos, vigência, renovação, reajuste, aditivos e status;
   - serviços contratados, níveis de serviço, condições e tabelas comerciais;
   - alertas de vencimento e renovação.

5. **Passageiros**
   - cadastro e importação em lote;
   - vínculo com empresa contratante, unidade, centro de custo e contrato;
   - situação ativa/inativa e datas de vigência;
   - endereço ou ponto de embarque, quando necessário e autorizado;
   - associação a linhas, itinerários, paradas e turnos;
   - histórico de alterações e solicitações;
   - exportação controlada e trilha de acesso a dados pessoais.

6. **Linhas, itinerários e paradas**
   - cadastro de linhas e versões de itinerário;
   - pontos de embarque/desembarque, sequência e horários previstos;
   - dias de operação, turnos, calendário e exceções;
   - capacidade planejada e associação de passageiros;
   - mapas e geolocalização como recurso dependente de provedor;
   - vigência e histórico de alterações.

7. **Programação, escalas e viagens**
   - programação recorrente e viagens avulsas;
   - planejamento por data, turno, contrato, linha e unidade;
   - alocação de veículo e motorista;
   - validação de disponibilidade, capacidade e conflito de escala;
   - estados da viagem configuráveis;
   - lista prevista de passageiros e registro de embarque, se adotado;
   - eventos de execução, atraso, cancelamento e conclusão;
   - ocorrências e comprovantes.

8. **Frota**
   - veículos próprios, locados ou terceirizados;
   - tipo, capacidade, identificação, situação e documentação;
   - disponibilidade e bloqueios;
   - manutenção preventiva/corretiva;
   - inspeções, abastecimento, pneus, despesas e histórico;
   - custos e indicadores por veículo.

9. **Motoristas e equipe**
   - cadastro e dados profissionais;
   - habilitações, categorias e vencimentos;
   - documentos e treinamentos;
   - disponibilidade, escalas e alocação;
   - histórico de viagens e ocorrências;
   - alertas de vencimento e impedimentos configuráveis.

10. **Ocorrências e atendimento**
    - atraso, ausência, troca de veículo/motorista, incidente, reclamação e objeto perdido;
    - severidade, responsável, status, comentários e anexos;
    - SLA configurável e notificações;
    - histórico e relatórios.

11. **Financeiro e faturamento**
    - serviços medidos por contrato;
    - regras de cobrança configuráveis: mensalidade fixa, por viagem, km, passageiro, faixa ou combinação;
    - lançamentos a receber e pagar;
    - despesas e receitas operacionais;
    - faturamento, notas e documentos vinculados;
    - fluxo de caixa, inadimplência e conciliação;
    - centros de custo e rateios;
    - rentabilidade por contrato, cliente, linha e veículo.
    - emissão fiscal e integração bancária somente após definição de provedores e requisitos legais.

12. **Portal da empresa contratante**
    - acesso segregado por empresa e contrato;
    - consulta de serviços e viagens autorizadas;
    - gestão/importação de passageiros, conforme permissão;
    - solicitações e ocorrências;
    - documentos, relatórios e faturas permitidos;
    - notificações e histórico.

13. **Documentos**
    - upload, classificação, metadados, validade e associação a entidades;
    - controle de acesso, versão e auditoria;
    - alertas de vencimento;
    - armazenamento privado e URLs temporárias.

14. **Comunicação e notificações**
    - notificações internas;
    - e-mail e canais externos por provedores configurados;
    - templates, preferências, filas, tentativas e logs;
    - notificações de viagem, alteração, vencimento, contrato e cobrança.
    - WhatsApp depende de provedor, aprovação de templates e credenciais.

15. **Relatórios e dashboards**
    - indicadores comerciais, operacionais, financeiros e de frota;
    - filtros por período, filial, contrato, cliente, linha e veículo;
    - exportações autorizadas;
    - indicadores com definição documentada e rastreabilidade da origem.

16. **Inteligência artificial**
    - consultas em linguagem natural sobre dados autorizados;
    - resumo de indicadores e identificação de variações;
    - apoio a classificação de ocorrências e elaboração de comunicados;
    - sugestões de oportunidades e alertas;
    - toda ação crítica exige confirmação humana;
    - IA não pode acessar dados de outros tenants nem executar SQL arbitrário.

## 5. Fora de escopo até decisão específica

- Plataforma de venda pública de passagens.
- Marketplace de motoristas ou transportadoras.
- Folha de pagamento completa.
- Contabilidade completa.
- Rastreamento GPS em tempo real sem fornecedor definido.
- Otimização automática de rotas sem provedor e regras confirmadas.
- Emissão fiscal própria sem levantamento regulatório e integração homologada.
- Aplicativo nativo iOS/Android; inicialmente avaliar PWA/responsividade.

## 6. Princípios do produto

- Multi-tenant desde a fundação.
- Configuração por empresa e por contrato.
- Segurança e privacidade por padrão.
- Interface responsiva e acessível.
- Auditoria de operações relevantes.
- Integrações desacopladas.
- Dados consistentes e processos rastreáveis.
- Não duplicar cadastros entre módulos.
- Não bloquear pequenas empresas com complexidade desnecessária.
