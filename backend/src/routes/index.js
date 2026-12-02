const { Router } = require('express');
const asyncHandler = require('../utils/asyncHandler');
const produtos = require('../controllers/produtos.controller');
const movs = require('../controllers/movimentacoes.controller');
const dash = require('../controllers/dashboard.controller');
const cfg = require('../controllers/config.controller');

const r = Router();
const h = asyncHandler;

r.get('/state', h(cfg.state));

r.get('/produtos', h(produtos.listar));
r.get('/produtos/:id', h(produtos.obter));
r.post('/produtos', h(produtos.criar));
r.put('/produtos/:id', h(produtos.atualizar));
r.delete('/produtos/:id', h(produtos.excluir));

r.get('/movimentacoes', h(movs.listar));
r.post('/movimentacoes', h(movs.registrar));

r.get('/dashboard', h(dash.resumo));

r.get('/config', h(cfg.obter));
r.put('/config', h(cfg.salvar));
r.post('/reset', h(cfg.reset));

r.get('/ia/contexto-estoque', h(cfg.contextoIA));

module.exports = r;
