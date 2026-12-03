# Requisitos do SmartStock

## Objetivo

Apoiar pequenas empresas no controle de produtos, níveis de estoque e movimentações, reduzindo erros de atualização manual.

## Atores

- **Administrador/operador:** acessa a interface e gerencia o estoque.
- **Serviço n8n:** recebe perguntas encaminhadas pelo backend quando está configurada.

## Requisitos funcionais

- **RF01:** aceitar login demonstrativo com credenciais predefinidas. Não representa autenticação adequada para produção.
- **RF02:** cadastrar, consultar, editar e excluir produtos.
- **RF03:** pesquisar, filtrar e paginar produtos; listar categorias.
- **RF04:** registrar movimentações de entrada e saída associadas a produtos.
- **RF05:** atualizar saldo e histórico na mesma transação; recusar saída acima do saldo disponível.
- **RF06:** apresentar indicadores de estoque no dashboard.
- **RF07:** apresentar resumo de relatórios por categoria.
- **RF08:** responder perguntas sobre os dados de estoque; opcionalmente encaminhar a pergunta a um webhook n8n configurado.
- **RF09:** disponibilizar especificação OpenAPI e interface Swagger para explorar as rotas.

## Requisitos não funcionais

- **RNF01:** usar API HTTP REST com dados JSON.
- **RNF02:** persistir os dados em PostgreSQL.
- **RNF03:** validar dados e usar transação para movimentações.
- **RNF04:** manter credenciais fora do código versionado, usando variáveis do `.env`.

## Fora do escopo comprovado

O login presente no código é apenas demonstrativo. A integração n8n só funciona com webhook configurado. O funcionamento desses serviços externos deve ser comprovado no ambiente de apresentação.
