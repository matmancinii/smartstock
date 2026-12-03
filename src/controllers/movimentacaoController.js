const s = require('../services/movimentacaoService');
exports.listar = async (req, res) => res.json(await s.listar(req.query));
exports.registrar = async (req, res) => res.status(201).json(await s.registrar(req.body));
