// Gerado a partir de database/schema.sql (mantido em JS para ser empacotado no Vercel).
module.exports = `-- SmartStock - esquema PostgreSQL
-- É aplicado automaticamente na primeira requisição (ou com \`npm run db:init\`).

CREATE TABLE IF NOT EXISTS produtos (
  id             SERIAL PRIMARY KEY,
  nome           VARCHAR(120)  NOT NULL,
  categoria      VARCHAR(60)   NOT NULL,
  descricao      VARCHAR(500)  NOT NULL DEFAULT '',
  quantidade     INTEGER       NOT NULL DEFAULT 0 CHECK (quantidade >= 0),
  estoque_minimo INTEGER       NOT NULL DEFAULT 5 CHECK (estoque_minimo >= 0),
  preco          NUMERIC(12,2) NOT NULL CHECK (preco >= 0),
  criado_em      TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS movimentacoes (
  id           SERIAL PRIMARY KEY,
  produto_id   INTEGER      NOT NULL REFERENCES produtos(id) ON DELETE CASCADE,
  tipo         VARCHAR(3)   NOT NULL CHECK (tipo IN ('in', 'out')),
  quantidade   INTEGER      NOT NULL CHECK (quantidade > 0),
  observacao   VARCHAR(255),
  criado_em    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS config (
  id      INTEGER PRIMARY KEY CHECK (id = 1),
  company VARCHAR(120) NOT NULL,
  cnpj    VARCHAR(30)  NOT NULL DEFAULT '',
  email   VARCHAR(254) NOT NULL,
  def_min INTEGER      NOT NULL DEFAULT 5 CHECK (def_min >= 0),
  alerts  BOOLEAN      NOT NULL DEFAULT TRUE
);

CREATE INDEX IF NOT EXISTS idx_produtos_nome ON produtos (nome);
CREATE INDEX IF NOT EXISTS idx_produtos_categoria ON produtos (categoria);
CREATE INDEX IF NOT EXISTS idx_mov_produto ON movimentacoes (produto_id);
CREATE INDEX IF NOT EXISTS idx_mov_criado_em ON movimentacoes (criado_em DESC);
`;
