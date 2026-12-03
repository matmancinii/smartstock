# Plano de entrega — Aulas 6, 7 e 8

O repositório já contém os documentos-base de requisitos, arquitetura e banco, além do protótipo e do código da aplicação/API. Este checklist acompanha os itens pedidos e mostra o que ainda precisa ser publicado, capturado ou gravado.

## Aula 6 — requisitos e protótipo

- [x] Documento de requisitos: [`01-documento-requisitos.md`](01-documento-requisitos.md).
- [x] Link do protótipo Figma: [SmartStock — Figma](https://www.figma.com/make/asFXRQ6Tuu3bmfPnCVLtwL/SmartStock-Estoque?t=GPva0oZPbJs0yDf0-1).
- [x] Fluxograma da arquitetura: [`03-arquitetura-solucao.md`](03-arquitetura-solucao.md).
- [x] Modelo do banco de dados: [`02-modelagem-banco-dados.md`](02-modelagem-banco-dados.md) e script [`../backend/database/schema.sql`](../backend/database/schema.sql).
- [ ] Capturas reais das telas do protótipo: salve em `docs/evidencias/aula-6/`.
- [ ] Link do GitHub acessível ao professor: [repositório SmartStock](https://github.com/matmancinii/smartstock). Confirme as permissões de acesso e envie a URL.

## Aula 7 — interface desenvolvida

- [x] Link do GitHub: [repositório SmartStock](https://github.com/matmancinii/smartstock).
- [x] Link do protótipo Figma: [SmartStock — Figma](https://www.figma.com/make/asFXRQ6Tuu3bmfPnCVLtwL/SmartStock-Estoque?t=GPva0oZPbJs0yDf0-1).
- [x] README atualizado com execução, arquitetura, rotas e links conhecidos.
- [ ] Capturas reais das telas desenvolvidas: salve em `docs/evidencias/aula-7/`. Sugestões: Dashboard, Produtos, formulário de produto, Movimentações e Relatórios.

## Aula 8 — integração e API

- [x] Repositório com o código e documentação atual: [repositório SmartStock](https://github.com/matmancinii/smartstock). Confirme que as alterações foram enviadas ao GitHub antes de entregar.
- [x] Documentação Swagger implementada: `http://localhost:3000/api/docs` localmente.
- [x] README atualizado.
- [ ] URL pública do Swagger: publique a API e substitua `http://localhost:3000` pelo domínio real, mantendo `/api/docs`.
- [ ] Capturas da documentação Swagger: salve em `docs/evidencias/aula-8/`.
- [ ] Vídeo real da integração front-end + API + PostgreSQL. O roteiro abaixo serve para a gravação.

## Passos para gerar as evidências

1. Inicie o PostgreSQL e configure `DATABASE_URL` em `backend/.env`. Não compartilhe nem grave credenciais.
2. No terminal 1: `cd backend`, `npm install`, `npm start`.
3. Confirme `http://localhost:3000/api/health` e abra `http://localhost:3000/api/docs`.
4. No terminal 2: `cd frontend`, `npm install`, `npm run dev`; abra a URL que o Vite mostrar.
5. Na interface, confirme o indicador **API conectada**. Se mostrar **Ambiente demonstrativo**, a tela está usando o fallback local e a evidência não demonstra integração ao banco.
6. Capture as telas do Figma e da aplicação desenvolvida. Use imagens nítidas, sem dados pessoais ou segredos, e nomeie-as por tela (por exemplo, `dashboard.png`, `produtos.png`, `swagger-produtos.png`).
7. Para o vídeo, grave a tela mostrando: (a) API e banco ativos; (b) front-end conectado; (c) cadastro ou movimentação feita na interface; (d) resultado atualizado na interface; (e) registro correspondente no Swagger ou no banco; (f) `/api/health` respondendo com sucesso. Narre brevemente o que está sendo demonstrado.
8. Salve as evidências nas pastas indicadas. Adicione ao README links para o vídeo e para os deploys somente depois que existirem.
9. Envie as alterações do repositório ao GitHub e teste que o professor consegue abrir os links.

## Evidências pendentes

As capturas e o vídeo devem registrar a execução real do seu ambiente; não podem ser inventados por documentação. Os endereços públicos de front-end, API e vídeo também dependem de deploy/gravação. Ao terminar, substitua os itens `[ ]` deste arquivo por `[x]` e registre os links verdadeiros.
