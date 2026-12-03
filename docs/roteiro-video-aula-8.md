# Roteiro do vídeo — Aula 8 (Render)

Duração estimada: **4 min 5 s**. O projeto está hospedado no Render; use as URLs públicas em vez de `localhost`.

## Antes de gravar

1. No Render, confirme que o serviço `smartstock-api` está **Live**. Abra a interface em [https://smartstock-api-pj41.onrender.com/](https://smartstock-api-pj41.onrender.com/) e o [Swagger em `/api-docs`](https://smartstock-api-pj41.onrender.com/api-docs/). O plano gratuito pode adormecer; abra a página antes e espere carregar completamente.
2. No pgAdmin, conecte-se ao PostgreSQL criado no Render usando os dados de **External connection**. Use `smartstock` como database e `Require` no modo SSL, se solicitado. O pgAdmin verá a mesma base usada pela API. Dê à conexão um nome claro, por exemplo `SmartStock — Render`.
3. Confirme que as tabelas `produtos` e `movimentacoes` existem e que há cinco produtos demonstrativos. Se ainda não houver, aguarde o serviço iniciar: `schema.sql` é aplicado automaticamente.
4. Deixe o pgAdmin na árvore do banco, o navegador na interface e outra aba no Swagger. Feche notificações. Não deixe senhas, URLs com credenciais ou a página Environment do Render visíveis na gravação.

## Gravação

### 1. Abertura — 15 s

**Mostrar:** a página pública do SmartStock.

**Falar:** “Esta é a plataforma SmartStock. A aplicação está publicada no Render e integra a interface web, a API Node.js e o banco PostgreSQL.”

### 2. Banco no Render — 30 s

**Mostrar:** no pgAdmin, as tabelas `produtos` e `movimentacoes`; abra `produtos` em **View/Edit Data → All Rows** e mostre os cinco produtos. Mostre também as colunas da tabela `movimentacoes`.

**Falar:** “Este pgAdmin está conectado ao PostgreSQL do Render, o mesmo banco usado pela aplicação publicada. Aqui estão os produtos e o histórico de movimentações.”

### 3. Login e dashboard — 25 s

**Mostrar:** entre na interface com o login demonstrativo `admin@smartstock.com` / `123456` e apresente o dashboard.

**Falar:** “Após entrar, o dashboard exibe os dados atuais do estoque. Esses indicadores vêm da rota `GET /api/dashboard`.”

### 4. Produtos — 55 s

**Mostrar:** cadastre um produto de teste chamado `Produto Demo Aula 8`, com quantidade 5 e mínimo 2. Edite o preço e pesquise pelo nome. Mantenha esse produto até o fim para testar as movimentações.

**Falar:** “Vou criar um produto de teste pela interface. Depois altero o preço e pesquiso pelo nome. Essas operações são enviadas à API e persistidas no PostgreSQL.”

### 5. Movimentações — 60 s

**Mostrar:** no produto de teste, registre uma entrada de 3 unidades e uma saída de 2. O saldo deve ficar em 6. No Swagger, abra `POST /api/movimentacoes`, tente uma saída de 999 unidades para esse produto e mostre a resposta HTTP **409**. Volte ao pgAdmin, atualize as tabelas e mostre o saldo e as movimentações registradas.

**Falar:** “A entrada e a saída atualizam o saldo e o histórico. Agora tento retirar mais unidades do que há em estoque; a API recusa a operação com HTTP 409. No pgAdmin, confirmo que o saldo permaneceu correto.”

### 6. Swagger — 45 s

**Mostrar:** abra o [Swagger público](https://smartstock-api-pj41.onrender.com/api-docs/), expanda `GET /api/produtos`, clique em **Try it out → Execute** e mostre o status e o JSON com produtos.

**Falar:** “O Swagger está público junto com a API. Aqui é possível consultar as rotas, enviar requisições e ver os códigos HTTP e as respostas JSON.”

### 7. Fechamento — 15 s

**Falar:** “A demonstração confirma o fluxo entre front-end, API publicada e PostgreSQL no Render. O projeto está preparado para evoluir com integrações futuras.”

## Depois da gravação

- Remova o produto de teste `Produto Demo Aula 8` pela interface, se quiser deixar a base limpa. A exclusão também remove o histórico desse produto.
- Confira que o vídeo não mostra senhas, URLs de conexão com credenciais ou dados privados.
- Publique o vídeo como **Não listado** no YouTube e adicione o link ao README e ao checklist das entregas.

## Gravação de tela

No Windows, use `Win + G` para abrir a Xbox Game Bar ou grave com o OBS. Faça antes um teste curto de áudio e confira que o navegador não está exibindo a página de configurações/credenciais do Render.
