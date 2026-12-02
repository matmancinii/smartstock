const { query } = require('../config/db');
const produtos = require('./produtos.service');
const movimentacoes = require('./movimentacoes.service');

async function resumo() {
  const [totais, baixo, ultimas] = await Promise.all([
    query(`SELECT COUNT(*)::int AS total_produtos,
                  COALESCE(SUM(quantidade),0)::int AS quantidade_total,
                  COALESCE(SUM(quantidade * preco),0)::float8 AS valor_total,
                  COUNT(*) FILTER (WHERE quantidade > 0 AND quantidade <= estoque_minimo)::int AS estoque_baixo,
                  COUNT(*) FILTER (WHERE quantidade <= 0)::int AS sem_estoque,
                  COUNT(*) FILTER (WHERE quantidade > 0)::int AS itens_em_estoque
           FROM produtos`),
    query(`SELECT ${produtos.COLS} FROM produtos WHERE quantidade <= estoque_minimo
           ORDER BY (quantidade - estoque_minimo) ASC, nome ASC LIMIT 10`),
    movimentacoes.listar({ limit: 10 }),
  ]);
  return { ...totais.rows[0], produtos_estoque_baixo: baixo.rows, ultimas_movimentacoes: ultimas };
}

module.exports = { resumo };
