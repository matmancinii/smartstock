const json = schema => ({ required: true, content: { 'application/json': { schema } } });
const obj = properties => ({ type: 'object', properties });
const query = nomes => nomes.map(name => ({ name, in: 'query', schema: { type: 'string' } }));
const idPath = [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }];
const ok = description => ({ 200: { description } });
const produto = obj({ nome: { type: 'string', example: 'Cabo HDMI 2m' }, categoria: { type: 'string', example: 'Informática' },
  descricao: { type: 'string' }, quantidade: { type: 'integer' }, estoque_minimo: { type: 'integer' }, preco: { type: 'number' } });

module.exports = {
  openapi: '3.0.3',
  info: { title: 'SmartStock API', version: '1.0.0', description: 'API REST de gestão de estoque (produtos, movimentações, dashboard e IA).' },
  // URL relativa faz o Swagger usar o mesmo host local ou público da API.
  servers: [{ url: '/', description: 'Servidor atual' }],
  paths: {
    '/api/auth/login': { post: { tags: ['Auth'], summary: 'Login demonstrativo',
      requestBody: json(obj({ email: { type: 'string', example: 'admin@smartstock.com' }, senha: { type: 'string', example: '123456' } })),
      responses: { ...ok('Autenticado'), 401: { description: 'Credenciais inválidas' } } } },
    '/api/produtos': {
      get: { tags: ['Produtos'], summary: 'Listar e pesquisar produtos (paginado)', parameters: query(['q', 'categoria', 'baixo', 'page', 'limit']), responses: ok('Lista paginada') },
      post: { tags: ['Produtos'], summary: 'Cadastrar produto', requestBody: json(produto), responses: { 201: { description: 'Criado' }, 400: { description: 'Dados inválidos' } } } },
    '/api/produtos/categorias': { get: { tags: ['Produtos'], summary: 'Listar categorias', responses: ok('Categorias') } },
    '/api/produtos/{id}': {
      get: { tags: ['Produtos'], summary: 'Obter produto', parameters: idPath, responses: { ...ok('Produto'), 404: { description: 'Não encontrado' } } },
      put: { tags: ['Produtos'], summary: 'Atualizar produto (o saldo só muda por movimentação)', parameters: idPath, requestBody: json(produto), responses: { ...ok('Atualizado'), 404: { description: 'Não encontrado' } } },
      delete: { tags: ['Produtos'], summary: 'Excluir produto', parameters: idPath, responses: { 204: { description: 'Excluído' }, 404: { description: 'Não encontrado' } } } },
    '/api/movimentacoes': {
      get: { tags: ['Movimentações'], summary: 'Histórico de movimentações', parameters: query(['tipo', 'produto_id', 'limit']), responses: ok('Histórico') },
      post: { tags: ['Movimentações'], summary: 'Registrar entrada ou saída e atualizar o saldo',
        requestBody: json(obj({ produto_id: { type: 'integer' }, tipo: { type: 'string', enum: ['ENTRADA', 'SAIDA'] }, quantidade: { type: 'integer' }, observacao: { type: 'string' } })),
        responses: { 201: { description: 'Registrada' }, 400: { description: 'Dados inválidos' }, 404: { description: 'Produto não encontrado' }, 409: { description: 'Saldo insuficiente' } } } },
    '/api/dashboard': { get: { tags: ['Dashboard'], summary: 'Indicadores do painel', responses: ok('Totais, estoque baixo e últimas movimentações') } },
    '/api/relatorios/resumo': { get: { tags: ['Relatórios'], summary: 'Resumo por categoria', responses: ok('Resumo') } },
    '/api/ia/perguntar': { post: { tags: ['IA'], summary: 'Pergunta em linguagem natural (N8N ou modo local)',
      requestBody: json(obj({ pergunta: { type: 'string', example: 'Quais produtos estão com estoque baixo?' } })), responses: ok('Resposta') } }
  }
};
