const { query } = require('../config/db');
const AppError = require('../utils/AppError');
const alertas = require('./alertas.service');

// Colunas do banco -> formato JSON da API (compatível com o front-end).
const COLS = `id, nome, categoria AS cat, descricao, quantidade AS qty,
  estoque_minimo AS min, preco::float8 AS price, criado_em AS date`;

const ORDENAR = { id: 'id', nome: 'nome', categoria: 'categoria', quantidade: 'quantidade', preco: 'preco', data: 'criado_em' };
const STATUS = {
  normal: 'quantidade > estoque_minimo',
  baixo: 'quantidade > 0 AND quantidade <= estoque_minimo',
  zerado: 'quantidade <= 0',
};

/** Lista produtos com busca (nome/descrição/categoria), filtros e ordenação. */
async function listar({ busca, categoria, status, ordenar, ordem } = {}) {
  const where = [];
  const params = [];
  if (busca && String(busca).trim()) {
    params.push(`%${String(busca).trim().replace(/[\\%_]/g, '\\$&')}%`);
    const p = `$${params.length}`;
    where.push(`(nome ILIKE ${p} OR descricao ILIKE ${p} OR categoria ILIKE ${p})`);
  }
  if (categoria) {
    params.push(String(categoria));
    where.push(`categoria = $${params.length}`);
  }
  if (status) {
    if (!STATUS[status]) throw new AppError(400, "Status deve ser 'normal', 'baixo' ou 'zerado'.");
    where.push(STATUS[status]);
  }
  const col = ORDENAR[ordenar] || 'id';
  const dir = String(ordem).toLowerCase() === 'desc' ? 'DESC' : 'ASC';
  const sql = `SELECT ${COLS} FROM produtos ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY ${col} ${dir}, id ASC`;
  const { rows } = await query(sql, params);
  return rows;
}

async function obter(id) {
  const { rows } = await query(`SELECT ${COLS} FROM produtos WHERE id = $1`, [id]);
  if (!rows[0]) throw new AppError(404, 'Produto não encontrado.');
  return rows[0];
}

async function criar(d) {
  const { rows } = await query(
    `INSERT INTO produtos (nome, categoria, descricao, quantidade, estoque_minimo, preco)
     VALUES ($1,$2,$3,$4,$5,$6) RETURNING ${COLS}`,
    [d.nome, d.cat, d.descricao, d.qty, d.min, d.price]
  );
  await alertas.verificar(rows[0]);
  return rows[0];
}

async function atualizar(id, d) {
  const { rows } = await query(
    `UPDATE produtos SET nome=$1, categoria=$2, descricao=$3, quantidade=$4, estoque_minimo=$5, preco=$6
     WHERE id=$7 RETURNING ${COLS}`,
    [d.nome, d.cat, d.descricao, d.qty, d.min, d.price, id]
  );
  if (!rows[0]) throw new AppError(404, 'Produto não encontrado.');
  await alertas.verificar(rows[0]);
  return rows[0];
}

async function excluir(id) {
  const { rowCount } = await query('DELETE FROM produtos WHERE id = $1', [id]);
  if (!rowCount) throw new AppError(404, 'Produto não encontrado.');
}

module.exports = { listar, obter, criar, atualizar, excluir, COLS };
