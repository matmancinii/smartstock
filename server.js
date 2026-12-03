require('dotenv').config();
const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const cors = require('cors');
const db = require('./src/config/db');
const swaggerUi = require('swagger-ui-express');
const swaggerDoc = require('./src/config/swagger');
const routes = require('./src/routes');
const { erro404, tratarErros } = require('./src/config/erros');

const app = express();
app.use(cors(), express.json());
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc));
app.use('/api', routes, erro404);
app.use(express.static('public'));
app.use(tratarErros);

const porta = process.env.PORT || 3000;

async function iniciar() {
  // O schema é idempotente e prepara também os dados demonstrativos em um banco vazio.
  await db.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));
  app.listen(porta, '0.0.0.0', () => console.log(`SmartStock em http://localhost:${porta} | Swagger em /api-docs`));
}

iniciar().catch((erro) => {
  console.error('Não foi possível inicializar o PostgreSQL:', erro.message);
  process.exit(1);
});
