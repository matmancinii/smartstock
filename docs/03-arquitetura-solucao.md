# Arquitetura da Solução – SmartStock

```mermaid
flowchart LR
    U[👤 Usuário] <-->|HTTP / Interface Web| FE[💻 Front-end<br/>HTML / CSS / JS]
    FE <-->|REST API / JSON| API[⚙️ Back-end API<br/>Node.js + Express]
    API <-->|SQL Queries| DB[(🗄️ Banco de Dados<br/>PostgreSQL)]
    
    API -->|Webhook POST<br/>Estoque Crítico| N8N[🔄 n8n<br/>Orquestrador]
    N8N -->|Notificação| EMAIL[📧 E-mail / WhatsApp<br/>Alerta de Reposição]
    
    FE -->|Pergunta em<br/>Linguagem Natural| N8N
    N8N <-->|Tool Calling| IA[🤖 Agente de IA<br/>LLM]
    IA -->|GET /api/ia/contexto-estoque| API
```
