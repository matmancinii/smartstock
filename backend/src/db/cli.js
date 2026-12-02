require('dotenv').config();
const { ensureSchema, resetDatabase } = require('./init');
const { closePool } = require('../config/db');

(async () => {
  const cmd = process.argv[2];
  try {
    if (cmd === 'reset') { await resetDatabase(); console.log('Banco recriado com os dados demonstrativos.'); }
    else { await ensureSchema(); console.log('Banco pronto (tabelas criadas / dados iniciais carregados se estava vazio).'); }
  } catch (err) {
    console.error('Falha:', err.message);
    process.exitCode = 1;
  } finally {
    await closePool();
  }
})();
