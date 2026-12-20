# Plataforma SaaS de Gestão de Transporte Corporativo de Passageiros

**Status:** especificação funcional e técnica inicial — versão 1.0  
**Nome do produto:** Tavri  
**Stack definida:** PHP + Laravel + Composer + PostgreSQL  
**Frontend definido:** Angular + TypeScript + PrimeNG (UI via Google Stitch)  
**Ferramenta de UI/UX:** Google Stitch

## Objetivo

Construir uma plataforma SaaS multi-tenant para empresas que prestam serviços de transporte corporativo de passageiros, especialmente transporte de funcionários de empresas contratantes. A plataforma deve centralizar gestão comercial, contratos, passageiros, linhas, itinerários, programação, viagens, frota, motoristas, financeiro, documentos, comunicação, relatórios e recursos de inteligência artificial.

A solução deve ser projetada como produto comercial completo, não como protótipo descartável. A implementação será feita em entregas controladas, mas a arquitetura e a especificação devem contemplar o produto integral.

## Documentos

1. `01-visao-produto-e-escopo.md` — visão, objetivos, usuários, módulos e limites.
2. `02-requisitos-funcionais.md` — requisitos funcionais detalhados e critérios de aceite.
3. `03-regras-de-negocio-e-processos.md` — processos, regras e decisões pendentes.
4. `04-arquitetura-tecnica.md` — arquitetura Laravel, Angular, PostgreSQL, multi-tenancy e qualidade.
5. `05-modelo-de-dados.md` — entidades e relacionamentos conceituais.
6. `06-ui-ux-e-design-system.md` — diretrizes de experiência, navegação e componentes.
7. `07-plano-de-entrega-e-qualidade.md` — plano de execução, testes e Definition of Done.
8. `08-prompt-google-stitch.md` — prompt completo para gerar UI/UX no Stitch.

## Premissas e ressalvas

O único contexto operacional confirmado até agora é que a empresa de referência, Zanca Transporte, transporta pessoas e possui contratos com empresas. Ainda não foram confirmados detalhes como frota própria/terceirizada, modelo de cobrança, turnos, itinerários fixos, transporte sob demanda, controle de embarque ou integrações existentes.

Por isso, este conjunto descreve uma plataforma abrangente e separa:
- **Requisito-base:** capacidade que o produto deve oferecer.
- **Configurável:** comportamento que pode variar por transportadora ou contrato.
- **A validar:** regra que depende de entrevistas e confirmação operacional.

A IA desenvolvedora não deve transformar hipóteses em regras fixas. Deve implementar estruturas configuráveis quando possível e registrar dúvidas bloqueantes antes de tomar decisões irreversíveis.

## Instruções gerais para os agentes de desenvolvimento

- Leia todos os documentos antes de criar ou alterar código.
- Não invente regras de negócio nem remova requisitos silenciosamente.
- Não implemente apenas telas estáticas: funcionalidades precisam de persistência, validação, autorização, testes e tratamento de erros.
- Não use dados reais de passageiros em ambientes de demonstração.
- Não misture dados de tenants.
- Não implemente emissão fiscal, rastreamento GPS, roteirização automática, WhatsApp ou pagamentos como se fossem integrações prontas sem definir fornecedor, credenciais, contratos e homologação.
- Registre decisões arquiteturais (ADRs) e atualize a documentação quando houver mudança aprovada.
- Antes de desenvolver cada módulo, apresente plano técnico, entidades, endpoints, telas e critérios de aceite.
