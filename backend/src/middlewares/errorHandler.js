const AppError = require('../utils/AppError');

function notFound(req, res, next) {
  next(new AppError(404, `Rota não encontrada: ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.status).json({ erro: err.message, ...(err.detalhes ? { detalhes: err.detalhes } : {}) });
  }
  if (err.type === 'entity.parse.failed') return res.status(400).json({ erro: 'JSON inválido no corpo da requisição.' });
  if (err.code === '23503') return res.status(409).json({ erro: 'Operação viola um relacionamento entre registros.' });
  if (err.code === '23514' || err.code === '22003') return res.status(400).json({ erro: 'Valor fora do permitido.' });
  console.error('[erro]', err);
  res.status(500).json({ erro: 'Erro interno do servidor.' });
}

module.exports = { notFound, errorHandler };
