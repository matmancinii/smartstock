const service = require('../services/movimentacoes.service');
const { validarMovimentacao } = require('../middlewares/validators');

exports.listar = async (req, res) => res.json(await service.listar(req.query));
exports.registrar = async (req, res) => res.status(201).json(await service.registrar(validarMovimentacao(req.body)));
