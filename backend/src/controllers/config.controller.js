const service = require('../services/config.service');
const produtos = require('../services/produtos.service');
const movimentacoes = require('../services/movimentacoes.service');
const { validarConfig } = require('../middlewares/validators');
const { resetDatabase } = require('../db/init');

exports.obter = async (req, res) => res.json(await service.obter());
exports.salvar = async (req, res) => {
  await service.salvar(validarConfig(req.body));
  res.json({ salvo: true });
};
exports.reset = async (req, res) => {
  await resetDatabase();
  res.json({ resetado: true });
};
/** Estado completo consumido pelo front-end: { products, moves, cfg } */
exports.state = async (req, res) => {
  const [products, moves, cfg] = await Promise.all([
    produtos.listar(),
    movimentacoes.listar({ ordem: 'asc' }),
    service.obter(),
  ]);
  res.json({ products, moves, cfg });
};
/** Contexto para agente de IA / n8n */
exports.contextoIA = async (req, res) => {
  const lista = await produtos.listar();
  res.json({ timestamp: new Date().toISOString(), produtos: lista, criticos: lista.filter((p) => p.qty <= p.min) });
};
