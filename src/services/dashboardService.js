const db = require('../config/db');
const movimentacoes = require('./movimentacaoService');

exports.indicadores = async () => {
  const t = (await db.query(
    `SELECT COUNT(*)::int AS total_produtos, COALESCE(SUM(quantidade),0)::int AS quantidade_total,
     COALESCE(SUM(quantidade*preco),0)::float AS valor_total FROM produtos`)).rows[0];
  const [baixo, categorias, ultimas, mov, fluxo] = await Promise.all([
    db.query('SELECT * FROM produtos WHERE quantidade <= estoque_minimo ORDER BY (quantidade - estoque_minimo), nome'),
    db.query('SELECT categoria, SUM(quantidade)::int AS quantidade FROM produtos GROUP BY 1 ORDER BY 2 DESC'),
    movimentacoes.listar({ limit: 6 }),
    db.query('SELECT COUNT(*)::int AS total, COALESCE(SUM(quantidade),0)::int AS unidades FROM movimentacoes'),
    db.query(
      `SELECT to_char(d, 'DD/MM') AS dia,
        COALESCE(SUM(m.quantidade) FILTER (WHERE m.tipo = 'ENTRADA'), 0)::int AS entradas,
        COALESCE(SUM(m.quantidade) FILTER (WHERE m.tipo = 'SAIDA'), 0)::int AS saidas
       FROM generate_series(CURRENT_DATE::timestamp - interval '6 day', CURRENT_DATE::timestamp, interval '1 day') d
       LEFT JOIN movimentacoes m ON m.data::date = d::date GROUP BY d ORDER BY d`)]);
  return { ...t, produtos_estoque_baixo: baixo.rows, por_categoria: categorias.rows, ultimas_movimentacoes: ultimas,
    total_movimentacoes: mov.rows[0].total, unidades_movimentadas: mov.rows[0].unidades, fluxo: fluxo.rows };
};

exports.relatorio = async () =>
  (await db.query(
    `SELECT categoria, COUNT(*)::int AS produtos, SUM(quantidade)::int AS quantidade, SUM(quantidade*preco)::float AS valor,
     (COUNT(*) FILTER (WHERE quantidade <= estoque_minimo))::int AS em_alerta FROM produtos GROUP BY 1 ORDER BY valor DESC`)).rows;
