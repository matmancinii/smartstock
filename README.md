# SmartStock — Sistema Inteligente de Gestão de Estoque

Plataforma web full-stack desenvolvida para o **Programa de Estágio de Férias — Desenvolvimento de Software (DEV), Eniac**, integrando Front-end dark-mode moderno, API REST em Node.js + Express, Banco de Dados SQLite, automação com n8n e Assistente Inteligente.

## Como Executar o Projeto

### 1. Iniciar o Back-end (API + Banco de Dados + Servidor Web)
Abra o terminal na pasta `backend/` e execute:
```bash
npm install
npm start
```
Depois, abra **http://localhost:3000** diretamente no seu navegador! (O servidor já entrega tanto a interface visual quanto a API).

## Estrutura do Repositório

```text
smartstock/
├── frontend/               # Interface original dark-mode conectada à API real
│   ├── css/styles.css
│   ├── js/app.js
│   ├── tests/smoke.test.js
│   └── index.html
├── backend/                # API REST (Node.js + Express) + Banco SQLite
│   ├── src/
│   │   ├── database.js
│   │   └── server.js
│   └── package.json
├── automations/            # Fluxo JSON pronto para importar no n8n
│   └── n8n-workflows.json
└── docs/                   # Documentação técnica (Requisitos, DER, Arquitetura e Protótipos)
```
## Protótipo no Figma
https://www.figma.com/make/asFXRQ6Tuu3bmfPnCVLtwL/SmartStock-Estoque?t=GPva0oZPbJs0yDf0-1
