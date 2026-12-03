# Aula 9 — Arquitetura final e guia de integração n8n

## Arquitetura

```mermaid
flowchart LR
  pessoa[Operador] --> web[Interface web]
  web -->|HTTP JSON| api[API Node.js / Express no Render]
  api -->|SQL| db[(PostgreSQL no Render)]
  api --> swagger[Swagger /api-docs]
  api -->|POST pergunta| hook[Webhook n8n]
  hook --> code[Classifica a pergunta e monta resposta]
  code -->|GET /api/dashboard| api
  code --> hook
  hook -->|JSON resposta| api
  api -->|JSON origem n8n| web
```

O n8n recebe a pergunta encaminhada pela API, consulta os indicadores atuais pelo endpoint público `/api/dashboard` e responde com um objeto `{ "resposta": "..." }`. O PostgreSQL continua sendo acessado pela API; o workflow não recebe credenciais do banco. A chamada para o n8n só é usada quando `N8N_WEBHOOK_URL` está configurada no serviço da API.

## Importar e ativar o workflow

1. No n8n, abra **Workflows** e escolha **Import from File** (ou **Import workflow**) e selecione [`n8n/smartstock-assistente.json`](n8n/smartstock-assistente.json).
2. Abra o nó **Consultar dashboard** e confirme que a URL é `https://smartstock-api-pj41.onrender.com/api/dashboard`. Se o domínio da API mudou, substitua-o pela URL atual do serviço + `/api/dashboard`.
3. Salve o workflow e clique **Activate** ou **Publish** (o texto varia por versão do n8n).
4. Abra o nó **Receber pergunta** e copie a **Production URL** do webhook. Ela deve terminar em `/webhook/smartstock-assistente` (não use a Test URL para a aplicação publicada).
5. No Render, abra o serviço `smartstock-api` → **Environment** → **Add Environment Variable**. Crie `N8N_WEBHOOK_URL` com a Production URL copiada. Não coloque a URL em documentação pública se ela contiver token ou segredo.
6. Salve a variável e aguarde o redeploy da API.
7. Teste a rota `POST https://smartstock-api-pj41.onrender.com/api/ia/perguntar` no Swagger com corpo `{"pergunta":"Quais produtos estão com estoque baixo?"}`. Resposta esperada inclui `origem: "n8n"` e `resposta`.

## Perguntas para demonstrar

- `Quais produtos estão com estoque baixo?`
- `Qual o valor do estoque?`
- `Quais foram as movimentações recentes?`
- `Faça um resumo do estoque.`

## Evidências a capturar no n8n

Depois de importar e ativar, tire capturas reais (sem mostrar tokens/URLs secretas):

1. Workflow completo com os quatro nós e as conexões visíveis.
2. Configuração do webhook mostrando método POST e caminho `smartstock-assistente`; oculte URLs/tokens privados.
3. Execução bem-sucedida aberta no editor, com resposta do nó final.
4. Resposta da chamada `POST /api/ia/perguntar` no Swagger com `origem: "n8n"`.

Salve-as em `docs/img/aula-9/` no repositório se puder, ou entregue os arquivos separadamente. O workflow exportado não inclui credenciais e deve permanecer exportável/importável.

## Vídeo completo (3–5 minutos)

1. **Abertura:** explique a interface, API, PostgreSQL no Render e integração n8n.
2. **Aplicação:** mostre o dashboard e os produtos; registre uma entrada e uma saída e mostre o saldo/histórico atualizados.
3. **Banco:** no pgAdmin conectado ao Render, atualize `produtos` e `movimentacoes` para mostrar a persistência.
4. **API:** abra `/api-docs` e execute `POST /api/ia/perguntar` com uma das perguntas acima; destaque `origem: n8n`.
5. **n8n:** mostre o workflow ativo e a execução bem-sucedida, ocultando informações privadas.
6. **Fechamento:** resuma que interface, API, n8n e banco estão integrados.

Grave com Xbox Game Bar (`Win+G`) ou OBS. Confira o vídeo antes de compartilhar como **Não listado** e adicione o link na seção Aula 9 do README. Não exiba senha do PostgreSQL, tokens, nem URLs privadas do webhook na gravação.
