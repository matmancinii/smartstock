/** Especificação OpenAPI 3.0 da API SmartStock (servida em /api/docs.json e exibida em /api/docs). */
const ref = (n) => ({ $ref: `#/components/schemas/${n}` });
const json = (schema) => ({ 'application/json': { schema } });
const erro = (description) => ({ description, content: json(ref('Erro')) });
const idParam = { name: 'id', in: 'path', required: true, schema: { type: 'integer', minimum: 1 }, description: 'ID do produto' };

module.exports = {
  openapi: '3.0.3',
  info: {
    title: 'SmartStock API',
    version: '2.0.0',
    description:
      'API REST do SmartStock — gestão de produtos, movimentações de estoque e indicadores do dashboard. ' +
      'Node.js + Express + PostgreSQL.\n\nErros retornam `{ "erro": "mensagem" }` (e `detalhes` em validações).',
  },
  servers: [{ url: '/', description: 'Servidor atual' }],
  tags: [
    { name: 'Produtos', description: 'CRUD e pesquisa de produtos' },
    { name: 'Movimentações', description: 'Entradas, saídas e histórico' },
    { name: 'Dashboard', description: 'Indicadores' },
    { name: 'Configurações', description: 'Dados da empresa, estado e reset' },
    { name: 'Sistema', description: 'Health check e contexto para IA' },
  ],
  paths: {
    '/api/produtos': {
      get: {
        tags: ['Produtos'],
        summary: 'Listar / pesquisar produtos',
        parameters: [
          { name: 'busca', in: 'query', schema: { type: 'string' }, description: 'Texto buscado em nome, descrição e categoria' },
          { name: 'categoria', in: 'query', schema: { type: 'string' } },
          { name: 'status', in: 'query', schema: { type: 'string', enum: ['normal', 'baixo', 'zerado'] } },
          { name: 'ordenar', in: 'query', schema: { type: 'string', enum: ['id', 'nome', 'categoria', 'quantidade', 'preco', 'data'] } },
          { name: 'ordem', in: 'query', schema: { type: 'string', enum: ['asc', 'desc'], default: 'asc' } },
        ],
        responses: { 200: { description: 'Lista de produtos', content: json({ type: 'array', items: ref('Produto') }) }, 400: erro('Parâmetro inválido') },
      },
      post: {
        tags: ['Produtos'],
        summary: 'Cadastrar produto',
        requestBody: { required: true, content: json(ref('ProdutoInput')) },
        responses: { 201: { description: 'Produto criado', content: json(ref('Produto')) }, 400: erro('Dados inválidos') },
      },
    },
    '/api/produtos/{id}': {
      get: {
        tags: ['Produtos'], summary: 'Buscar produto por ID', parameters: [idParam],
        responses: { 200: { description: 'Produto', content: json(ref('Produto')) }, 404: erro('Não encontrado') },
      },
      put: {
        tags: ['Produtos'], summary: 'Atualizar produto', parameters: [idParam],
        requestBody: { required: true, content: json(ref('ProdutoInput')) },
        responses: {
          200: { description: 'Atualizado', content: json({ type: 'object', properties: { atualizado: { type: 'boolean' }, produto: ref('Produto') } }) },
          400: erro('Dados inválidos'), 404: erro('Não encontrado'),
        },
      },
      delete: {
        tags: ['Produtos'], summary: 'Excluir produto (e seu histórico)', parameters: [idParam],
        responses: { 200: { description: 'Excluído', content: json({ type: 'object', properties: { excluido: { type: 'boolean' } } }) }, 404: erro('Não encontrado') },
      },
    },
    '/api/movimentacoes': {
      get: {
        tags: ['Movimentações'],
        summary: 'Histórico de movimentações',
        description: 'Mais recentes primeiro. Filtros opcionais por produto, tipo e período.',
        parameters: [
          { name: 'produto_id', in: 'query', schema: { type: 'integer' } },
          { name: 'tipo', in: 'query', schema: { type: 'string', enum: ['in', 'out'] } },
          { name: 'de', in: 'query', schema: { type: 'string', format: 'date-time' }, description: 'Data inicial (ISO 8601)' },
          { name: 'ate', in: 'query', schema: { type: 'string', format: 'date-time' }, description: 'Data final (ISO 8601)' },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 1000 } },
        ],
        responses: { 200: { description: 'Lista', content: json({ type: 'array', items: ref('Movimentacao') }) }, 400: erro('Parâmetro inválido') },
      },
      post: {
        tags: ['Movimentações'],
        summary: 'Registrar entrada ou saída',
        description: 'Atualiza o saldo automaticamente. Saída maior que o saldo é recusada (400).',
        requestBody: { required: true, content: json(ref('MovimentacaoInput')) },
        responses: {
          201: { description: 'Registrada', content: json({ type: 'object', properties: { movimentacao: ref('Movimentacao'), produto: ref('Produto') } }) },
          400: erro('Dados inválidos ou saldo insuficiente'), 404: erro('Produto não encontrado'),
        },
      },
    },
    '/api/dashboard': {
      get: { tags: ['Dashboard'], summary: 'Indicadores do dashboard', responses: { 200: { description: 'Resumo', content: json(ref('Dashboard')) } } },
    },
    '/api/config': {
      get: { tags: ['Configurações'], summary: 'Obter configurações', responses: { 200: { description: 'Configurações', content: json(ref('Config')) } } },
      put: {
        tags: ['Configurações'], summary: 'Salvar configurações', requestBody: { required: true, content: json(ref('Config')) },
        responses: { 200: { description: 'Salvo', content: json({ type: 'object', properties: { salvo: { type: 'boolean' } } }) }, 400: erro('Dados inválidos') },
      },
    },
    '/api/state': {
      get: {
        tags: ['Configurações'], summary: 'Estado completo (usado pelo front-end)',
        responses: { 200: { description: 'Estado', content: json({ type: 'object', properties: { products: { type: 'array', items: ref('Produto') }, moves: { type: 'array', items: ref('Movimentacao') }, cfg: ref('Config') } }) } },
      },
    },
    '/api/reset': {
      post: { tags: ['Configurações'], summary: 'Restaurar dados demonstrativos', responses: { 200: { description: 'Resetado', content: json({ type: 'object', properties: { resetado: { type: 'boolean' } } }) } } },
    },
    '/api/ia/contexto-estoque': {
      get: { tags: ['Sistema'], summary: 'Contexto de estoque para agente de IA / n8n', responses: { 200: { description: 'Produtos e itens críticos' } } },
    },
    '/api/health': {
      get: { tags: ['Sistema'], summary: 'Verifica se a API e o banco estão no ar', responses: { 200: { description: 'OK' }, 500: erro('Banco indisponível') } },
    },
  },
  components: {
    schemas: {
      Produto: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          nome: { type: 'string', example: 'Mouse sem fio' },
          cat: { type: 'string', description: 'Categoria', example: 'Periféricos' },
          descricao: { type: 'string', example: 'Mouse óptico 2.4GHz' },
          qty: { type: 'integer', description: 'Quantidade em estoque', example: 48 },
          min: { type: 'integer', description: 'Estoque mínimo', example: 15 },
          price: { type: 'number', example: 89.9 },
          date: { type: 'string', format: 'date-time', description: 'Data de cadastro' },
        },
      },
      ProdutoInput: {
        type: 'object', required: ['nome', 'cat', 'qty', 'price'],
        properties: {
          nome: { type: 'string', minLength: 2, maxLength: 120, example: 'Mouse sem fio' },
          cat: { type: 'string', maxLength: 60, example: 'Periféricos' },
          descricao: { type: 'string', maxLength: 500, example: 'Mouse óptico 2.4GHz' },
          qty: { type: 'integer', minimum: 0, example: 48 },
          min: { type: 'integer', minimum: 0, default: 5, example: 15 },
          price: { type: 'number', minimum: 0, example: 89.9 },
        },
      },
      Movimentacao: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          pid: { type: 'integer', description: 'ID do produto' },
          produto: { type: 'string', description: 'Nome do produto (apenas na listagem)' },
          tipo: { type: 'string', enum: ['in', 'out'], description: 'in = entrada, out = saída' },
          qty: { type: 'integer' },
          obs: { type: 'string', nullable: true, description: 'Observação' },
          date: { type: 'string', format: 'date-time' },
        },
      },
      MovimentacaoInput: {
        type: 'object', required: ['pid', 'tipo', 'qty'],
        properties: {
          pid: { type: 'integer', example: 1 },
          tipo: { type: 'string', enum: ['in', 'out'], example: 'in' },
          qty: { type: 'integer', minimum: 1, example: 10 },
          obs: { type: 'string', maxLength: 255, example: 'Compra com fornecedor X' },
        },
      },
      Config: {
        type: 'object', required: ['company', 'email'],
        properties: {
          company: { type: 'string', example: 'Nova Aurora Distribuidora' },
          cnpj: { type: 'string', example: '' },
          email: { type: 'string', example: 'contato@novaaurora.com' },
          defMin: { type: 'integer', example: 5 },
          alerts: { type: 'boolean', example: true },
        },
      },
      Dashboard: {
        type: 'object',
        properties: {
          total_produtos: { type: 'integer' },
          quantidade_total: { type: 'integer', description: 'Soma das unidades em estoque' },
          valor_total: { type: 'number', description: 'Σ quantidade × preço' },
          itens_em_estoque: { type: 'integer', description: 'Produtos com saldo > 0' },
          estoque_baixo: { type: 'integer', description: 'Produtos com 0 < saldo ≤ mínimo' },
          sem_estoque: { type: 'integer' },
          produtos_estoque_baixo: { type: 'array', items: ref('Produto'), description: 'Até 10 produtos com saldo ≤ mínimo, mais urgentes primeiro' },
          ultimas_movimentacoes: { type: 'array', items: ref('Movimentacao'), description: 'Últimas 10' },
        },
      },
      Erro: {
        type: 'object',
        properties: { erro: { type: 'string', example: 'Produto não encontrado.' }, detalhes: { type: 'array', items: { type: 'string' } } },
      },
    },
  },
};
