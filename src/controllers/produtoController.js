const s = require('../services/produtoService');
exports.listar = async (req, res) => res.json(await s.listar(req.query));
exports.categorias = async (req, res) => res.json(await s.categorias());
exports.obter = async (req, res) => res.json(await s.obter(req.params.id));
exports.criar = async (req, res) => res.status(201).json(await s.criar(req.body));
exports.atualizar = async (req, res) => res.json(await s.atualizar(req.params.id, req.body));
exports.excluir = async (req, res) => { await s.excluir(req.params.id); res.status(204).end(); };
