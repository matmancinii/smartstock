# 03 — Modelo do banco de dados

O script de referência é [`../schema.sql`](../schema.sql); o DER gráfico existente é [`DER.png`](DER.png).

```mermaid
erDiagram
  PRODUTOS ||--o{ MOVIMENTACOES : possui
  PRODUTOS {
    int id PK
    varchar nome
    varchar categoria
    text descricao
    int quantidade
    int estoque_minimo
    numeric preco
    timestamp data_cadastro
  }
  MOVIMENTACOES {
    int id PK
    int produto_id FK
    varchar tipo
    int quantidade
    text observacao
    timestamp data
  }
```

## Relacionamento e restrições

- Um produto pode ter zero ou muitas movimentações; cada movimentação pertence a um produto.
- A chave estrangeira `movimentacoes.produto_id` referencia `produtos.id` com exclusão em cascata.
- Quantidades de produto e estoque mínimo não podem ser negativas; quantidade de movimentação deve ser positiva.
- `tipo` aceita `ENTRADA` ou `SAIDA`.
- O índice `idx_mov_produto` apoia consultas do histórico por produto.
- Cinco produtos de demonstração são inseridos somente quando a tabela `produtos` está vazia.
