# Smartstock Flow Compass

Crie a plataforma web completa SmartStock – Sistema Inteligente de Gestão de Estoque, dando liberdade criativa total para você propor o melhor design de UI/UX moderno, limpo, responsivo e altamente intuitivo para gestão empresarial.

Funcionalidades e fluxos que o sistema deve ter:

1. Autenticação: tela de login simples e moderna para acesso ao painel.

2. Dashboard: visão geral com indicadores-chave (valor total em estoque, total de produtos, itens em estoque, alertas de estoque baixo e itens zerados), gráficos comparativos de movimentações recentes e destaques de reposição urgente.

3. Gestão de Produtos (CRUD): listagem completa com busca, filtros por categoria e status (Normal, Estoque baixo, Sem estoque), ordenação e fluxos para cadastrar, editar e excluir produtos.

4. Movimentação de Estoque: registro rápido de entradas e saídas (bloqueando saídas maiores que o saldo atual) e histórico filtrável por produto, tipo e período.

5. Relatórios Gerenciais: visualização organizada por tipo de relatório (geral, movimentações, estoque crítico, valor por categoria) com opção de exportar/copiar em CSV.

6. Assistente IA & Configurações: interface de chat inteligente para consultas rápidas sobre o estoque em linguagem natural e tela de configurações da empresa.

Requisitos técnicos de integração:

Conecte todas as operações às rotas REST relativas já existentes no back-end:

- GET /api/state (retorna { products, moves, cfg })

- POST /api/produtos (envia { nome, cat, qty, min, price })

- PUT /api/produtos/:id

- DELETE /api/produtos/:id

- POST /api/movimentacoes (envia { pid, tipo: 'in' | 'out', qty })

- PUT /api/config

- POST /api/reset

Mantenha também um fallback local automático (localStorage com dados demonstrativos iniciais) caso a API esteja offline.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/a808fc41-a384-4630-9852-d71e5e85c65a).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
