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
- **RF01:** Autenticação na tela de Login.
- **RF02:** CRUD completo de produtos.
- **RF03:** Registro de movimentações de Entrada e Saída.
- **RF04:** Atualização automática do saldo do produto.
- **RF05:** Bloqueio de saídas maiores que o saldo disponível.
- **RF06:** Dashboard com indicadores operacionais e gráfico de 7 dias.
- **RF07:** Relatórios históricos com exportação e cópia CSV.
- **RF08:** Alertas automáticos via Webhook (n8n) para estoque mínimo.
- **RF09:** Consultas inteligentes via Assistente e endpoint de contexto para IA.
