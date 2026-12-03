# 02 — Arquitetura da solução

```mermaid
flowchart LR
  U[Operador] --> FE[Interface web em public/]
  FE -->|HTTP / JSON| API[API Node.js + Express]
  API --> CTRL[Routes e controllers]
  CTRL --> SVC[Services]
  SVC -->|SQL via pg| DB[(PostgreSQL)]
  API --> SW[Swagger UI / OpenAPI]
  SVC -.->|se configurado| N8N[n8n]
```

## Fluxo de movimentação

```mermaid
sequenceDiagram
  actor U as Operador
  participant FE as Interface web
  participant API as API Express
  participant DB as PostgreSQL
  U->>FE: Registra entrada ou saída
  FE->>API: POST /api/movimentacoes
  API->>DB: Valida saldo e grava movimentação + saldo
  DB-->>API: Confirma a transação
  API-->>FE: Resposta JSON
  FE-->>U: Mostra o saldo atualizado
```

## Componentes

- `public/index.html`: interface web servida pelo Express.
- `server.js` e `src/routes/`: inicialização e rotas HTTP.
- `src/controllers/`: recebe requisições e envia respostas.
- `src/services/`: regras de negócio para produtos, movimentações, dashboard e IA.
- `src/config/db.js`: pool PostgreSQL configurado pelas variáveis `DB_*`.
- `src/config/swagger.js`: contrato OpenAPI servido em `/api-docs`.
- `docs/openapi.json` e `docs/index.html`: versão estática da documentação.

Para provar a integração, registre uma movimentação na interface, mostre a rota e resposta no Swagger e confirme saldo e histórico no PostgreSQL.
