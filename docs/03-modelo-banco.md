# 03 — Modelo do banco de dados

Script completo: [`../schema.sql`](../schema.sql). Diagrama gráfico: [`DER.png`](DER.png).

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

- Um produto tem zero ou muitas movimentações; cada movimentação referencia um produto.
- A chave estrangeira usa `ON DELETE CASCADE`.
- Quantidade e estoque mínimo não podem ser negativos; quantidade de movimentação deve ser positiva.
- O tipo da movimentação aceita `ENTRADA` ou `SAIDA`.
- `idx_mov_produto` indexa o histórico por produto.
- O script inclui cinco produtos de demonstração somente quando a tabela está vazia.
