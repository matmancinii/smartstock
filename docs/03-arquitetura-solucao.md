# Arquitetura da solução — SmartStock

## Fluxo principal

```mermaid
flowchart LR
  U[Usuário] --> UI[Front-end React / TanStack Start]
  UI -->|HTTP JSON: /api/*| API[API Node.js / Express]
  API -->|SQL via pg| DB[(PostgreSQL)]
  API --> SW[Swagger UI / OpenAPI]
  UI -.->|API indisponível: modo demonstrativo| LS[(localStorage)]
  API -.->|estoque crítico, se configurado| N8N[n8n via webhook]
```

## Componentes

- **Front-end (`frontend/`)**: aplicação React/TypeScript. Em desenvolvimento, o Vite encaminha `/api` para a API. O estado tenta carregar de `GET /api/state`; se a API estiver indisponível, usa dados de demonstração e `localStorage`. Esse modo local não persiste no PostgreSQL.
- **API (`backend/`)**: Express expõe rotas REST JSON; controllers delegam regras aos serviços e o módulo de banco usa PostgreSQL. O middleware inicializa tabelas e dados de demonstração no primeiro acesso quando necessário.
- **Banco (`backend/database/schema.sql`)**: produtos, movimentações e configurações da empresa. Entrada/saída atualiza saldo e registra movimentação dentro da transação; saída acima do saldo é recusada.
- **Documentação**: a especificação OpenAPI é mantida em `backend/src/config/swagger.js`, servida como JSON em `/api/docs.json` e como Swagger UI em `/api/docs`.
- **Webhook n8n**: o backend pode enviar alerta de estoque crítico quando `N8N_WEBHOOK_ALERTA` está configurada. A API não depende do webhook para concluir uma operação.

## Sequência de uma movimentação

```mermaid
sequenceDiagram
  actor U as Usuário
  participant F as Front-end
  participant A as API Express
  participant D as PostgreSQL
  U->>F: Registra entrada ou saída
  F->>A: POST /api/movimentacoes
  A->>D: Valida saldo e grava movimentação + novo saldo
  D-->>A: Confirma transação
  A-->>F: Retorna movimentação e produto atualizados
  F-->>U: Atualiza telas e indicadores
```

## Observação sobre a demonstração

Para comprovar a integração da Aula 8, mantenha front-end e API ativos, conecte a API a um PostgreSQL real, confirme `GET /api/health` e faça uma alteração pelo front-end. Mostre a resposta correspondente na API/Swagger e a persistência no banco. A interface pode funcionar em modo demonstrativo sem API; esse modo, sozinho, não comprova integração.
