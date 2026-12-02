const { query, withTransaction } = require('../config/db');
const AppError = require('../utils/AppError');
const alertas = require('./alertas.service');
const { COLS: PROD_COLS } = require('./produtos.service');

const MOV_COLS = `m.id, m.produto_id AS pid, p.nome AS produto, m.tipo, m.quantidade AS qty,
  m.observacao AS obs, m.criado_em AS date`;

/** Histórico filtrável por produto, tipo e período (de/ate em ISO). Mais recentes primeiro. */
async function listar({ produto_id, tipo, de, ate, limit, ordem = 'desc' } = {}) {
  const where = [];
  const params = [];
  const add = (cond, v) => { params.push(v); where.push(cond.replace('?', `$${params.length}`)); };
  if (produto_id) add('m.produto_id = ?', Number(produto_id));
  if (tipo) {
    if (!['in', 'out'].includes(tipo)) throw new AppError(400, "Tipo deve ser 'in' ou 'out'.");
    add('m.tipo = ?', tipo);
  }
  for (const [nome, v, op] of [['de', de, '>='], ['ate', ate, '<=']]) {
    if (!v) continue;
    if (Number.isNaN(Date.parse(v))) throw new AppError(400, `Parâmetro '${nome}' deve ser uma data válida (ISO 8601).`);
    add(`m.criado_em ${op} ?`, new Date(v).toISOString());
  }
  const dir = String(ordem).toLowerCase() === 'asc' ? 'ASC' : 'DESC';
  let sql = `SELECT ${MOV_COLS} FROM movimentacoes m JOIN produtos p ON p.id = m.produto_id
    ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY m.criado_em ${dir}, m.id ${dir}`;
  const lim = Number(limit);
  if (Number.isInteger(lim) && lim > 0) { params.push(Math.min(lim, 1000)); sql += ` LIMIT $${params.length}`; }
  const { rows } = await query(sql, params);
  return rows;
}

/** Registra entrada/saída e atualiza o saldo na mesma transação (bloqueia saída maior que o saldo). */
async function registrar({ pid, tipo, qty, obs }) {
  const resultado = await withTransaction(async (client) => {
    const found = await client.query('SELECT id, nome, quantidade FROM produtos WHERE id = $1 FOR UPDATE', [pid]);
    const produto = found.rows[0];
    if (!produto) throw new AppError(404, 'Produto não encontrado.');
    if (tipo === 'out' && qty > produto.quantidade) {
      throw new AppError(400, `Saída maior que o estoque: só há ${produto.quantidade} un. de ${produto.nome}.`);
    }
    const novoSaldo = tipo === 'in' ? produto.quantidade + qty : produto.quantidade - qty;
    const atualizado = await client.query(`UPDATE produtos SET quantidade = $1 WHERE id = $2 RETURNING ${PROD_COLS}`, [novoSaldo, pid]);
    const mov = await client.query(
      `INSERT INTO movimentacoes (produto_id, tipo, quantidade, observacao) VALUES ($1,$2,$3,$4)
       RETURNING id, produto_id AS pid, tipo, quantidade AS qty, observacao AS obs, criado_em AS date`,
      [pid, tipo, qty, obs]
    );
    return { movimentacao: mov.rows[0], produto: atualizado.rows[0] };
  });
  await alertas.verificar(resultado.produto);
  return resultado;
}

module.exports = { listar, registrar };
