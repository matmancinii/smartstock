const AppError = require('../utils/AppError');

const isBlank = (v) => v === undefined || v === null || v === '';
const toInt = (v) => (typeof v === 'number' || (typeof v === 'string' && v.trim() !== '') ? Number(v) : NaN);

function fail(erros) {
  throw new AppError(400, 'Dados inválidos: ' + erros.join(' '), erros);
}

function texto(body, chaves, { campo, min = 0, max, obrigatorio = false, padrao = '' }, erros) {
  const chave = chaves.find((k) => !isBlank(body[k]));
  if (chave === undefined) {
    if (obrigatorio) erros.push(`${campo} é obrigatório.`);
    return padrao;
  }
  const v = String(body[chave]).trim();
  if (v.length < min) erros.push(`${campo} deve ter ao menos ${min} caractere(s).`);
  if (v.length > max) erros.push(`${campo} deve ter no máximo ${max} caracteres.`);
  return v;
}

function inteiro(body, chaves, { campo, min = 0, obrigatorio = true, padrao }, erros) {
  const chave = chaves.find((k) => !isBlank(body[k]));
  if (chave === undefined) {
    if (obrigatorio) erros.push(`${campo} é obrigatório.`);
    return padrao;
  }
  const n = toInt(body[chave]);
  if (!Number.isInteger(n) || n < min) { erros.push(`${campo} deve ser um número inteiro ≥ ${min}.`); return padrao; }
  return n;
}

function validarProduto(body = {}) {
  const erros = [];
  const out = {
    nome: texto(body, ['nome'], { campo: 'Nome', min: 2, max: 120, obrigatorio: true }, erros),
    cat: texto(body, ['cat', 'categoria'], { campo: 'Categoria', min: 1, max: 60, obrigatorio: true }, erros),
    descricao: texto(body, ['descricao'], { campo: 'Descrição', max: 500 }, erros),
    qty: inteiro(body, ['qty', 'quantidade'], { campo: 'Quantidade', min: 0 }, erros),
    min: inteiro(body, ['min', 'estoque_minimo'], { campo: 'Estoque mínimo', min: 0, obrigatorio: false, padrao: 5 }, erros),
  };
  const rawPreco = [body.price, body.preco].find((v) => !isBlank(v));
  const preco = typeof rawPreco === 'number' || (typeof rawPreco === 'string' && rawPreco.trim() !== '') ? Number(rawPreco) : NaN;
  if (!Number.isFinite(preco) || preco < 0) erros.push('Preço deve ser um número ≥ 0.');
  out.price = Math.round(preco * 100) / 100;
  if (erros.length) fail(erros);
  return out;
}

function validarMovimentacao(body = {}) {
  const erros = [];
  const pid = inteiro(body, ['pid', 'produto_id'], { campo: 'Produto', min: 1 }, erros);
  const bruto = String(body.tipo ?? '').toLowerCase();
  const tipo = { in: 'in', entrada: 'in', out: 'out', saida: 'out', 'saída': 'out' }[bruto];
  if (!tipo) erros.push("Tipo deve ser 'in' (entrada) ou 'out' (saída).");
  const qty = inteiro(body, ['qty', 'quantidade'], { campo: 'Quantidade', min: 1 }, erros);
  const obs = texto(body, ['obs', 'observacao'], { campo: 'Observação', max: 255 }, erros);
  if (erros.length) fail(erros);
  return { pid, tipo, qty, obs: obs || null };
}

function validarConfig(body = {}) {
  const erros = [];
  const company = texto(body, ['company', 'empresa'], { campo: 'Empresa', min: 2, max: 120, obrigatorio: true }, erros);
  const cnpj = texto(body, ['cnpj'], { campo: 'CNPJ', max: 30 }, erros);
  const email = texto(body, ['email'], { campo: 'E-mail', max: 254, obrigatorio: true }, erros);
  if (email && !/^\S+@\S+\.\S+$/.test(email)) erros.push('E-mail inválido.');
  const defMin = inteiro(body, ['defMin'], { campo: 'Estoque mínimo padrão', min: 0, obrigatorio: false, padrao: 5 }, erros);
  const alerts = body.alerts === undefined ? true : Boolean(body.alerts);
  if (erros.length) fail(erros);
  return { company, cnpj, email, defMin, alerts };
}

function validarId(valor, nome = 'id') {
  const n = toInt(valor);
  if (!Number.isInteger(n) || n < 1) throw new AppError(400, `Parâmetro ${nome} inválido.`);
  return n;
}

module.exports = { validarProduto, validarMovimentacao, validarConfig, validarId };
