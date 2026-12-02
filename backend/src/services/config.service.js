const { query } = require('../config/db');

const COLS = 'company, cnpj, email, def_min AS "defMin", alerts';

async function obter() {
  const { rows } = await query(`SELECT ${COLS} FROM config WHERE id = 1`);
  return rows[0] || { company: 'SmartStock', cnpj: '', email: '', defMin: 5, alerts: true };
}

async function salvar(c) {
  const { rows } = await query(
    `INSERT INTO config (id, company, cnpj, email, def_min, alerts) VALUES (1,$1,$2,$3,$4,$5)
     ON CONFLICT (id) DO UPDATE SET company=$1, cnpj=$2, email=$3, def_min=$4, alerts=$5
     RETURNING ${COLS}`,
    [c.company, c.cnpj, c.email, c.defMin, c.alerts]
  );
  return rows[0];
}

module.exports = { obter, salvar };
