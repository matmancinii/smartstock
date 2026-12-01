# Modelagem do Banco de Dados – SmartStock

```mermaid
erDiagram
    PRODUTOS ||--o{ MOVIMENTACOES : possui
    PRODUTOS {
        string id PK
        string nome
        string cat
        int qty
        int min
        float price
        datetime date
    }
    MOVIMENTACOES {
        string id PK
        string pid FK
        string tipo "in | out"
        int qty
        datetime date
    }
```
