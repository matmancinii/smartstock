// Testa o que não depende de um PostgreSQL real: documentação, 404, JSON inválido e erro de configuração.
const test = require('node:test');
const assert = require('node:assert/strict');
const Module = require('node:module');

// Precisa das dependências instaladas (npm install). Sem elas, o arquivo é ignorado.
try { require.resolve('express'); } catch { console.log('express não instalado: testes de app ignorados'); process.exit(0); }

// Se o pacote `pg` não estiver instalado (ambiente sem npm install), usa um stub só para carregar o app.
try { require.resolve('pg'); } catch {
  const orig = Module._load;
  Module._load = function (req, ...rest) { return req === 'pg' ? { Pool: class { on() {} } } : orig.call(this, req, ...rest); };
}
delete process.env.DATABASE_URL;
const app = require('../src/app');

let server, base;
test.before(async () => { server = app.listen(0); base = `http://127.0.0.1:${server.address().port}`; });
test.after(() => server.close());

test('GET /api/docs.json documenta todas as rotas da API', async () => {
  const spec = await (await fetch(`${base}/api/docs.json`)).json();
  const esperadas = ['/api/produtos', '/api/produtos/{id}', '/api/movimentacoes', '/api/dashboard', '/api/config', '/api/state', '/api/reset', '/api/ia/contexto-estoque', '/api/health'];
  for (const p of esperadas) assert.ok(spec.paths[p], `falta ${p} no Swagger`);
  assert.ok(spec.paths['/api/produtos'].get && spec.paths['/api/produtos'].post);
  assert.ok(spec.paths['/api/produtos/{id}'].put && spec.paths['/api/produtos/{id}'].delete);
});

test('GET /api/docs devolve a página do Swagger UI', async () => {
  const r = await fetch(`${base}/api/docs`);
  assert.equal(r.status, 200);
  assert.match(await r.text(), /SwaggerUIBundle/);
});

test('sem DATABASE_URL a API responde 500 com mensagem clara (JSON)', async () => {
  const r = await fetch(`${base}/api/produtos`);
  assert.equal(r.status, 500);
  assert.match((await r.json()).erro, /DATABASE_URL/);
});

test('JSON inválido → 400', async () => {
  const r = await fetch(`${base}/api/produtos`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{oops' });
  assert.equal(r.status, 400);
});

test('rota inexistente → 404', async () => {
  // /api/* passa antes pelo ensureSchema; fora do /api cai direto no 404
  const r = await fetch(`${base}/nada`);
  assert.equal(r.status, 404);
  assert.ok((await r.json()).erro);
});
