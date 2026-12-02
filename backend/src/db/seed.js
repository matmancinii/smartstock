/** Dados demonstrativos (mesmo conjunto do protótipo). Executar dentro de uma transação. */
const PRODUTOS = [
  ['Notebook Pro 14', 'Informática', 'Notebook 14" 16GB RAM, SSD 512GB', 12, 5, 5890],
  ['Mouse sem fio', 'Periféricos', 'Mouse óptico 2.4GHz', 48, 15, 89.9],
  ['Teclado mecânico', 'Periféricos', 'Switch azul, ABNT2', 7, 10, 349],
  ['Monitor 27” 4K', 'Informática', 'Painel IPS 4K, HDMI/DP', 4, 4, 2199],
  ['Webcam Full HD', 'Periféricos', 'Webcam 1080p com microfone', 0, 8, 259],
  ['Cadeira ergonômica', 'Mobiliário', 'Apoio lombar e braços 3D', 9, 3, 1290],
  ['Mesa regulável', 'Mobiliário', 'Mesa elétrica 120x60cm', 2, 3, 1850],
  ['Headset USB', 'Periféricos', 'Headset com cancelamento de ruído', 31, 10, 199.9],
  ['Cabo HDMI 2m', 'Acessórios', 'Cabo HDMI 2.0 4K', 120, 40, 29.9],
  ['Hub USB-C', 'Acessórios', 'Hub 7 em 1 com HDMI e leitor SD', 0, 12, 159],
  ['Pen drive 64GB', 'Acessórios', 'USB 3.0', 65, 20, 42],
  ['Roteador Wi‑Fi 6', 'Redes', 'Roteador AX1800 dual band', 14, 6, 449],
];

async function seed(client) {
  await client.query('TRUNCATE movimentacoes, produtos RESTART IDENTITY CASCADE');
  await client.query(
    `INSERT INTO config (id, company, cnpj, email, def_min, alerts)
     VALUES (1, 'Nova Aurora Distribuidora', '', 'contato@novaaurora.com', 5, TRUE)
     ON CONFLICT (id) DO UPDATE SET company = EXCLUDED.company, cnpj = EXCLUDED.cnpj,
       email = EXCLUDED.email, def_min = EXCLUDED.def_min, alerts = EXCLUDED.alerts`
  );

  const now = Date.now();
  const DIA = 864e5;
  for (let i = 0; i < PRODUTOS.length; i++) {
    const [nome, cat, desc, qty, min, preco] = PRODUTOS[i];
    await client.query(
      `INSERT INTO produtos (nome, categoria, descricao, quantidade, estoque_minimo, preco, criado_em)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [nome, cat, desc, qty, min, preco, new Date(now - (40 - i) * DIA).toISOString()]
    );
  }

  // Histórico fictício determinístico (não altera os saldos acima).
  let r = 7;
  const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 34; i++) {
    const pid = 1 + Math.floor(rnd() * PRODUTOS.length);
    const tipo = rnd() > 0.45 ? 'in' : 'out';
    const qty = 1 + Math.floor(rnd() * 14);
    const date = new Date(now - (13 - (i * 13) / 34) * DIA + i * 36e5).toISOString();
    await client.query(
      `INSERT INTO movimentacoes (produto_id, tipo, quantidade, observacao, criado_em) VALUES ($1,$2,$3,$4,$5)`,
      [pid, tipo, qty, tipo === 'in' ? 'Reposição de fornecedor' : 'Venda', date]
    );
  }
}

module.exports = { seed };
