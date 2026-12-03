require('dotenv').config();
const { Pool } = require('pg');

// A senha vem do arquivo .env (que não vai para o GitHub).
module.exports = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'smartstock'
});
