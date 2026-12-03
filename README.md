# SmartStock — Sistema Inteligente de Gestão de Estoque

Plataforma web full-stack desenvolvida, integrando Front-end dark-mode moderno, API REST em Node.js + Express, Banco de Dados PostgreSQL, automação com n8n e Assistente Inteligente.

## Funcionalidades da API

- **Produtos**: cadastrar, listar, atualizar, excluir e pesquisar (`GET /api/produtos?busca=&categoria=&status=&ordenar=&ordem=`). Campos: nome, categoria, descrição, quantidade, estoque mínimo, preço e data de cadastro.
- **Movimentações**: registrar entrada/saída (atualiza o saldo automaticamente e bloqueia saída maior que o estoque), histórico filtrável por produto, tipo e período (`GET /api/movimentacoes`). Campo opcional de observação.
- **Dashboard**: `GET /api/dashboard` (total de produtos, quantidade em estoque, estoque baixo, últimas movimentações).
- **Swagger**: documentação interativa de todas as rotas em **`/api/docs`** (JSON OpenAPI em `/api/docs.json`).
- **Erros**: respostas JSON `{ "erro": "mensagem" }` com status HTTP adequados (400, 404, 409, 500).
- Arquitetura em camadas: `routes → controllers → services → PostgreSQL` (`backend/src`).

## Como Executar (local)

Pré-requisitos: Node 18+ e um PostgreSQL (local, [Neon](https://neon.tech) ou [Supabase](https://supabase.com), ambos com plano gratuito).

```bash
# 1. API
cd backend
cp .env.example .env          # preencha DATABASE_URL
npm install
npm start                     # http://localhost:3000  (Swagger em /api/docs)
# As tabelas e os dados demonstrativos são criados sozinhos na 1ª execução.
# Opcional: npm run db:init | npm run db:reset | npm test

# 2. Front-end (em outro terminal)
cd frontend && npm install && npm run dev     # abra a URL exibida pelo Vite
```

- `API_PROXY_TARGET` (frontend, dev): muda o destino do proxy (padrão `http://localhost:3000`).
- `VITE_API_URL` (frontend, produção): URL pública da API, se estiver em outro domínio (defina `CORS_ORIGIN` no backend).
- Se a API estiver offline, o front usa automaticamente o fallback local (localStorage com dados demonstrativos).
- O login usa Supabase (variáveis em `frontend/.env`), independente da API.

## Deploy no Vercel

Suba o repositório inteiro no GitHub e crie **dois projetos** no Vercel apontando para o mesmo repositório, mudando só o *Root Directory*:

| Projeto | Root Directory | Variáveis de ambiente |
|---|---|---|
| API | `backend` | **`DATABASE_URL`** (string de conexão do Postgres), `CORS_ORIGIN` = URL do front (ex.: `https://smartstock-front.vercel.app`), opcional `N8N_WEBHOOK_ALERTA` |
| Front-end | `frontend` | `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_PROJECT_ID`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_PROJECT_ID` (valores do `frontend/.env.example`) e `VITE_API_URL` = URL da API |

Depois do primeiro deploy do front, publique a API com a URL dele em `CORS_ORIGIN` e faça um redeploy do front caso `VITE_API_URL` tenha sido definida depois (ela é lida no build).
No Supabase (Authentication → URL Configuration), adicione a URL do Vercel em *Site URL* e *Redirect URLs*, senão login/recuperação de senha não funcionam.

> O banco é PostgreSQL externo, então os dados **persistem** entre deploys. Para Neon, use a integração do Vercel (Storage → Neon) que já cria a `DATABASE_URL`.

## Estrutura do Repositório

```text
smartstock/
├── frontend/      # React + TanStack Start (Flow Compass), conectado à API REST
├── backend/       # API REST (Node.js + Express) + PostgreSQL + Swagger (+ vercel.json)
├── automations/   # Fluxo n8n (alerta de estoque crítico)
├── docs/          # Requisitos, DER, arquitetura, protótipos, briefing do front
```

## Protótipo no Figma
https://www.figma.com/make/asFXRQ6Tuu3bmfPnCVLtwL/SmartStock-Estoque?t=GPva0oZPbJs0yDf0-1
