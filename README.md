# SmartStock

Sistema web para controle de estoque, com interface React, API REST em Node.js/Express e persistência PostgreSQL. O front-end também oferece modo demonstrativo local quando a API não está acessível.

## Links do projeto

- **Repositório GitHub:** https://github.com/matmancinii/smartstock
- **Protótipo Figma:** https://www.figma.com/make/asFXRQ6Tuu3bmfPnCVLtwL/SmartStock-Estoque?t=GPva0oZPbJs0yDf0-1
- **Swagger local:** http://localhost:3000/api/docs
- **Swagger publicado:** substitua pelo endereço do deploy da API seguido de `/api/docs`.

## Funcionalidades implementadas

- Cadastro, consulta, edição, exclusão, busca e filtros de produtos.
- Registro e histórico de entradas e saídas, com validação de saldo.
- Dashboard com indicadores de estoque.
- Configurações da empresa e restauração de dados demonstrativos.
- Relatórios com exportação/cópia CSV.
- API documentada em OpenAPI/Swagger, incluindo health check e contexto de estoque para integração externa.
- Tentativa de integração com PostgreSQL e fallback do front-end para dados locais em `localStorage`.

> A integração com o banco depende de `DATABASE_URL`; para demonstrar persistência real, inicie a API com PostgreSQL configurado e confirme o indicador “API conectada” na interface. O fallback local serve para demonstração da interface e não comprova integração com o banco.

## Tecnologias e arquitetura

- Front-end: React 19, TypeScript, TanStack Start e Vite (`frontend/`).
- API: Node.js 18+, Express e `pg` (`backend/`).
- Banco: PostgreSQL; esquema em [`backend/database/schema.sql`](backend/database/schema.sql), também inicializado pela API.
- Contrato HTTP: JSON; especificação OpenAPI em `/api/docs.json` e interface Swagger em `/api/docs`.

Veja os [requisitos](docs/01-documento-requisitos.md), [modelo de dados](docs/02-modelagem-banco-dados.md), [arquitetura](docs/03-arquitetura-solucao.md) e o [checklist de entregas das Aulas 6, 7 e 8](docs/entregas-aulas-6-8.md).

## Executar localmente

### 1. Banco de dados

Disponibilize um PostgreSQL local ou remoto e crie um banco para o projeto. Copie `backend/.env.example` para `backend/.env` (se o arquivo existir) e preencha `DATABASE_URL` com a string de conexão. Não publique arquivos `.env` nem credenciais.

### 2. API

```powershell
cd backend
npm install
npm start
```

A API inicia por padrão em `http://localhost:3000`. A primeira requisição cria o esquema e dados de demonstração caso o banco esteja vazio. Confira `/api/health` e abra `/api/docs`.

### 3. Front-end

Em outro terminal, na raiz do projeto:

```powershell
cd frontend
npm install
npm run dev
```

Abra o endereço local informado pelo Vite. Em desenvolvimento, o proxy encaminha `/api` para `http://localhost:3000`; para alterar o destino, defina `API_PROXY_TARGET`. Em produção, `VITE_API_URL` aponta para a origem da API.

## Principais rotas da API

| Método | Rota | Uso |
|---|---|---|
| GET | `/api/health` | Verifica API e conexão com o PostgreSQL |
| GET | `/api/state` | Carrega produtos, movimentações e configurações para o front-end |
| GET, POST | `/api/produtos` | Lista/pesquisa e cadastra produtos |
| GET, PUT, DELETE | `/api/produtos/:id` | Consulta, edita e exclui produto |
| GET, POST | `/api/movimentacoes` | Consulta histórico e registra entrada/saída |
| GET | `/api/dashboard` | Indicadores do estoque |
| GET, PUT | `/api/config` | Consulta e salva configurações |
| POST | `/api/reset` | Restaura os dados demonstrativos (**apaga os dados atuais**) |
| GET | `/api/ia/contexto-estoque` | Fornece contexto de estoque para integração externa |
| GET | `/api/docs` | Swagger UI |

Os parâmetros, formatos de entrada e respostas estão descritos no Swagger. `/api/reset` é destrutivo e deve ser usado apenas em ambiente de demonstração.

## Capturas de tela e vídeo

Guarde as evidências em `docs/evidencias/` e siga o roteiro em [`docs/entregas-aulas-6-8.md`](docs/entregas-aulas-6-8.md). Registre capturas reais do protótipo, telas executando e Swagger; para a Aula 8, grave também o fluxo completo front-end → API → PostgreSQL.

## Deploy

Consulte o provedor de hospedagem escolhido e configure o front-end e a API com suas variáveis de ambiente. Para demonstrar a integração em produção, o front-end deve apontar para a API publicada, `CORS_ORIGIN` deve permitir a origem do front-end e a API deve ter uma `DATABASE_URL` válida. Links públicos só devem ser adicionados aqui depois de publicados e verificados.
