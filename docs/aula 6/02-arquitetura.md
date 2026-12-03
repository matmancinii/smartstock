# 02 — Arquitetura da solução

```mermaid
flowchart LR
  U[Operador] --> FE[Interface web em public/]
  FE -->|HTTP / JSON| API[Node.js + Express]
  API --> CTRL[Routes e controllers]
  CTRL --> SVC[Services]
  SVC -->|SQL via pg| DB[(PostgreSQL)]
  API --> SW[Swagger UI / OpenAPI]
  SVC -.->|se N8N_WEBHOOK_URL estiver definido| N8N[n8n]
```

## Componentes

- **Interface (`public/index.html`):** página web servida estaticamente pelo Express e conectada às rotas `/api`.
- **API (`server.js`, `src/routes`, `src/controllers`):** recebe HTTP, encaminha para controllers e serializa as respostas.
- **Serviços (`src/services`):** concentram consultas e regras de produtos, movimentações, dashboard, relatórios e perguntas sobre estoque.
- **Persistência (`src/config/db.js`):** pool PostgreSQL configurado por variáveis `DB_*`.
- **Contrato (`src/config/swagger.js`):** OpenAPI carregado por Swagger UI em `/api-docs`; cópia estática em `docs/openapi.json` e `docs/index.html`.
- **Webhook opcional:** `src/services/iaService.js` envia perguntas para n8n quando `N8N_WEBHOOK_URL` está presente.

## Fluxo de uma movimentação

```mermaid
sequenceDiagram
  actor U as Operador
  participant FE as Interface web
  participant API as API Express
  participant DB as PostgreSQL
  U->>FE: Registra entrada ou saída
  FE->>API: POST /api/movimentacoes
  API->>DB: Valida saldo e grava movimentação + saldo em transação
  DB-->>API: Confirma ou rejeita
  API-->>FE: Resposta JSON
  FE-->>U: Atualiza histórico e painel
```

## Demonstração da integração

Use o app em `http://localhost:3000`, registre uma movimentação pela interface, mostre a resposta correspondente em `/api-docs` e confirme a linha e o saldo no PostgreSQL via pgAdmin. Não grave a senha do banco no vídeo.
