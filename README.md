# StockFlow

Sistema de gestão de estoque e vendas para pequenos negócios.
Frontend em React + TypeScript + Vite.

> Este repositório contém apenas o **frontend**. O backend (Node.js / Express / MongoDB) vive em outro repositório.

---

## Stack

- **React 19** + **TypeScript** + **Vite 8**
- **Tailwind CSS 4** + **Radix UI** + componentes estilo shadcn
- **React Router 7** para rotas SPA
- **TanStack Query 5** para data fetching e cache
- **React Hook Form** + **Zod** para forms e validação
- **Framer Motion** para animações
- **Recharts** para gráficos
- **MSW** (Mock Service Worker) para dev offline

## Features

- Dashboard com KPIs, série diária, donut por categoria, heatmap de vendas e modo apresentação fullscreen
- CRUD de produtos com importação em lote via CSV e edição inline de estoque
- Registro de vendas com leitor de SKU por câmera (BarcodeDetector API), carrinho dinâmico e recibo imprimível em PDF
- Cancelamento de vendas com restituição automática de estoque
- Movimentações de estoque (entradas, saídas, ajustes, vendas, retornos)
- Sistema de conquistas com persistência local e confetti em milestones
- 10 paletas de cor de destaque, tema claro/escuro com transição radial (View Transitions API), command palette (`Ctrl+K`)
- PWA instalável (iOS, Android, desktop)
- Notificações de estoque baixo e atualizações ao vivo no Dashboard
- Multi-perfil (admin / vendedor) com persistência de avatar em base64

## Rodando localmente

Pré-requisitos: Node 20+.

```bash
npm install
npm run dev
```

A aplicação sobe em `http://localhost:5173`.

### Variáveis de ambiente

Crie um `.env.local` com:

```env
VITE_API_BASE_URL=http://localhost:3000/api   # URL do backend
VITE_USE_MOCKS=false                          # true → ativa MSW para dev offline
```

## Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` | Inicia o dev server com HMR |
| `npm run build` | Type-check + bundle de produção em `dist/` |
| `npm run lint` | Roda ESLint |
| `npm run preview` | Pré-visualiza o build de produção |

## Testes unitários (utilitários puros)

Algumas funções puras (parser CSV, lógica de saudação, janela do easter egg) têm testes em `scripts/`:

```bash
node scripts/test-csv.mjs
node scripts/test-final-phase.mjs
```

## Deploy (Vercel)

1. Conecte o repositório no painel da Vercel.
2. Configure a variável `VITE_API_BASE_URL` apontando para o backend em produção.
3. O `vercel.json` já cuida do rewrite de SPA e do cache imutável dos assets.

Garanta que o domínio do front esteja liberado no CORS do backend.

## Estrutura

```
src/
├── components/      # UI primitives + componentes reutilizáveis
├── hooks/           # Hooks customizados (auth, achievements, notifications, etc.)
├── lib/             # Utilitários puros (format, csv, image, confetti, sound)
├── mocks/           # Handlers do MSW para dev offline
├── pages/           # Páginas roteadas
│   ├── dashboard/   # Sub-componentes do Dashboard
│   ├── products/    # Sub-componentes de Produtos
│   ├── sales/       # Sub-componentes de Vendas
│   └── settings/    # Sub-componentes de Configurações
├── schemas/         # Schemas Zod das entidades
├── services/        # Cliente HTTP + chamadas tipadas
└── main.tsx         # Entry point
```

## Licença

Projeto pessoal de portfolio. Sem licença pública.
