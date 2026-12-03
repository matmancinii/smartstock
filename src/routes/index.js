const r = require('express').Router();
const { assincrono: a } = require('../config/erros');
const p = require('../controllers/produtoController');
const m = require('../controllers/movimentacaoController');
const d = require('../controllers/dashboardController');

r.post('/auth/login', (req, res) => {
  const { email, senha } = req.body || {};
  if (email === 'admin@smartstock.com' && senha === '123456') return res.json({ nome: 'Administrador', email });
  res.status(401).json({ erro: 'E-mail ou senha incorretos' });
});
r.get('/produtos', a(p.listar));
r.get('/produtos/categorias', a(p.categorias));
r.get('/produtos/:id', a(p.obter));
r.post('/produtos', a(p.criar));
r.put('/produtos/:id', a(p.atualizar));
r.delete('/produtos/:id', a(p.excluir));
r.get('/movimentacoes', a(m.listar));
r.post('/movimentacoes', a(m.registrar));
r.get('/dashboard', a(d.indicadores));
r.get('/relatorios/resumo', a(d.relatorio));
r.post('/ia/perguntar', a(d.perguntarIA));
module.exports = r;
