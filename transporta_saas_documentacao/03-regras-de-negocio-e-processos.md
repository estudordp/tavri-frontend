# 03 — Regras de negócio e processos

## 1. Princípios gerais
1. Todo registro operacional pertence a um tenant.
2. Contratos e serviços devem ter vigência.
3. Viagens executadas são registros históricos: alterações posteriores devem gerar retificação auditada, não sobrescrever silenciosamente o passado.
4. A capacidade do veículo não pode ser excedida, salvo regra excepcional explicitamente habilitada e autorizada.
5. Um veículo ou motorista indisponível não pode ser alocado.
6. Toda substituição de veículo, motorista, linha ou horário deve guardar motivo, autor e data.
7. Valores financeiros devem manter precisão decimal; nunca usar ponto flutuante binário para dinheiro.
8. Exclusão de dados com histórico financeiro ou operacional deve ser lógica/arquivamento, conforme política de retenção.
9. O sistema deve aplicar timezone configurado pelo tenant e armazenar timestamps de forma consistente.
10. Regras específicas de cobrança, turnos, embarque e operação devem ser configuráveis até serem validadas.

## 2. Processo comercial
1. Comercial cadastra prospect e contatos.
2. Registra oportunidade, origem, responsável, valor estimado e previsão.
3. Registra atividades e histórico.
4. Elabora proposta com escopo, preço, validade e condições.
5. Ao aprovar, converte prospect em empresa contratante e cria contrato, preservando vínculo e histórico.
6. A proposta aprovada não deve ser alterada; revisões geram nova versão.

## 3. Processo de contrato
1. Cadastrar cliente, unidade, responsáveis e contrato.
2. Definir vigência, serviços, locais, linhas, calendário, SLA e regra de cobrança.
3. Anexar contrato assinado e aditivos.
4. Aprovar e ativar.
5. Alertar vencimentos, reajustes e renovações.
6. Encerrar ou renovar com histórico e data efetiva.

## 4. Processo de planejamento operacional
1. Cadastrar passageiros elegíveis.
2. Definir linhas, itinerários, paradas e horários.
3. Associar passageiros às linhas/turnos, se aplicável.
4. Criar programação recorrente ou avulsa.
5. Alocar veículo e motorista.
6. Validar disponibilidade, capacidade, vigência do contrato e conflitos.
7. Publicar/confirmar programação.
8. Registrar alterações e comunicar pessoas autorizadas.

## 5. Processo de execução
1. Viagem passa de planejada para confirmada.
2. Motorista/operador inicia viagem.
3. Registrar eventos e horários reais.
4. Registrar embarques/ausências, se esse controle estiver habilitado.
5. Registrar ocorrências, atrasos, substituições e anexos.
6. Finalizar viagem com dados efetivos.
7. Viagem cancelada ou não realizada exige motivo.
8. Dados finalizados alimentam medição e relatórios.

## 6. Processo financeiro
1. Contrato define regra de medição.
2. Sistema calcula prévia com base nos serviços/viagens/dados elegíveis.
3. Financeiro confere memória de cálculo e ajustes.
4. Responsável aprova medição.
5. Sistema gera conta a receber e documento de faturamento interno.
6. Pagamento é conciliado manualmente ou via integração homologada.
7. Divergências e estornos ficam auditados.

## 7. Regras configuráveis de cobrança
O modelo deve comportar:
- valor fixo mensal;
- valor por viagem;
- valor por quilômetro;
- valor por passageiro;
- valor por veículo/turno;
- faixas de utilização;
- componentes combinados;
- adicionais, descontos e penalidades contratuais.

A aplicação efetiva de cada regra, arredondamento, impostos, tolerâncias, viagens canceladas, feriados e reajustes precisa ser validada por contrato.

## 8. Estados sugeridos
### Contrato
Rascunho → Em revisão → Aguardando assinatura → Ativo → Suspenso → Encerrado/Expirado.

### Viagem
Planejada → Confirmada → Em andamento → Concluída.
Alternativas: Cancelada, Não realizada, Em ocorrência.

### Ocorrência
Aberta → Em análise → Em atendimento → Resolvida → Encerrada.
Reabertura deve manter histórico.

### Manutenção
Solicitada → Agendada → Em execução → Concluída/Cancelada.

## 9. Pendências de descoberta — não presumir respostas
As questões abaixo devem ser respondidas com a transportadora piloto antes de congelar regras:

### Modelo de serviço
- Transporte é exclusivamente de funcionários ou também outros passageiros?
- É fretamento contínuo, transporte eventual, linhas regulares, viagens executivas ou combinação?
- Há contratos por unidade, rota, veículo, km, passageiro, viagem ou mensalidade?
- Há subcontratação de outras transportadoras?

### Programação
- Linhas e horários são fixos?
- Existem turnos de entrada/saída e escalas variáveis?
- A empresa contratante envia lista de passageiros? Com que frequência e formato?
- Passageiros podem solicitar mudança de ponto/linha?
- Como são tratados feriados, férias coletivas, horas extras e mudanças de turno?

### Embarque e execução
- É necessário registrar presença/embarque?
- Quem registra: motorista, fiscal, passageiro ou operador?
- Existe cartão, QR Code, lista impressa ou aplicativo?
- É necessário rastreamento GPS em tempo real?
- Como são registrados atrasos, desvios e viagens extras?

### Frota e equipe
- Frota própria, terceirizada ou mista?
- Motoristas são empregados, agregados ou terceirizados?
- Há veículos reserva?
- Quais documentos e inspeções são controlados?
- Quais regras de jornada e descanso precisam ser verificadas?

### Financeiro e fiscal
- Como é calculado o valor de cada contrato?
- Qual o ciclo de medição e faturamento?
- Quais sistemas contábeis, bancários ou fiscais são usados?
- Quais documentos fiscais são emitidos e por quem?
- Como são tratados reajustes, multas, glosas e serviços extras?

### Clientes e integrações
- A empresa contratante precisa de portal?
- Quais dados ela pode consultar e alterar?
- Existem sistemas de RH/ERP para importar passageiros e turnos?
- Há fornecedor de rastreamento, telemetria, mapas, WhatsApp ou pagamento?

### Operação e escala
- Quantas empresas, contratos, passageiros, veículos e viagens por dia?
- Quantas filiais e usuários?
- Há operação 24x7?
- Quais relatórios são indispensáveis para diretoria e contratantes?

## 10. Decisões que exigem aprovação
Não escolher sem validação:
- estratégia definitiva de multi-tenancy físico/lógico;
- gateway de assinatura SaaS;
- gateway de cobrança de clientes;
- provedor de mapas/GPS;
- provedor WhatsApp/e-mail;
- regras legais de jornada;
- requisitos fiscais e integrações;
- política de retenção e descarte de dados;
- autenticação externa/SSO.
