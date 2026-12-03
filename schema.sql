CREATE TABLE IF NOT EXISTS produtos (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  categoria VARCHAR(60) NOT NULL DEFAULT 'Geral',
  descricao TEXT,
  quantidade INT NOT NULL DEFAULT 0 CHECK (quantidade >= 0),
  estoque_minimo INT NOT NULL DEFAULT 0 CHECK (estoque_minimo >= 0),
  preco NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (preco >= 0),
  data_cadastro TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS movimentacoes (
  id SERIAL PRIMARY KEY,
  produto_id INT NOT NULL REFERENCES produtos(id) ON DELETE CASCADE,
  tipo VARCHAR(10) NOT NULL CHECK (tipo IN ('ENTRADA','SAIDA')),
  quantidade INT NOT NULL CHECK (quantidade > 0),
  observacao TEXT,
  data TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_mov_produto ON movimentacoes(produto_id);
INSERT INTO produtos (nome,categoria,descricao,quantidade,estoque_minimo,preco)
SELECT * FROM (VALUES
 ('Cabo HDMI 2m','Informática','Cabo 4K com blindagem',85,30,29.90),
 ('Mouse sem fio','Informática','Receptor USB, 1600 dpi',12,20,54.00),
 ('Caneta esferográfica azul','Papelaria','Caixa com 50 un.',140,40,38.50),
 ('Resma papel A4','Papelaria','500 folhas, 75 g',8,15,27.80),
 ('Detergente neutro 500ml','Limpeza','Uso geral',60,25,3.90)
) v WHERE NOT EXISTS (SELECT 1 FROM produtos);
