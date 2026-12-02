require('dotenv').config();
const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const spec = require('./config/swagger');
const { ensureSchema } = require('./db/init');
const { query } = require('./config/db');
const asyncHandler = require('./utils/asyncHandler');
const { notFound, errorHandler } = require('./middlewares/errorHandler');

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',').map((s) => s.trim()) : true }));
app.use(express.json({ limit: '1mb' }));

// Documentação Swagger (Swagger UI carregado via CDN: funciona igual local e no Vercel)
const SWAGGER_UI = 'https://unpkg.com/swagger-ui-dist@5.17.14';
app.get('/api/docs.json', (req, res) => res.json(spec));
app.get(['/api/docs', '/api/docs/'], (req, res) => {
  res.type('html').send(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>SmartStock API – Swagger</title><link rel="stylesheet" href="${SWAGGER_UI}/swagger-ui.css"></head>
<body><div id="swagger-ui"></div><script src="${SWAGGER_UI}/swagger-ui-bundle.js"></script>
<script>window.ui=SwaggerUIBundle({url:'/api/docs.json',dom_id:'#swagger-ui',deepLinking:true,tryItOutEnabled:true});</script></body></html>`);
});
app.get('/', (req, res) => res.redirect('/api/docs'));

app.get('/api/health', asyncHandler(async (req, res) => {
  await ensureSchema();
  await query('SELECT 1');
  res.json({ status: 'ok', banco: 'postgresql', timestamp: new Date().toISOString() });
}));

// Garante tabelas/dados iniciais antes de qualquer rota de dados
app.use('/api', asyncHandler(async (req, res, next) => { await ensureSchema(); next(); }), routes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
