# Entregas — Aulas 6, 7 e 8

O conteúdo do repositório foi substituído pelo projeto funcional aberto no VS Code. O checklist abaixo acompanha as evidências acadêmicas que faltam.

## Aula 6 — análise e modelagem

- [x] Documento de requisitos: [`01-requisitos.md`](01-requisitos.md).
- [x] Protótipo: [SmartStock no Figma](https://www.figma.com/make/asFXRQ6Tuu3bmfPnCVLtwL/SmartStock-Estoque?t=GPva0oZPbJs0yDf0-1).
- [x] Fluxograma: [`02-arquitetura.md`](02-arquitetura.md).
- [x] Modelo do banco e script: [`03-modelo-banco.md`](03-modelo-banco.md) e [`../schema.sql`](../schema.sql).
- [ ] Capturas reais do Figma em `docs/img/`.
- [x] Repositório: https://github.com/matmancinii/smartstock.

## Aula 7 — interface

- [x] Repositório GitHub.
- [x] Protótipo Figma.
- [x] README atualizado.
- [ ] Capturas reais do dashboard, produtos, movimentações e relatórios em `docs/img/`.

## Aula 8 — API e integração

- [x] Repositório atualizado com o projeto atual.
- [x] Swagger local em `http://localhost:3000/api-docs`.
- [x] README atualizado com instruções de deploy no Render.
- [x] Publicar o serviço e registrar o Swagger: [https://smartstock-api-pj41.onrender.com/api-docs/](https://smartstock-api-pj41.onrender.com/api-docs/).
- [x] Confirmar API conectada ao PostgreSQL Render; o dashboard respondeu com 5 produtos demonstrativos.
- [ ] Capturas reais do Swagger em `docs/img/`.
- [ ] Vídeo mostrando interface, chamada da API, saldo e histórico persistidos no PostgreSQL. Roteiro: [`roteiro-video-aula-8.md`](roteiro-video-aula-8.md).

## Passos para publicar a API

1. No GitHub, confira o projeto na branch `main`.
2. Entre em Render, conecte sua conta GitHub e crie um Blueprint a partir deste repositório. O arquivo `render.yaml` cria o serviço web e PostgreSQL, com credenciais injetadas como variáveis.
3. Aguarde o deploy e copie o domínio público `https://...onrender.com` exibido no painel.
4. Aguarde a primeira inicialização: o servidor aplica `schema.sql` automaticamente e cria os dados demonstrativos caso o banco esteja vazio.
5. Abra `https://<dominio>/api-docs` e teste os endpoints. O front-end fica em `https://<dominio>/`.
6. Atualize o README com o domínio real, tire as capturas e grave o vídeo da integração.

Recursos gratuitos do Render servem para demonstração: web services podem dormir após inatividade e o PostgreSQL gratuito expira após 30 dias. Para manter a demonstração por mais tempo, escolha plano pago ou banco externo persistente.
