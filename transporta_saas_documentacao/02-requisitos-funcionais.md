# 02 — Requisitos funcionais

## Convenções

Prioridade: **P0** essencial para operação segura; **P1** importante; **P2** evolução.  
Os critérios abaixo são verificáveis. Requisitos marcados como configuráveis devem permitir parametrização sem alterar código.

## RF-001 — Gestão SaaS de tenants (P0)
O sistema deve permitir ao superadministrador criar, consultar, ativar, suspender e encerrar tenants.
- Cada tenant possui identificador imutável, nome, documento empresarial, contatos, status, plano e configurações.
- Suspensão deve bloquear acessos de usuários do tenant, preservando dados conforme política de retenção.
- Toda ação administrativa deve gerar auditoria.
- Um tenant não pode consultar nem alterar dados de outro.

## RF-002 — Planos e assinaturas (P1)
- Criar planos com módulos, limites e recursos habilitados.
- Associar assinatura, ciclo, status, período de teste e histórico.
- Controlar limites configuráveis: usuários, filiais, passageiros, veículos, armazenamento e funcionalidades.
- Integração de cobrança SaaS é dependente de gateway a selecionar.

## RF-003 — Usuários e permissões (P0)
- Criar, convidar, ativar, bloquear e desativar usuários.
- Associar papéis e permissões granulares.
- Restringir acesso por tenant, filial, módulo e recurso.
- Registrar login, logout, falhas e alterações de permissão.
- Implementar recuperação segura de senha e política de sessão.

## RF-004 — CRM (P1)
- Cadastrar prospect, empresa, contato e oportunidade.
- Configurar funil e etapas.
- Registrar tarefas, reuniões, ligações, e-mails e observações.
- Definir responsável, valor estimado, probabilidade e data prevista.
- Converter oportunidade em cliente/contrato preservando histórico.
- Pesquisar, filtrar, ordenar e exportar conforme permissão.

## RF-005 — Empresas contratantes (P0)
- Cadastrar empresa, unidades, endereços, contatos e responsáveis.
- Controlar status e histórico.
- Permitir associação a um ou mais contratos.
- Evitar duplicidade por documento empresarial dentro do tenant, com tratamento de exceções.

## RF-006 — Contratos (P0)
- Cadastrar número, cliente, unidade, objeto, vigência, status, anexos e responsáveis.
- Registrar aditivos, reajustes, renovação e encerramento.
- Configurar serviços, linhas/unidades abrangidas, calendário, níveis de serviço e regra comercial.
- Alertar sobre vencimento e reajuste com antecedência configurável.
- Não permitir faturamento de período fora da vigência sem justificativa e autorização.

## RF-007 — Passageiros (P0)
- Cadastrar individualmente ou importar CSV/XLSX com pré-validação.
- Associar passageiro à empresa, unidade, contrato, centro de custo e situação.
- Permitir campos configuráveis, respeitando minimização de dados.
- Registrar histórico de vínculo e alterações.
- Controlar duplicidades e erros de importação.
- Restringir visualização e exportação de dados pessoais.

## RF-008 — Linhas, itinerários e paradas (P0)
- Criar linha associada a contrato e unidade.
- Definir paradas ordenadas, horários previstos, dias de operação e turno.
- Definir vigência e versões do itinerário.
- Associar passageiros e capacidade planejada.
- Alterações devem preservar histórico e não modificar retroativamente viagens executadas.

## RF-009 — Programação de viagens (P0)
- Criar viagem recorrente ou avulsa.
- Associar contrato, linha, data, horário, veículo e motorista.
- Validar capacidade e conflitos de alocação.
- Permitir substituição com motivo e auditoria.
- Controlar estados: planejada, confirmada, em andamento, concluída, cancelada e não realizada (ajustáveis).
- Registrar horário real, quilometragem e observações quando aplicável.

## RF-010 — Controle de embarque (P1/configurável)
- Permitir lista prevista de passageiros por viagem.
- Registrar embarque, ausência e observações, manualmente ou por mecanismo futuro.
- Registrar usuário, data/hora e origem da marcação.
- Não exigir coleta de localização do passageiro por padrão.
- Definir como lidar com passageiros sem reserva ou embarque excepcional.

## RF-011 — Frota (P0)
- Cadastrar veículo, propriedade, tipo, capacidade, placa, identificadores e status.
- Registrar documentação e vencimentos.
- Controlar disponibilidade e bloqueio operacional.
- Registrar inspeções e histórico de manutenção.
- Impedir alocação de veículo bloqueado ou indisponível.

## RF-012 — Motoristas (P0)
- Cadastrar dados profissionais, documentos, habilitações e validade.
- Controlar disponibilidade e impedimentos.
- Associar motorista a viagens e escalas.
- Alertar sobre vencimentos.
- Impedir alocação quando houver impedimento configurado.

## RF-013 — Escalas (P1)
- Planejar escalas por período, turno e unidade.
- Detectar sobreposição e conflitos.
- Permitir troca e substituição com justificativa.
- Regras trabalhistas e limites de jornada devem ser configurados após validação jurídica/operacional; o sistema não deve presumir parâmetros legais.

## RF-014 — Ocorrências (P0)
- Registrar categoria, severidade, viagem/contrato, descrição, responsável e anexos.
- Controlar status, comentários, prazos e resolução.
- Gerar notificações conforme regras configuradas.
- Manter histórico completo.

## RF-015 — Manutenção e custos de frota (P1)
- Agendar manutenção preventiva e registrar corretiva.
- Registrar oficina, itens, custo, data, odômetro e documentos.
- Bloquear veículo durante indisponibilidade.
- Apresentar histórico e custo por veículo.

## RF-016 — Financeiro (P0)
- Registrar contas a pagar/receber, categorias, vencimento, competência, valor e status.
- Associar lançamentos a cliente, contrato, viagem, veículo ou centro de custo.
- Gerar títulos a receber a partir de medição/faturamento aprovada.
- Registrar pagamentos parciais, descontos, juros e estornos conforme política.
- Manter trilha de alterações.
- Não declarar integração bancária ou fiscal como concluída sem homologação.

## RF-017 — Medição e faturamento contratual (P0)
- Gerar prévia de medição por período conforme regra do contrato.
- Permitir revisão, ajustes justificados e aprovação.
- Registrar memória de cálculo.
- Após aprovação, gerar cobrança/conta a receber.
- Suportar regras comerciais configuráveis e combinação de componentes.

## RF-018 — Portal contratante (P1)
- Usuários externos só visualizam dados vinculados à empresa/contrato autorizados.
- Permitir consulta de viagens, passageiros, ocorrências, documentos e faturas conforme permissões.
- Registrar solicitações e acompanhar status.
- Permitir importação de passageiros somente se habilitada pelo tenant.

## RF-019 — Documentos (P0)
- Upload seguro com validação de tipo e tamanho.
- Armazenamento privado, metadados, validade e associação a entidade.
- Controle de acesso e download auditado para documentos sensíveis.
- URLs temporárias quando houver storage externo.

## RF-020 — Notificações (P1)
- Central interna com lido/não lido.
- Preferências por usuário e evento.
- Envio por e-mail e provedores adicionais configurados.
- Fila, retentativa, idempotência e log de entrega.
- Falhas de envio não podem perder o evento de negócio.

## RF-021 — Dashboards e relatórios (P1)
- Painéis distintos por perfil.
- Indicadores com fórmula, período e fonte definidos.
- Filtros por contrato, cliente, filial, linha e veículo.
- Exportação respeitando autorização e limites.

## RF-022 — Auditoria (P0)
- Registrar ator, tenant, ação, entidade, identificador, timestamp e contexto necessário.
- Registrar alterações relevantes e ações administrativas.
- Não armazenar segredos, tokens ou dados pessoais desnecessários em logs.
- Logs de auditoria não devem ser editáveis por usuários comuns.

## RF-023 — IA (P2)
- Responder somente com dados que o usuário pode acessar.
- Exibir período, filtros e fontes dos indicadores utilizados.
- Não executar ações financeiras, contratuais ou operacionais críticas sem confirmação explícita.
- Não enviar dados pessoais a provedores externos sem base legal, configuração e avaliação de privacidade.
- Registrar uso e custo de IA sem armazenar prompts sensíveis desnecessariamente.

## RF-024 — Configurações (P0)
- Configurar timezone, moeda, idioma, calendário, parâmetros de operação, templates e regras de notificação.
- Configurações globais e do tenant devem ser claramente separadas.
- Mudanças críticas devem ser auditadas.

## RF-025 — Pesquisa e experiência (P1)
- Busca global limitada aos dados autorizados.
- Filtros persistentes por tela quando apropriado.
- Paginação no servidor.
- Estados de carregamento, vazio, erro e sucesso.
- Ações destrutivas exigem confirmação e explicação.

## RF-026 — Importação e exportação (P1)
- Importar passageiros, veículos e dados de referência por modelos oficiais.
- Validar antes de persistir.
- Exibir relatório de sucesso, falhas e linhas rejeitadas.
- Exportar apenas campos autorizados, com registro de auditoria.
