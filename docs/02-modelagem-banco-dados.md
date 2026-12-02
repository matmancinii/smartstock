# Modelagem do Banco de Dados – SmartStock (PostgreSQL)

Script completo: [`backend/database/schema.sql`](../backend/database/schema.sql) (aplicado automaticamente pela API).

```mermaid
erDiagram
    PRODUTOS ||--o{ MOVIMENTACOES : "possui"
    PRODUTOS {
        serial id PK
        varchar nome
        varchar categoria
        varchar descricao
        int quantidade "CHECK >= 0"
        int estoque_minimo "CHECK >= 0"
        numeric preco "CHECK >= 0"
        timestamptz criado_em "data de cadastro"
    }
    MOVIMENTACOES {
        serial id PK
        int produto_id FK "ON DELETE CASCADE"
        varchar tipo "in (entrada) | out (saida)"
        int quantidade "CHECK > 0"
        varchar observacao "opcional"
        timestamptz criado_em "data"
    }
    CONFIG {
        int id PK "sempre 1"
        varchar company
        varchar cnpj
        varchar email
        int def_min
        boolean alerts
    }
```

**Regras de negócio**
- Entrada soma e saída subtrai de `produtos.quantidade`, na mesma transação que grava a movimentação (`SELECT … FOR UPDATE` evita corrida).
- Saída maior que o saldo é recusada (HTTP 400) e `quantidade` nunca fica negativa (CHECK no banco).
- `config` guarda os dados da empresa (uma única linha).
