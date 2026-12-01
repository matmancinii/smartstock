// Teste de fumaça: carrega js/app.js em um DOM simulado (sem dependências) e valida regras principais.
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const js = fs.readFileSync(path.join(__dirname, "..", "js", "app.js"), "utf8");
const els = {};
const mk = () => ({ innerHTML: "", hidden: false, value: "", dataset: {}, classList: { add() {}, remove() {} }, append() {}, remove() {}, focus() {}, click() {}, closest() { return null; } });
const doc = { querySelector: s => els[s] || (els[s] = mk()), querySelectorAll: () => [], addEventListener() {}, activeElement: null, createElement: mk, body: mk() };
const ctx = { document: doc, innerWidth: 1200, localStorage: { getItem: () => null, setItem() {} }, location: { hash: "" }, addEventListener() {}, scrollTo() {}, setTimeout: f => f(), navigator: {}, URL: {}, Blob: function () {}, fetch: () => Promise.reject() };
vm.createContext(ctx); vm.runInContext(js, ctx);
const R = c => vm.runInContext(c, ctx);
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log("ok -", m); };

R("auth=true");
for (const r of ["dashboard", "produtos", "movimentacao", "relatorios", "assistente", "config"]) {
  R(`route="${r}";render()`); ok(els["#main"].innerHTML.length > 500, `tela ${r} renderiza`);
}
ok(R("S.products.length") === 12 && R("S.moves.length") === 34, "dados demonstrativos carregados");
ok(R("S.products.some(p=>st(p)=='out')&&S.products.some(p=>st(p)=='low')&&S.products.some(p=>st(p)=='ok')"), "há produtos normal, baixo e sem estoque");

Object.assign(els, { "#mp2": { value: "P-005" }, "#mt2": { value: "out" }, "#mq": { value: "1" }, "#fe": { textContent: "" } });
R("msave()"); ok(/Saída maior/.test(els["#fe"].textContent), "bloqueia saída acima do estoque");
Object.assign(els, { "#mt2": { value: "in" }, "#mq": { value: "10" }, "#fe": { textContent: "" } });
R("msave()"); ok(R("prod('P-005').qty") === 10 && R("S.moves.length") === 35, "entrada atualiza estoque e histórico");

Object.assign(els, { "#fn": { value: "Produto Teste" }, "#fc": { value: "Testes" }, "#fq": { value: "-1" }, "#fm": { value: "2" }, "#fp": { value: "10" }, "#fe": { textContent: "" } });
R('psave("")'); ok(/igual ou maior que 0/.test(els["#fe"].textContent), "rejeita quantidade negativa");
els["#fq"].value = "1"; els["#fe"].textContent = ""; R('psave("")');
ok(R("S.products.length") === 13, "cadastra produto");
R('F.q="teste"'); ok(R("plist().length") === 1, "busca por nome");
R('F.q="";F.rt="mov"'); ok(R("csv().split('\n').length") === R("report().R.length") + 1, "CSV tem cabeçalho + linhas do relatório");
R('S.products=S.products.filter(p=>p.id!="P-013")'); ok(R("S.products.length") === 12, "exclui produto");
ok(/Resumo/.test(R('ask("resumo do estoque")')), "assistente local responde");
console.log(`
${n} verificações passaram.`);
