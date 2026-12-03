const db = require('../config/db');
const { HttpError } = require('../config/erros');

exports.registrar = async ({ produto_id, tipo, quantidade, observacao }) => {
  tipo = String(tipo || '').toUpperCase();
  quantidade = parseInt(quantidade, 10);
  if (!['ENTRADA', 'SAIDA'].includes(tipo)) throw new HttpError(400, 'tipo deve ser ENTRADA ou SAIDA');
  if (!quantidade || quantidade <= 0) throw new HttpError(400, 'quantidade deve ser maior que 0');
  const c = await db.connect();
  try {
    await c.query('BEGIN');
    const p = (await c.query('SELECT * FROM produtos WHERE id = $1 FOR UPDATE', [produto_id])).rows[0];
    if (!p) throw new HttpError(404, 'Produto não encontrado');
    const saldo = p.quantidade + (tipo === 'ENTRADA' ? quantidade : -quantidade);
    if (saldo < 0) throw new HttpError(409, `Saldo insuficiente: há ${p.quantidade} un. em estoque`);
    await c.query('UPDATE produtos SET quantidade = $2 WHERE id = $1', [produto_id, saldo]);
    const m = (await c.query(
      'INSERT INTO movimentacoes (produto_id,tipo,quantidade,observacao) VALUES ($1,$2,$3,$4) RETURNING *',
      [produto_id, tipo, quantidade, observacao || null])).rows[0];
    await c.query('COMMIT');
    return { ...m, saldo_atual: saldo };
  } catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); }
};

exports.listar = async ({ tipo = '', produto_id = '', limit = 100 }) =>
  (await db.query(
    `SELECT m.*, p.nome AS produto_nome FROM movimentacoes m JOIN produtos p ON p.id = m.produto_id
     WHERE ($1 = '' OR m.tipo = $1) AND ($2 = '' OR m.produto_id = NULLIF($2,'')::int)
     ORDER BY m.data DESC, m.id DESC LIMIT $3`,
    [String(tipo).toUpperCase(), String(produto_id), Math.min(500, parseInt(limit) || 100)])).rows;
