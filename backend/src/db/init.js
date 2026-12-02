const { withTransaction } = require('../config/db');
const schema = require('./schema');
const { seed } = require('./seed');

let ready;

/** Cria as tabelas (se não existirem) e popula dados demonstrativos quando o banco está vazio. */
function ensureSchema() {
  if (!ready) {
    ready = withTransaction(async (client) => {
      await client.query('SELECT pg_advisory_xact_lock(748201)'); // evita corrida entre instâncias
      await client.query(schema);
      const { rows } = await client.query('SELECT COUNT(*)::int AS total FROM produtos');
      const cfg = await client.query('SELECT 1 FROM config WHERE id = 1');
      if (rows[0].total === 0 && cfg.rowCount === 0) await seed(client);
    }).catch((err) => { ready = undefined; throw err; });
  }
  return ready;
}

/** Apaga tudo e recarrega os dados demonstrativos (usado por POST /api/reset). */
async function resetDatabase() {
  await ensureSchema();
  await withTransaction(async (client) => {
    await client.query('SELECT pg_advisory_xact_lock(748201)');
    await seed(client);
  });
}

module.exports = { ensureSchema, resetDatabase };
