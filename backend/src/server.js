const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');
const db = require('./database');

const app = express();
app.use(cors());
app.use(express.json());

// Serve o Front-end original diretamente em http://localhost:3000
app.use(express.static(path.join(__dirname, '../../frontend')));

const N8N_WEBHOOK_ALERTA = process.env.N8N_WEBHOOK_ALERTA || 'http://localhost:5678/webhook/alerta-estoque';

async function verificarEDispararAlerta(produto) {
  if (produto.qty <= produto.min) {
    console.log(`[ALERTA n8n] Estoque critico: ${produto.nome} (Atual: ${produto.qty} | Min: ${produto.min})`);
    try {
      await axios.post(N8N_WEBHOOK_ALERTA, {
        evento: 'ESTOQUE_CRITICO',
        produto_id: produto.id,
        nome: produto.nome,
        categoria: produto.cat,
        quantidade_atual: produto.qty,
        estoque_minimo: produto.min,
        sugestao_compra: Math.max(1, produto.min * 2 - produto.qty)
      });
    } catch (err) {
      // Silencioso se o n8n ainda nao estiver rodando
    }
  }
}

// Carrega todo o estado inicial para o Front-end
app.get('/api/state', (req, res) => {
  db.all('SELECT * FROM produtos', [], (err, products) => {
    if (err) return res.status(500).json({ erro: err.message });
    db.all('SELECT * FROM movimentacoes', [], (err2, moves) => {
      if (err2) return res.status(500).json({ erro: err2.message });
      db.get('SELECT * FROM config WHERE id = 1', [], (err3, cfgRow) => {
        if (err3) return res.status(500).json({ erro: err3.message });
        res.json({
          products,
          moves,
          cfg: cfgRow
            ? { ...cfgRow, alerts: Boolean(cfgRow.alerts) }
            : { company: 'Nova Aurora Distribuidora', cnpj: '', email: 'contato@novaaurora.com', defMin: 5, alerts: true }
        });
      });
    });
  });
});

// CRUD Produtos
app.post('/api/produtos', (req, res) => {
  const { nome, cat, qty, min, price } = req.body;
  db.all('SELECT id FROM produtos', [], (err, rows) => {
    if (err) return res.status(500).json({ erro: err.message });
    const maxNum = rows.reduce((max, r) => {
      const n = parseInt(r.id.replace('P-', ''), 10);
      return isNaN(n) ? max : Math.max(max, n);
    }, 0);
    const id = 'P-' + String(maxNum + 1).padStart(3, '0');
    const date = new Date().toISOString();

    db.run(
      'INSERT INTO produtos (id, nome, cat, qty, min, price, date) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, nome, cat, qty, min, price, date],
      async function (insErr) {
        if (insErr) return res.status(400).json({ erro: insErr.message });
        const novo = { id, nome, cat, qty, min, price, date };
        await verificarEDispararAlerta(novo);
        res.status(201).json(novo);
      }
    );
  });
});

app.put('/api/produtos/:id', (req, res) => {
  const { nome, cat, qty, min, price } = req.body;
  db.run(
    'UPDATE produtos SET nome = ?, cat = ?, qty = ?, min = ?, price = ? WHERE id = ?',
    [nome, cat, qty, min, price, req.params.id],
    async function (err) {
      if (err) return res.status(400).json({ erro: err.message });
      await verificarEDispararAlerta({ id: req.params.id, nome, cat, qty, min, price });
      res.json({ atualizado: true });
    }
  );
});

app.delete('/api/produtos/:id', (req, res) => {
  db.run('DELETE FROM produtos WHERE id = ?', [req.params.id], function (err) {
    if (err) return res.status(400).json({ erro: err.message });
    res.json({ excluido: true });
  });
});

// Movimentacoes
app.post('/api/movimentacoes', (req, res) => {
  const { pid, tipo, qty } = req.body;
  db.get('SELECT * FROM produtos WHERE id = ?', [pid], (err, produto) => {
    if (err || !produto) return res.status(404).json({ erro: 'Produto não encontrado.' });
    if (tipo === 'out' && qty > produto.qty) {
      return res.status(400).json({ erro: `Saída maior que o estoque: só há ${produto.qty} un. de ${produto.nome}.` });
    }

    const novaQtd = tipo === 'in' ? produto.qty + qty : produto.qty - qty;

    db.all('SELECT id FROM movimentacoes', [], (mErr, rows) => {
      const maxNum = (rows || []).reduce((max, r) => {
        const n = parseInt(r.id.replace('M-', ''), 10);
        return isNaN(n) ? max : Math.max(max, n);
      }, 0);
      const id = 'M-' + String(maxNum + 1).padStart(4, '0');
      const date = new Date().toISOString();

      db.serialize(() => {
        db.run('INSERT INTO movimentacoes (id, pid, tipo, qty, date) VALUES (?, ?, ?, ?, ?)', [id, pid, tipo, qty, date]);
        db.run('UPDATE produtos SET qty = ? WHERE id = ?', [novaQtd, pid], async (uErr) => {
          if (uErr) return res.status(500).json({ erro: uErr.message });
          const atualizado = { ...produto, qty: novaQtd };
          await verificarEDispararAlerta(atualizado);
          res.status(201).json({ movimentacao: { id, pid, tipo, qty, date }, produto: atualizado });
        });
      });
    });
  });
});

// Configuracoes & Reset
app.put('/api/config', (req, res) => {
  const { company, cnpj, email, defMin, alerts } = req.body;
  db.run(
    'UPDATE config SET company = ?, cnpj = ?, email = ?, defMin = ?, alerts = ? WHERE id = 1',
    [company, cnpj, email, defMin, alerts ? 1 : 0],
    (err) => {
      if (err) return res.status(400).json({ erro: err.message });
      res.json({ salvo: true });
    }
  );
});

app.post('/api/reset', (req, res) => {
  db.seedDatabase();
  setTimeout(() => res.json({ resetado: true }), 250);
});

// Endpoint de Contexto para Agente de IA / n8n
app.get('/api/ia/contexto-estoque', (req, res) => {
  db.all('SELECT * FROM produtos', [], (err, produtos) => {
    if (err) return res.status(500).json({ erro: err.message });
    res.json({
      timestamp: new Date().toISOString(),
      produtos,
      criticos: produtos.filter(p => p.qty <= p.min)
    });
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`SmartStock rodando em http://localhost:${PORT}`);
});
