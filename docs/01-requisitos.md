# 01 — Requisitos do SmartStock

## Objetivo

Controlar produtos, níveis de estoque e movimentações de uma pequena empresa por uma interface web e API REST.

## Requisitos funcionais

- **RF01:** oferecer login demonstrativo com credenciais predefinidas; esse login não é adequado para produção.
- **RF02:** cadastrar, consultar, editar e excluir produtos.
- **RF03:** pesquisar, filtrar e paginar produtos e consultar categorias.
- **RF04:** registrar entradas e saídas de produtos.
- **RF05:** atualizar saldo e histórico em uma transação e recusar saída maior que o saldo.
- **RF06:** exibir indicadores do estoque no dashboard.
- **RF07:** fornecer resumo de estoque por categoria.
- **RF08:** responder perguntas sobre os dados de estoque; encaminhar para n8n se `N8N_WEBHOOK_URL` estiver configurada.
- **RF09:** documentar as operações da API com OpenAPI/Swagger.

## Requisitos não funcionais

- **RNF01:** usar HTTP e JSON para a API REST.
- **RNF02:** persistir produtos e movimentações em PostgreSQL.
- **RNF03:** validar os dados e usar transação para alterações de saldo.
- **RNF04:** manter credenciais fora do controle de versão.

O código de login é demonstrativo e o n8n é opcional; a presença das rotas não comprova serviços externos configurados.
