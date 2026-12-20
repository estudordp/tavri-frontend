# 05 — Modelo de dados conceitual

Este é um modelo inicial de domínio, não um DDL definitivo. Campos, cardinalidades e restrições devem ser refinados após a descoberta operacional.

## 1. Plataforma SaaS
- `tenants`: transportadoras clientes da plataforma.
- `plans`: planos comerciais.
- `subscriptions`: assinatura, ciclo, status e vigência.
- `tenant_features`: recursos habilitados e limites.
- `platform_users`: administradores globais, separados dos usuários de tenant quando apropriado.
- `platform_audit_logs`: auditoria global.

## 2. Identidade e acesso
- `users`: usuários do tenant.
- `roles`: papéis.
- `permissions`: permissões.
- `role_permissions`: relação papel-permissão.
- `user_roles`: papéis atribuídos.
- `user_branch_scopes`: escopo por filial/unidade.
- `login_events`: eventos de autenticação.

## 3. Organização e CRM
- `branches`: filiais/unidades da transportadora.
- `companies`: empresas contratantes/prospects.
- `company_units`: unidades/locais do contratante.
- `company_contacts`: contatos.
- `leads`: prospects, se separados de companies.
- `opportunities`: oportunidades.
- `sales_pipelines`: funis.
- `sales_stages`: etapas.
- `activities`: tarefas, reuniões, ligações e interações.
- `proposals`: propostas.
- `proposal_versions`: versões e histórico.

## 4. Contratos
- `contracts`: contrato principal.
- `contract_amendments`: aditivos.
- `contract_services`: serviços e componentes contratados.
- `contract_pricing_rules`: regras de preço/medição.
- `contract_slas`: níveis de serviço.
- `contract_documents`: associação a documentos.
- `contract_revisions`: histórico de alterações relevantes.

## 5. Passageiros
- `passengers`: cadastro mínimo necessário.
- `passenger_employments`: vínculo com empresa/unidade/contrato e vigência.
- `passenger_assignments`: associação a linha/turno/parada com vigência.
- `passenger_import_batches`: lotes de importação.
- `passenger_import_rows`: resultado por linha.
- `passenger_requests`: solicitações de alteração, quando aplicável.

Evitar armazenar dados pessoais que não sejam necessários à operação. Acesso a endereço, telefone e outros dados deve ser restrito.

## 6. Linhas e itinerários
- `transport_lines`: linha.
- `route_versions`: versão do itinerário e vigência.
- `route_stops`: paradas ordenadas.
- `service_calendars`: dias de operação e exceções.
- `shifts`: turnos.
- `line_passenger_assignments`: vínculo entre passageiro e linha, se adotado.

## 7. Frota e motoristas
- `vehicles`: veículos.
- `vehicle_documents`: documentos e validade.
- `vehicle_maintenance_orders`: manutenção.
- `vehicle_inspections`: inspeções.
- `vehicle_expenses`: despesas.
- `drivers`: motoristas.
- `driver_documents`: habilitações e documentos.
- `driver_availability`: disponibilidade/impedimentos.
- `driver_shifts`: escalas.
- `vehicle_availability`: indisponibilidades.

## 8. Programação e execução
- `trip_templates`: modelos recorrentes.
- `trips`: viagens programadas/executadas.
- `trip_assignments`: veículo e motorista designados, com histórico.
- `trip_passengers`: passageiros previstos/embarques, se habilitado.
- `trip_events`: eventos de execução.
- `trip_occurrences`: ocorrências associadas.
- `trip_metrics`: km, tempos e métricas efetivas.
- `service_measurements`: medição por contrato/período.

## 9. Financeiro
- `financial_categories`: categorias.
- `cost_centers`: centros de custo.
- `accounts_payable`: contas a pagar.
- `accounts_receivable`: contas a receber.
- `financial_transactions`: pagamentos/recebimentos.
- `invoices`: documentos de faturamento interno/externo.
- `invoice_items`: itens.
- `billing_runs`: lotes de medição/faturamento.
- `billing_adjustments`: ajustes justificados.
- `bank_reconciliations`: conciliação, se adotada.
- `financial_audit_events`: eventos financeiros.

## 10. Documentos, comunicação e auditoria
- `documents`: metadados e referência ao storage.
- `document_versions`: versões.
- `notifications`: notificações internas.
- `notification_preferences`: preferências.
- `notification_deliveries`: tentativas de entrega.
- `audit_logs`: auditoria por tenant.
- `integration_connections`: configuração segura de integrações.
- `integration_events`: eventos externos e processamento.
- `ai_interactions`: metadados mínimos de uso de IA, sem conteúdo sensível desnecessário.

## 11. Campos comuns recomendados
Nas tabelas de domínio do tenant:
- `id` (UUID recomendado, ou estratégia uniforme definida no ADR);
- `tenant_id`;
- `created_at`, `updated_at`;
- `created_by`, `updated_by` quando relevante;
- `deleted_at` somente quando exclusão lógica fizer sentido.

## 12. Regras de integridade
- Foreign keys entre entidades relacionadas.
- Chaves únicas compostas com `tenant_id`.
- Índices em `tenant_id` e campos frequentes de filtro.
- Nunca confiar em IDs enviados pelo frontend sem verificar tenant e permissão.
- Dados históricos de viagens e faturamento devem manter snapshot dos dados essenciais usados no cálculo.
- Não armazenar credenciais de integração em texto puro.
