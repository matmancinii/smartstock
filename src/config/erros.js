class HttpError extends Error {
  constructor(status, mensagem) { super(mensagem); this.status = status; }
}
const erro404 = (req, res) => res.status(404).json({ erro: 'Rota não encontrada' });
const tratarErros = (err, req, res, next) => {
  if (err.status) return res.status(err.status).json({ erro: err.message });
  if (err.code === '22P02') return res.status(400).json({ erro: 'Parâmetro inválido' });
  console.error(err);
  res.status(500).json({ erro: 'Erro interno do servidor' });
};
const assincrono = fn => (req, res, next) => fn(req, res).catch(next);
module.exports = { HttpError, erro404, tratarErros, assincrono };
