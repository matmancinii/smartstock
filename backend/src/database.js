const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = process.env.VERCEL ? '/tmp/database.sqlite' : path.resolve(__dirname, '../database/database.sqlite');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS produtos (
      id TEXT PRIMARY KEY,
      nome TEXT NOT NULL,
      cat TEXT NOT NULL,
      qty INTEGER NOT NULL DEFAULT 0,
      min INTEGER NOT NULL DEFAULT 5,
      price REAL NOT NULL,
      date TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS movimentacoes (
      id TEXT PRIMARY KEY,
      pid TEXT NOT NULL,
      tipo TEXT CHECK(tipo IN ('in', 'out')) NOT NULL,
      qty INTEGER NOT NULL,
      date TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS config (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      company TEXT NOT NULL,
      cnpj TEXT,
      email TEXT NOT NULL,
      defMin INTEGER NOT NULL,
      alerts INTEGER NOT NULL
    )
  `);

  // Popula dados iniciais caso o banco esteja vazio
  db.get('SELECT COUNT(*) AS total FROM produtos', (err, row) => {
    if (!err && row.total === 0) {
      seedDatabase();
    }
  });
});

function seedDatabase() {
  db.serialize(() => {
    db.run('DELETE FROM produtos');
    db.run('DELETE FROM movimentacoes');
    db.run('DELETE FROM config');

    db.run(
      'INSERT INTO config (id, company, cnpj, email, defMin, alerts) VALUES (1, ?, ?, ?, ?, ?)',
      ['Nova Aurora Distribuidora', '', 'contato@novaaurora.com', 5, 1]
    );

    const L = [
      ['Notebook Pro 14', 'Informática', 12, 5, 5890],
      ['Mouse sem fio', 'Periféricos', 48, 15, 89.9],
      ['Teclado mecânico', 'Periféricos', 7, 10, 349],
      ['Monitor 27” 4K', 'Informática', 4, 4, 2199],
      ['Webcam Full HD', 'Periféricos', 0, 8, 259],
      ['Cadeira ergonômica', 'Mobiliário', 9, 3, 1290],
      ['Mesa regulável', 'Mobiliário', 2, 3, 1850],
      ['Headset USB', 'Periféricos', 31, 10, 199.9],
      ['Cabo HDMI 2m', 'Acessórios', 120, 40, 29.9],
      ['Hub USB-C', 'Acessórios', 0, 12, 159],
      ['Pen drive 64GB', 'Acessórios', 65, 20, 42],
      ['Roteador Wi‑Fi 6', 'Redes', 14, 6, 449]
    ];

    const now = Date.now();
    const D = 864e5;
    const products = L.map((x, i) => ({
      id: 'P-' + String(i + 1).padStart(3, '0'),
      nome: x[0],
      cat: x[1],
      qty: x[2],
      min: x[3],
      price: x[4],
      date: new Date(now - (40 - i) * D).toISOString()
    }));

    const stmtProd = db.prepare('INSERT INTO produtos VALUES (?, ?, ?, ?, ?, ?, ?)');
    products.forEach(p => stmtProd.run(p.id, p.nome, p.cat, p.qty, p.min, p.price, p.date));
    stmtProd.finalize();

    let r = 7;
    const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
    const stmtMov = db.prepare('INSERT INTO movimentacoes VALUES (?, ?, ?, ?, ?)');
    for (let i = 0; i < 34; i++) {
      const p = products[Math.floor(rnd() * products.length)];
      const id = 'M-' + String(i + 1).padStart(4, '0');
      const tipo = rnd() > 0.45 ? 'in' : 'out';
      const qty = 1 + Math.floor(rnd() * 14);
      const date = new Date(now - (13 - (i * 13) / 34) * D + i * 36e5).toISOString();
      stmtMov.run(id, p.id, tipo, qty, date);
    }
    stmtMov.finalize();
    console.log('Banco de dados populado com os dados iniciais do SmartStock.');
  });
}

db.seedDatabase = seedDatabase;
module.exports = db;
