const { Pool } = require('pg');
const AppError = require('../utils/AppError');

let pool;

function buildConfig() {
  let url = process.env.DATABASE_URL;
  if (!url) {
    throw new AppError(
      500,
      'DATABASE_URL não configurada. Defina a string de conexão do PostgreSQL (veja backend/.env.example).'
    );
  }
  // Removemos sslmode da URL e controlamos o SSL explicitamente (Supabase/Neon exigem SSL).
  url = url.replace(/([?&])sslmode=[^&]*&?/i, '$1').replace(/[?&]$/, '');
  const local = /@(localhost|127\.0\.0\.1|\[::1\])(:|\/|$)/.test(url);
  const ssl = process.env.PGSSL === 'disable' || local ? false : { rejectUnauthorized: false };
  return { connectionString: url, ssl, max: process.env.VERCEL ? 3 : 10, idleTimeoutMillis: 10000 };
}

function getPool() {
  if (!pool) {
    pool = new Pool(buildConfig());
    pool.on('error', (err) => console.error('[pg] erro em conexão ociosa:', err.message));
  }
  return pool;
}

const query = (text, params) => getPool().query(text, params);

/** Executa fn(client) dentro de uma transação (BEGIN/COMMIT, ROLLBACK em erro). */
async function withTransaction(fn) {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    try { await client.query('ROLLBACK'); } catch { /* ignora */ }
    throw err;
  } finally {
    client.release();
  }
}

async function closePool() {
  if (pool) { await pool.end(); pool = undefined; }
}

module.exports = { query, withTransaction, getPool, closePool };
