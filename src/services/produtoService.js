const db = require('../config/db');
const { HttpError } = require('../config/erros');

function validar(b, parcial) {
  const erros = [];
  if ((!parcial || b.nome !== undefined) && !String(b.nome || '').trim()) erros.push('nome é obrigatório');
  for (const k of ['quantidade', 'estoque_minimo', 'preco'])
    if (b[k] !== undefined && b[k] !== '' && (isNaN(Number(b[k])) || Number(b[k]) < 0))
      erros.push(`${k} deve ser um número maior ou igual a 0`);
  if (erros.length) throw new HttpError(400, erros.join('; '));
}

exports.listar = async ({ q = '', categoria = '', baixo = '', page = 1, limit = 10 }) => {
  page = Math.max(1, parseInt(page) || 1);
  limit = Math.min(200, Math.max(1, parseInt(limit) || 10));
  const where = `($1 = '' OR nome ILIKE $2 OR categoria ILIKE $2) AND ($3 = '' OR categoria = $3) AND ($4 <> 'sim' OR quantidade <= estoque_minimo)`;
  const p = [q, `%${q}%`, categoria, baixo];
  const total = (await db.query(`SELECT COUNT(*)::int AS c FROM produtos WHERE ${where}`, p)).rows[0].c;
  const { rows } = await db.query(
    `SELECT * FROM produtos WHERE ${where} ORDER BY nome LIMIT $5 OFFSET $6`, [...p, limit, (page - 1) * limit]);
  return { data: rows, total, page, limit, pages: Math.max(1, Math.ceil(total / limit)) };
};
exports.categorias = async () =>
  (await db.query('SELECT DISTINCT categoria FROM produtos ORDER BY 1')).rows.map(r => r.categoria);
exports.obter = async id => {
  const r = await db.query('SELECT * FROM produtos WHERE id = $1', [id]);
  if (!r.rows[0]) throw new HttpError(404, 'Produto não encontrado');
  return r.rows[0];
};
exports.criar = async b => {
  validar(b, false);
  const qtd = parseInt(b.quantidade) || 0;
  const c = await db.connect();
  try {
    await c.query('BEGIN');
    const p = (await c.query(
      `INSERT INTO produtos (nome,categoria,descricao,quantidade,estoque_minimo,preco) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [b.nome.trim(), b.categoria?.trim() || 'Geral', b.descricao || null, qtd, parseInt(b.estoque_minimo) || 0, Number(b.preco) || 0])).rows[0];
    if (qtd > 0) await c.query(
      `INSERT INTO movimentacoes (produto_id,tipo,quantidade,observacao) VALUES ($1,'ENTRADA',$2,'Estoque inicial')`, [p.id, qtd]);
    await c.query('COMMIT');
    return p;
  } catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); }
};
// A quantidade só muda por movimentação; aqui se edita apenas o cadastro.
exports.atualizar = async (id, b) => {
  validar(b, true);
  const r = await db.query(
    `UPDATE produtos SET nome=COALESCE($2,nome), categoria=COALESCE($3,categoria), descricao=COALESCE($4,descricao),
     estoque_minimo=COALESCE($5,estoque_minimo), preco=COALESCE($6,preco) WHERE id=$1 RETURNING *`,
    [id, b.nome?.trim() || null, b.categoria || null, b.descricao ?? null,
      b.estoque_minimo === undefined || b.estoque_minimo === '' ? null : parseInt(b.estoque_minimo),
      b.preco === undefined || b.preco === '' ? null : Number(b.preco)]);
  if (!r.rows[0]) throw new HttpError(404, 'Produto não encontrado');
  return r.rows[0];
};
exports.excluir = async id => {
  const r = await db.query('DELETE FROM produtos WHERE id = $1', [id]);
  if (!r.rowCount) throw new HttpError(404, 'Produto não encontrado');
};
