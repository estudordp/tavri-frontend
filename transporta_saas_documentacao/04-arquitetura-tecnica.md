# 04 — Arquitetura técnica

## 1. Stack

### Backend
- PHP 8.x compatível com a versão Laravel escolhida no início do projeto.
- Laravel como framework principal.
- Composer para dependências.
- PostgreSQL como banco relacional.
- Laravel Sanctum para autenticação SPA/API, após avaliação do modelo de sessão.
- Redis opcional para cache, filas e locks distribuídos.
- Pest ou PHPUnit para testes.
- OpenAPI/Swagger para documentação da API.

**Importante:** verificar compatibilidade real entre a versão de PHP instalada, Laravel e dependências. Não fixar PHP 8.6 ou uma versão futura de framework sem conferir suporte oficial no momento da implementação.

### Frontend
- Angular + TypeScript.
- Biblioteca visual: **PrimeNG** (decidido pelo cliente em 19/12/2026).
- Angular Router, Reactive Forms, Signals e RxJS conforme necessidade.
- Design system próprio baseado em tokens.

### Infraestrutura
- Docker e Docker Compose para desenvolvimento.
- PostgreSQL gerenciado em produção.
- Storage privado compatível com S3 ou Azure Blob.
- CI/CD com testes, análise estática e migrações controladas.
- Monitoramento de erros, logs estruturados, métricas e alertas.

## 2. Estilo arquitetural
Monólito modular com limites de domínio explícitos. Evitar microsserviços no início. Cada módulo deve conter casos de uso, regras, validações, políticas de autorização e testes. Usar eventos internos para desacoplar processos quando houver benefício real.

Estrutura sugerida:

```text
app/
  Modules/
    Identity/
    Tenancy/
    CRM/
    Contracts/
    Passengers/
    Routes/
    Scheduling/
    Trips/
    Fleet/
    Drivers/
    Occurrences/
    Finance/
    Documents/
    Notifications/
    Reporting/
    AI/
  Shared/
    Support/
    Exceptions/
    Contracts/
```

A estrutura deve respeitar convenções Laravel e não criar camadas artificiais. Repositories só quando houver necessidade concreta de abstração ou complexidade de persistência. Controllers finos; lógica de aplicação em Actions/UseCases/Services coesos.

## 3. Multi-tenancy
Premissa inicial: banco compartilhado e isolamento lógico por `tenant_id`, com possibilidade de evolução após avaliação de escala e requisitos contratuais.

Requisitos obrigatórios:
- Resolver tenant de forma confiável pela sessão/token/domínio configurado; nunca aceitar tenant_id arbitrário do cliente como prova de autorização.
- Aplicar escopo tenant em todas as consultas e comandos.
- Políticas de autorização no backend; esconder botão no frontend não é segurança.
- Índices compostos com tenant_id.
- Chaves únicas compostas por tenant quando aplicável.
- Jobs, eventos, cache, arquivos e notificações devem carregar contexto do tenant.
- Testes automatizados de isolamento para cada módulo.
- Storage segregado por tenant.
- Auditoria com tenant_id e ator.
- Usuário com acesso a múltiplos tenants somente se explicitamente suportado e validado.

Avaliar Row Level Security do PostgreSQL como camada adicional, sem tratá-la como substituta da autorização da aplicação.

## 4. Segurança e privacidade
- HTTPS obrigatório em produção.
- Hash de senha com mecanismo seguro suportado pelo framework.
- Proteção contra CSRF, XSS, SQL injection, mass assignment e abuso de API.
- Rate limiting em autenticação e endpoints sensíveis.
- Validação de arquivos por MIME real, tamanho e extensão.
- Segredos em secret manager/variáveis de ambiente, nunca no repositório.
- Criptografia em trânsito e, quando aplicável, em repouso.
- Princípio do menor privilégio.
- Auditoria para exportação e acesso a dados sensíveis.
- Política de backup e restauração testada.
- Adequação à LGPD: finalidade, minimização, base legal, direitos dos titulares, retenção e descarte. Definir papéis de controlador/operador em contratos.
- Não registrar dados pessoais ou credenciais em logs sem necessidade.

## 5. API
- REST versionada, por exemplo `/api/v1`.
- Recursos e nomes consistentes.
- Paginação, filtros e ordenação no servidor.
- Formato de erro padronizado.
- Idempotência em comandos críticos e integrações.
- Validação com Form Requests ou mecanismo equivalente.
- Autorização por Policies/Gates.
- Documentação OpenAPI atualizada.
- Não retornar entidades internas ou campos sensíveis por padrão.

## 6. Persistência
- Migrations revisadas e reversíveis quando possível.
- Foreign keys e constraints para integridade.
- Índices orientados às consultas reais.
- Valores monetários em NUMERIC/DECIMAL.
- Datas e timezone definidos consistentemente.
- Soft delete apenas quando fizer sentido; histórico de negócio não deve depender apenas de soft delete.
- Transações para operações que alterem múltiplas entidades.
- Concorrência tratada em alocação de veículo/motorista e aprovação de faturamento.

## 7. Processamento assíncrono
Usar filas para e-mail, notificações, importações, exportações, relatórios pesados, processamento de documentos e chamadas externas. Jobs devem ser idempotentes, observáveis e ter política de retry/dead-letter apropriada.

## 8. Observabilidade
- Logs estruturados com request_id/correlation_id e tenant_id quando seguro.
- Métricas de latência, erros, filas, jobs e consumo.
- Monitoramento de disponibilidade.
- Alertas para falhas críticas.
- Auditoria de negócio separada de logs técnicos.

## 9. Integrações
Criar contratos/adapters para provedores externos. Não acoplar regra de negócio a SDK específico. Cada integração deve ter sandbox, timeout, retry, idempotência, logs sanitizados e estratégia de falha.

## 10. Qualidade
- Testes unitários de regras.
- Testes de integração com PostgreSQL real.
- Testes de API e autorização.
- Testes de isolamento multi-tenant.
- Testes end-to-end dos fluxos críticos.
- Análise estática e formatação.
- Revisão de migrations e consultas.
- Testes de acessibilidade e responsividade no frontend.
