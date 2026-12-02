const test = require('node:test');
const assert = require('node:assert/strict');
const { validarProduto, validarMovimentacao, validarConfig, validarId } = require('../src/middlewares/validators');

test('produto válido (chaves do front) é normalizado', () => {
  const p = validarProduto({ nome: ' Mouse ', cat: 'Periféricos', qty: '10', min: 3, price: '89.905' });
  assert.deepEqual(p, { nome: 'Mouse', cat: 'Periféricos', descricao: '', qty: 10, min: 3, price: 89.91 });
});

test('produto aceita nomes de colunas em português e min padrão = 5', () => {
  const p = validarProduto({ nome: 'Teclado', categoria: 'Periféricos', descricao: 'ABNT2', quantidade: 0, preco: 10 });
  assert.equal(p.min, 5);
  assert.equal(p.descricao, 'ABNT2');
});

test('produto inválido lança 400 com detalhes', () => {
  assert.throws(() => validarProduto({ nome: '', cat: '', qty: -1, price: 'abc' }), (e) => e.status === 400 && e.detalhes.length >= 4);
});

test('movimentação: tipo em português, pid como string e observação opcional', () => {
  assert.deepEqual(validarMovimentacao({ pid: '3', tipo: 'Saída', qty: 2 }), { pid: 3, tipo: 'out', qty: 2, obs: null });
  assert.equal(validarMovimentacao({ pid: 1, tipo: 'in', qty: 1, obs: ' compra ' }).obs, 'compra');
});

test('movimentação rejeita quantidade 0, tipo inválido e produto ausente', () => {
  assert.throws(() => validarMovimentacao({ pid: 1, tipo: 'in', qty: 0 }), (e) => e.status === 400);
  assert.throws(() => validarMovimentacao({ pid: 1, tipo: 'x', qty: 1 }), (e) => e.status === 400);
  assert.throws(() => validarMovimentacao({ tipo: 'in', qty: 1 }), (e) => e.status === 400);
});

test('config valida e-mail e converte alerts', () => {
  assert.deepEqual(validarConfig({ company: 'ACME', email: 'a@b.com', defMin: 2, alerts: false }), { company: 'ACME', cnpj: '', email: 'a@b.com', defMin: 2, alerts: false });
  assert.throws(() => validarConfig({ company: 'ACME', email: 'ruim' }), (e) => e.status === 400);
});

test('validarId', () => {
  assert.equal(validarId('7'), 7);
  assert.throws(() => validarId('abc'), (e) => e.status === 400);
  assert.throws(() => validarId('0'), (e) => e.status === 400);
});
