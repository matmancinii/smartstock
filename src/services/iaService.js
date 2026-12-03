const db = require('../config/db');
const { HttpError } = require('../config/erros');
const dashboard = require('./dashboardService');

const limpar = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const brl = v => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

// Usa o N8N quando N8N_WEBHOOK_URL está definido; senão responde com dados reais do banco.
exports.perguntar = async pergunta => {
  const q = String(pergunta || '').trim();
  if (!q) throw new HttpError(400, 'Envie uma pergunta');
  if (process.env.N8N_WEBHOOK_URL) {
    try {
      const r = await fetch(process.env.N8N_WEBHOOK_URL, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pergunta: q }) });
      const j = await r.json();
      return { origem: 'n8n', resposta: j.resposta || j.output || JSON.stringify(j) };
    } catch { /* se o N8N falhar, cai para o modo local */ }
  }
  const n = limpar(q);
  const d = await dashboard.indicadores();
  const produtos = (await db.query('SELECT * FROM produtos')).rows;
  const prod = produtos.find(p => limpar(p.nome).split(' ').some(w => w.length > 3 && n.includes(w)));
  let resposta;
  if (prod) resposta = `${prod.nome}: ${prod.quantidade} un. em estoque (mínimo ${prod.estoque_minimo}), ${brl(prod.preco)} cada.`;
  else if (/(baixo|minimo|repor|reposicao|acabando|alerta)/.test(n))
    resposta = d.produtos_estoque_baixo.length
      ? 'Precisam de reposição: ' + d.produtos_estoque_baixo.map(p => `${p.nome} (${p.quantidade}/${p.estoque_minimo})`).join('; ') + '.'
      : 'Nenhum produto está abaixo do estoque mínimo.';
  else if (/(valor|vale|patrimonio|custa)/.test(n)) resposta = `O estoque vale ${brl(d.valor_total)} no total.`;
  else if (/(movimenta|ultim|historico|recente)/.test(n))
    resposta = d.ultimas_movimentacoes.length
      ? 'Últimas movimentações: ' + d.ultimas_movimentacoes.map(m => `${m.tipo === 'ENTRADA' ? '+' : '-'}${m.quantidade} ${m.produto_nome}`).join('; ') + '.'
      : 'Ainda não há movimentações.';
  else if (/(quantos|total|resumo|geral|produtos)/.test(n))
    resposta = `São ${d.total_produtos} produtos e ${d.quantidade_total} unidades, com ${d.produtos_estoque_baixo.length} em alerta.`;
  else resposta = 'Não entendi. Tente: "quais produtos estão com estoque baixo?", "qual o valor do estoque?" ou o nome de um produto.';
  return { origem: 'local', resposta };
};
