# StockFlow — Especificação de Design

**Data:** 2026-06-10
**Status:** Aprovado
**Tagline:** Controle de estoque e vendas, sem complicação.

---

## 1. Visão Geral

StockFlow é uma aplicação fullstack de controle de estoque e vendas, com CRUD de produtos, registro de vendas com baixa automática de estoque e relatórios mensais de receita bruta e líquida. Projeto de portfólio, com deploy real e código de qualidade profissional.

**Objetivos do projeto:**

- Demonstrar domínio de stack MERN com TypeScript de ponta a ponta
- Demonstrar modelagem de dados com integridade histórica (snapshot de preços)
- Demonstrar agregações não triviais no MongoDB (relatórios financeiros)
- Resultar em um produto navegável, com deploy público e README completo

---

## 2. Stack

| Camada | Tecnologia |
|---|---|
| Frontend | React 18 + Vite + TypeScript |
| Roteamento | React Router |
| Data fetching | TanStack Query + Axios |
| Estilo | Tailwind CSS |
| Gráficos | Recharts |
| Backend | Node.js + Express + TypeScript (tsx em dev, tsc em build) |
| Banco | MongoDB (Atlas) + Mongoose |
| Validação | Zod (schemas compartilhados, tipos via `z.infer`) |
| Auth | JWT (access token) + bcrypt |
| Testes | Jest + Supertest (backend) |
| Deploy | Vercel (client) + Render/Railway (server) + MongoDB Atlas |

---

## 3. Estrutura do Repositório

```
stockflow/
├── server/
│   ├── src/
│   │   ├── models/          # Schemas Mongoose + interfaces TS
│   │   ├── controllers/     # Camada HTTP (req/res)
│   │   ├── routes/          # Definição de rotas Express
│   │   ├── middlewares/     # auth, roles, validação Zod, handler de erros
│   │   ├── services/        # Lógica de negócio (saleService, reportService)
│   │   ├── config/          # Conexão DB, env
│   │   └── app.ts / server.ts
│   ├── tests/
│   ├── package.json
│   └── tsconfig.json
├── client/
│   ├── src/
│   │   ├── pages/           # Login, Produtos, Vendas, Dashboard
│   │   ├── components/
│   │   ├── services/        # api.ts (axios) + funções por recurso
│   │   ├── hooks/           # useProducts, useSales, useReports...
│   │   └── main.tsx
│   ├── package.json
│   └── tsconfig.json
├── shared/
│   └── src/                 # Schemas Zod e tipos compartilhados
└── README.md
```

---

## 4. Modelagem de Dados

### 4.1 User

| Campo | Tipo | Regras |
|---|---|---|
| name | string | obrigatório |
| email | string | obrigatório, único, formato e-mail |
| passwordHash | string | bcrypt, nunca retornado pela API |
| role | `"admin"` \| `"seller"` | default `"seller"` |
| createdAt / updatedAt | Date | timestamps automáticos |

### 4.2 Product

| Campo | Tipo | Regras |
|---|---|---|
| name | string | obrigatório |
| sku | string | obrigatório, único, uppercase |
| category | string | obrigatório |
| costPrice | number | ≥ 0, em centavos (int) |
| salePrice | number | ≥ 0, em centavos (int) |
| quantity | number | inteiro ≥ 0 |
| minStock | number | inteiro ≥ 0, default 0 |
| active | boolean | default true (soft delete) |
| createdAt / updatedAt | Date | timestamps |

> **Decisão:** valores monetários em **centavos (inteiros)** para evitar erros de ponto flutuante. Conversão para reais só na camada de apresentação.

> **Decisão:** exclusão de produto é **soft delete** (`active: false`), preservando integridade de vendas históricas.

### 4.3 Sale

| Campo | Tipo | Regras |
|---|---|---|
| date | Date | default now |
| items | SaleItem[] | mínimo 1 item |
| grossTotal | number | soma de qty × unitPrice (centavos) |
| netTotal | number | soma de qty × (unitPrice − unitCost) |
| userId | ObjectId → User | obrigatório |

**SaleItem (subdocumento):**

| Campo | Tipo | Regras |
|---|---|---|
| productId | ObjectId → Product | referência |
| name | string | **snapshot** no momento da venda |
| qty | number | inteiro ≥ 1 |
| unitPrice | number | **snapshot** de salePrice |
| unitCost | number | **snapshot** de costPrice |

> **Decisão central:** itens da venda guardam snapshot de nome, preço e custo. Alterações futuras no produto não corrompem relatórios históricos.

### 4.4 StockMovement

| Campo | Tipo | Regras |
|---|---|---|
| productId | ObjectId → Product | obrigatório |
| type | `"in"` \| `"out"` \| `"sale"` \| `"adjustment"` | obrigatório |
| qty | number | inteiro ≠ 0 (positivo entrada, negativo saída) |
| reason | string | opcional |
| refSaleId | ObjectId → Sale | presente quando type = "sale" |
| userId | ObjectId → User | quem executou |
| date | Date | default now |

---

## 5. Contratos de API

Base URL: `/api`. Todas as rotas (exceto `/auth/*`) exigem header `Authorization: Bearer <token>`.

### 5.1 Auth

**POST /auth/register** *(somente admin cria usuários; o primeiro admin é criado via seed)*

```json
// request
{ "name": "Ana", "email": "ana@ex.com", "password": "min8chars", "role": "seller" }
// 201
{ "id": "...", "name": "Ana", "email": "ana@ex.com", "role": "seller" }
```

**POST /auth/login**

```json
// request
{ "email": "ana@ex.com", "password": "..." }
// 200
{ "token": "jwt...", "user": { "id": "...", "name": "Ana", "role": "seller" } }
// 401 — credenciais inválidas
```

### 5.2 Products

**GET /products** — query params: `search` (nome ou SKU), `category`, `page` (default 1), `limit` (default 10, máx 50), `active` (default true)

```json
// 200
{
  "data": [ { "id": "...", "name": "...", "sku": "...", "category": "...",
              "costPrice": 1500, "salePrice": 2990, "quantity": 12, "minStock": 5, "active": true } ],
  "page": 1, "limit": 10, "total": 42, "totalPages": 5
}
```

**GET /products/:id** — 200 com produto | 404

**POST /products** *(admin)* — body validado por Zod; 201 com produto criado | 409 se SKU duplicado

**PUT /products/:id** *(admin)* — atualização parcial permitida; 200 | 404 | 409 (SKU duplicado)

**DELETE /products/:id** *(admin)* — soft delete (`active: false`); 204 | 404

**GET /products/low-stock** — produtos ativos com `quantity <= minStock`; 200 com lista

### 5.3 Stock

**POST /stock/movements** *(admin)* — entrada ou ajuste manual

```json
// request
{ "productId": "...", "type": "in", "qty": 50, "reason": "Reposição fornecedor X" }
// 201 — movimento criado e quantity do produto atualizada atomicamente
// 422 — ajuste que deixaria quantity negativa é rejeitado
```

**GET /stock/movements** — query: `productId`, `type`, `from`, `to`, `page`, `limit`; 200 paginado

### 5.4 Sales

**POST /sales**

```json
// request
{ "items": [ { "productId": "...", "qty": 2 } ] }
// 201
{ "id": "...", "date": "...", "grossTotal": 5980, "netTotal": 2980,
  "items": [ { "productId": "...", "name": "Camiseta", "qty": 2, "unitPrice": 2990, "unitCost": 1500 } ] }
// 422 — estoque insuficiente: { "error": "INSUFFICIENT_STOCK", "productId": "...", "available": 1 }
```

**Regras de negócio do POST /sales:**

1. Todos os produtos devem existir e estar ativos.
2. `qty` solicitada ≤ `quantity` disponível para **todos** os itens, senão 422 e nada é gravado.
3. Snapshot de name/unitPrice/unitCost copiado do produto no momento da venda.
4. Operação atômica (transação Mongo ou sessão): cria Sale, decrementa quantity de cada produto, cria um StockMovement type `"sale"` por item. Falhou qualquer passo → rollback total.

**GET /sales** — query: `from`, `to`, `page`, `limit`; 200 paginado, ordenado por data desc

**GET /sales/:id** — 200 | 404

### 5.5 Reports

**GET /reports/monthly?year=2026&month=6**

```json
// 200
{
  "year": 2026, "month": 6,
  "grossRevenue": 1250000,
  "netRevenue": 480000,
  "salesCount": 87,
  "itemsSold": 214,
  "topProducts": [ { "productId": "...", "name": "Camiseta", "qtySold": 40, "grossRevenue": 119600 } ],
  "dailySeries": [ { "day": 1, "grossRevenue": 45000, "netRevenue": 17000 } ]
}
```

Implementado com aggregation pipeline: `$match` por intervalo de datas → `$unwind: "$items"` → `$group` somando `qty * unitPrice` e `qty * (unitPrice - unitCost)` → `$sort`/`$limit` para top produtos. `dailySeries` alimenta o gráfico do dashboard.

**GET /reports/monthly/export?year=&month=&format=csv|pdf** — download do relatório (fase de polimento).

### 5.6 Padrão de erros

```json
{ "error": "CODIGO_DO_ERRO", "message": "Descrição legível", "details": [ ...issues Zod... ] }
```

Códigos HTTP: 400 validação, 401 não autenticado, 403 sem permissão, 404 não encontrado, 409 conflito (SKU/email duplicado), 422 regra de negócio violada, 500 erro interno (logado, mensagem genérica ao cliente).

---

## 6. Autorização (papéis)

| Ação | admin | seller |
|---|---|---|
| Login | ✅ | ✅ |
| Listar/ver produtos | ✅ | ✅ |
| Criar/editar/excluir produtos | ✅ | ❌ |
| Registrar venda | ✅ | ✅ |
| Movimentação manual de estoque | ✅ | ❌ |
| Ver relatórios | ✅ | ✅ |
| Criar usuários | ✅ | ❌ |

Middleware `requireRole("admin")` aplicado por rota.

---

## 7. Frontend — Páginas e Fluxos

| Página | Conteúdo |
|---|---|
| **Login** | Form e-mail/senha, token armazenado no client e anexado via interceptor Axios; sessão expirada redireciona ao login; erros via toast |
| **Dashboard** | Cards (receita bruta, líquida, nº vendas do mês), gráfico de linha (dailySeries), gráfico de barras (top produtos), lista de alertas de estoque baixo |
| **Produtos** | Tabela paginada com busca e filtro por categoria; modal de criar/editar; badge vermelho quando quantity ≤ minStock; botão desativar |
| **Vendas** | Tela de nova venda (busca produto, adiciona ao carrinho, mostra total em tempo real, confirma); listagem de vendas com detalhe |
| **Movimentações** *(admin)* | Form de entrada/ajuste + histórico paginado |

Convenções: valores exibidos em BRL via `Intl.NumberFormat`; TanStack Query com invalidação de cache após mutações; rotas protegidas redirecionam para /login; layout responsivo (sidebar colapsa em mobile).

---

## 8. Testes

Cobertura mínima exigida (backend):

- **Auth:** login ok, login com senha errada, rota protegida sem token.
- **Products:** criar válido, SKU duplicado → 409, seller tentando criar → 403, paginação e busca.
- **Sales (crítico):** venda ok decrementa estoque e cria movimentos; venda com estoque insuficiente → 422 e nenhum efeito colateral; snapshot de preço preservado após alterar produto.
- **Reports:** receita bruta/líquida corretas para massa de dados conhecida; mês sem vendas retorna zeros.

Banco de testes: mongodb-memory-server.

---

## 9. Fases e Critérios de Aceite

### Fase 1 — Setup e modelagem
Monorepo criado, TS configurado nos três pacotes, conexão Mongo ok, models definidos com interfaces, ESLint + Prettier, script de seed (admin + produtos de exemplo).
✅ *Aceite:* `npm run dev` sobe server e client; seed popula o banco.

### Fase 2 — Backend core (auth + produtos)
Auth JWT completo, middleware de roles, CRUD de produtos com Zod, paginação/busca, handler central de erros, testes de auth e products passando.
✅ *Aceite:* todos os endpoints 5.1, 5.2 funcionando conforme contrato; testes verdes.

### Fase 3 — Vendas e estoque
POST /sales com transação atômica e snapshots, movimentações manuais, low-stock endpoint, testes críticos de venda passando.
✅ *Aceite:* venda com estoque insuficiente não altera nada; estoque bate com movimentos.

### Fase 4 — Relatórios
Aggregation do relatório mensal com dailySeries e topProducts, testes com massa conhecida.
✅ *Aceite:* valores de receita bruta/líquida conferem com cálculo manual da massa de teste.

### Fase 5 — Frontend
Todas as páginas da seção 7 funcionais contra a API real.
✅ *Aceite:* fluxo completo na interface: login → cadastrar produto → vender → ver relatório no dashboard.

### Fase 6 — Polimento
Exportação CSV/PDF, alertas de estoque no dashboard, responsividade revisada, estados de loading/empty/error em todas as telas.
✅ *Aceite:* uso confortável em mobile; relatório exportado abre corretamente.

### Fase 7 — Deploy e portfólio
Deploy dos três serviços, variáveis de ambiente documentadas, README com: descrição, screenshots/GIF, diagrama de arquitetura, decisões técnicas (centavos, snapshot, soft delete, transações), instruções de rodar local, link do deploy e credenciais de demonstração (usuário demo read-mostly).
✅ *Aceite:* qualquer pessoa acessa o link, loga com a conta demo e navega pelo app.

---

## 10. Fora de Escopo (v1)

- Código de barras (candidato a v2)
- Múltiplas lojas/filiais
- Refresh token / OAuth
- Notificações por e-mail
- Controle de fornecedores e ordens de compra

---

## 11. Riscos e Mitigações

| Risco | Mitigação |
|---|---|
| Transações exigem replica set no Mongo | Atlas free tier já é replica set; em dev local, usar Atlas ou mongodb-memory-server com replSet |
| Float em dinheiro | Centavos inteiros em todo o sistema |
| Relatório lento com muitas vendas | Índice em `Sale.date`; pipeline com `$match` primeiro |
| Cold start no Render free | Mencionar no README; opcional cron de ping |
