# SmartStock — Gestão de Estoque

Projeto Integrador: sistema de gestão de estoque com interface web, API REST em Node.js/Express e banco PostgreSQL.

## Links

- **Protótipo Figma:** https://www.figma.com/make/asFXRQ6Tuu3bmfPnCVLtwL/SmartStock-Estoque?t=GPva0oZPbJs0yDf0-1
- **Repositório GitHub:** https://github.com/matmancinii/smartstock
- **Swagger local:** http://localhost:3000/api-docs
- **Swagger publicado:** https://smartstock-api-pj41.onrender.com/api-docs/

## Funcionalidades encontradas no código

- Login demonstrativo (`admin@smartstock.com` / `123456`); não é autenticação segura para produção.
- CRUD, pesquisa, filtros, categorias e paginação de produtos.
- Movimentações de entrada e saída com atualização do saldo e histórico.
- Dashboard e relatório resumido por categoria.
- Perguntas sobre o estoque via rota `/api/ia/perguntar`; responde com dados do banco e pode encaminhar para n8n se `N8N_WEBHOOK_URL` estiver configurada.
- Documentação OpenAPI/Swagger em `docs/openapi.json`, servida pelo Swagger UI em `/api-docs`.

## Aula 9 — Integração com n8n

- **Workflow n8n para importar:** [`docs/n8n/smartstock-assistente.json`](docs/n8n/smartstock-assistente.json)
- **Arquitetura final e passos de configuração:** [`docs/aula-9-arquitetura-final.md`](docs/aula-9-arquitetura-final.md)
- **Capturas reais do fluxo e execução:** salvar em `docs/img/aula-9/` após ativar o workflow no n8n.
- **Vídeo demonstrativo completo:** gravar após validar integração e adicionar aqui o link compartilhável.

O workflow recebe perguntas, consulta os indicadores da API e retorna uma resposta JSON. Importe o arquivo no n8n, confira a URL da API, ative-o e configure a Production URL do webhook na variável `N8N_WEBHOOK_URL` do serviço da API no Render. O guia acima contém o passo a passo e os exemplos de teste.

## Tecnologias e estrutura

- Node.js 18+, Express e `pg`.
- PostgreSQL; tabelas e dados demonstrativos em [`schema.sql`](schema.sql).
- Interface web servida de `public/`.
- Rotas, controllers, serviços, configuração da conexão e Swagger em `src/`.
- Documentos e evidências em `docs/`.

## Executar localmente

1. Instale Node.js 18+ e PostgreSQL.
2. No pgAdmin, crie um banco vazio chamado `smartstock`.
3. Copie `.env.example` para `.env` e configure `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` e `DB_NAME`. Não compartilhe nem publique o `.env`.
4. Abra um terminal nesta pasta e rode:

   ```bash
   npm install
   npm start
   ```

5. Na inicialização, o app aplica `schema.sql` e adiciona produtos demonstrativos se o banco estiver vazio.
6. Abra `http://localhost:3000` para usar a interface e `http://localhost:3000/api-docs` para consultar a API.
7. Para entrar na demonstração, use `admin@smartstock.com` e `123456`.

## Endpoints

| Método | Endpoint | Descrição |
|---|---|---|
| POST | `/api/auth/login` | Login de demonstração |
| GET, POST | `/api/produtos` | Listar/pesquisar e cadastrar produtos |
| GET | `/api/produtos/categorias` | Listar categorias |
| GET, PUT, DELETE | `/api/produtos/:id` | Consultar, editar e excluir produto |
| GET, POST | `/api/movimentacoes` | Consultar histórico e registrar entrada/saída |
| GET | `/api/dashboard` | Indicadores do painel |
| GET | `/api/relatorios/resumo` | Resumo por categoria |
| POST | `/api/ia/perguntar` | Consultar informações do estoque |
| GET | `/api-docs` | Swagger UI interativo |

Consulte os detalhes e formatos de requisição no Swagger. Regras centrais: movimentações são transacionais; saída sem saldo retorna HTTP 409; dados inválidos retornam 400 e registros inexistentes, 404.

## Entregas acadêmicas

O plano por aula, com os passos para completar as evidências, está em [`docs/entregas-aulas-6-8.md`](docs/entregas-aulas-6-8.md). Requisitos, arquitetura e modelo de dados estão em `docs/01-requisitos.md`, `docs/02-arquitetura.md` e `docs/03-modelo-banco.md`.

As imagens reais das telas e do Swagger ainda precisam ser capturadas. Adicione-as em `docs/img/` e confira os nomes dos arquivos referenciados antes de entregar. Para comprovar a Aula 8, grave a interface registrando uma movimentação, a resposta da API e a alteração persistida no PostgreSQL.

## Publicar a API e o Swagger no Render

Este projeto já inclui [`render.yaml`](render.yaml), que configura um serviço web Node e um PostgreSQL para demonstração. A API e a interface publicada ficam no mesmo domínio; o Swagger fica em `/api-docs`.

1. Entre em [Render](https://dashboard.render.com/) e conecte a conta GitHub que contém este repositório.
2. No painel do Render, crie um **Blueprint** e selecione este repositório. O Render detecta `render.yaml`; revise a criação do serviço `smartstock-api` e do banco `smartstock-db`.
3. Aguarde o deploy. O painel mostrará um domínio `https://...onrender.com`. A interface fica na raiz (`/`) e a documentação interativa em `https://...onrender.com/api-docs`.
4. Na primeira inicialização, a API aplica `schema.sql` automaticamente no banco Render e cria produtos demonstrativos se ele estiver vazio. Não precisa conectar o pgAdmin nem enviar uma senha para esse passo.
5. Confira `/api-docs`, entre pela interface com o login demonstrativo e faça uma movimentação. Verifique no pgAdmin se o saldo e o histórico foram atualizados.
6. Swagger público: https://smartstock-api-pj41.onrender.com/api-docs/. Salve uma captura da documentação em `docs/img/`.

O Blueprint usa recursos gratuitos apenas para demonstração. No plano gratuito do Render, o serviço web pode dormir após inatividade e o PostgreSQL gratuito expira após 30 dias; para manter API ativa e dados por mais tempo, selecione planos pagos ou use um PostgreSQL externo estável. Nunca coloque a senha do banco no repositório; use variáveis do Render.
