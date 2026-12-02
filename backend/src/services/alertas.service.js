const { query } = require('../config/db');

const WEBHOOK = () => process.env.N8N_WEBHOOK_ALERTA || 'http://localhost:5678/webhook/alerta-estoque';

/** Dispara o webhook do n8n quando o estoque está crítico (qty <= min) e os alertas estão ativos. Nunca lança erro. */
async function verificar(produto) {
  try {
    if (produto.qty > produto.min) return;
    const { rows } = await query('SELECT alerts FROM config WHERE id = 1');
    if (rows[0] && rows[0].alerts === false) return;
    console.log(`[ALERTA] Estoque crítico: ${produto.nome} (atual ${produto.qty} | mín ${produto.min})`);
    await fetch(WEBHOOK(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        evento: 'ESTOQUE_CRITICO',
        produto_id: produto.id,
        nome: produto.nome,
        categoria: produto.cat,
        quantidade_atual: produto.qty,
        estoque_minimo: produto.min,
        sugestao_compra: Math.max(1, produto.min * 2 - produto.qty),
      }),
      signal: AbortSignal.timeout(2000),
    });
  } catch {
    /* n8n offline: ignorado de propósito */
  }
}

module.exports = { verificar };
