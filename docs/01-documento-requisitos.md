# Documento de Requisitos – SmartStock

## 1. Objetivo do Sistema
Desenvolver uma plataforma web inteligente para gerenciamento de estoque que centralize o cadastro de produtos, controle de movimentações (entradas e saídas), monitoramento de níveis mínimos e geração de alertas automáticos com apoio de Inteligência Artificial.

## 2. Problema Resolvido
Pequenas e médias empresas sofrem com rupturas de estoque e falhas humanas causadas pelo controle manual em planilhas. O SmartStock automatiza o saldo em tempo real e o aviso de reposição.

## 3. Público-Alvo
- Gestores de estoque e almoxarifado;
- Pequenos e médios varejistas e distribuidores;
- Analistas de compras e operações.

## 4. Requisitos Funcionais (RF)
- **RF01:** Disponibilizar autenticação pela tela de Login. O uso real depende da configuração do projeto Supabase no ambiente de execução.
- **RF02:** Permitir CRUD completo de produtos.
- **RF03:** Permitir registrar entradas e saídas de estoque.
- **RF04:** Atualizar o saldo automaticamente após cada movimentação.
- **RF05:** Recusar saídas maiores que o saldo disponível.
- **RF06:** Exibir indicadores operacionais no dashboard.
- **RF07:** Disponibilizar relatórios históricos e exportação/cópia CSV.
- **RF08:** Enviar alerta via webhook n8n quando o saldo atingir o mínimo, se o webhook estiver configurado.
- **RF09:** Disponibilizar um endpoint de contexto de estoque para integração com agente externo. A existência do endpoint não significa que um agente de IA esteja conectado.

## 5. Requisitos não funcionais
- **RNF01:** Separar a interface web, a API REST e o banco relacional.
- **RNF02:** Trocar dados entre o front-end e a API em JSON sobre HTTP.
- **RNF03:** Validar entradas e preservar saldo não negativo no serviço e no banco.
- **RNF04:** Disponibilizar contrato da API em OpenAPI/Swagger.
- **RNF05:** Não versionar credenciais de banco, autenticação ou serviços externos.

## 6. Escopo demonstrável

O repositório implementa operações de produtos, movimentações, dashboard, configurações, relatórios, API Swagger e modo demonstrativo com `localStorage`. A integração persistente só pode ser demonstrada com PostgreSQL configurado e front-end conectado à API. Autenticação e integrações externas precisam ter as credenciais/serviços do ambiente de entrega configurados para serem comprovadas. Consulte o [roteiro de evidências](entregas-aulas-6-8.md).
