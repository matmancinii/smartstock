const service = require('../services/produtos.service');
const { validarProduto, validarId } = require('../middlewares/validators');

exports.listar = async (req, res) => res.json(await service.listar(req.query));
exports.obter = async (req, res) => res.json(await service.obter(validarId(req.params.id)));
exports.criar = async (req, res) => res.status(201).json(await service.criar(validarProduto(req.body)));
exports.atualizar = async (req, res) => {
  const id = validarId(req.params.id);
  res.json({ atualizado: true, produto: await service.atualizar(id, validarProduto(req.body)) });
};
exports.excluir = async (req, res) => {
  await service.excluir(validarId(req.params.id));
  res.json({ excluido: true });
};
