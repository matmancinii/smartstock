/** Erro de negócio/validação com status HTTP. Tratado em middlewares/errorHandler.js */
class AppError extends Error {
  constructor(status, message, detalhes) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.detalhes = detalhes;
  }
}
module.exports = AppError;
