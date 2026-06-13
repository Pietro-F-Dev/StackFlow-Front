import { http, HttpResponse } from "msw";
import { products, sales, stockMovements, users, nextId } from "./db";
import type { Product } from "@/schemas/product";
import type { Sale, SaleItem } from "@/schemas/sale";
import type { StockMovement } from "@/schemas/stock";

const API = "/api";

const requireAuth = (req: Request) => {
  const auth = req.headers.get("Authorization");
  if (!auth?.startsWith("Bearer ")) return null;
  const token = auth.slice(7);
  const userId = token.replace("mock-token-", "");
  return users.find((u) => u.id === userId) ?? null;
};

const unauth = () =>
  HttpResponse.json({ error: "UNAUTHORIZED", message: "Token ausente ou inválido" }, { status: 401 });

const forbidden = () =>
  HttpResponse.json({ error: "FORBIDDEN", message: "Acesso negado" }, { status: 403 });

const notFound = (message = "Recurso não encontrado") =>
  HttpResponse.json({ error: "NOT_FOUND", message }, { status: 404 });

export const handlers = [
  // ─── Auth ─────────────────────────────────────────────
  http.post(`${API}/auth/login`, async ({ request }) => {
    const body = (await request.json()) as { email: string; password: string };
    const user = users.find((u) => u.email === body.email && u.password === body.password);
    if (!user) {
      return HttpResponse.json(
        { error: "INVALID_CREDENTIALS", message: "E-mail ou senha incorretos" },
        { status: 401 },
      );
    }
    const { password: _password, ...safeUser } = user;
    return HttpResponse.json({
      token: `mock-token-${user.id}`,
      user: safeUser,
    });
  }),

  // ─── Products ─────────────────────────────────────────
  http.get(`${API}/products`, ({ request }) => {
    if (!requireAuth(request)) return unauth();
    const url = new URL(request.url);
    const search = url.searchParams.get("search")?.toLowerCase() ?? "";
    const category = url.searchParams.get("category") ?? "";
    const active = url.searchParams.get("active") !== "false";
    const page = Math.max(1, Number(url.searchParams.get("page") ?? 1));
    const limit = Math.min(50, Number(url.searchParams.get("limit") ?? 10));

    let filtered = products.filter((p) => p.active === active);
    if (search) {
      filtered = filtered.filter(
        (p) => p.name.toLowerCase().includes(search) || p.sku.toLowerCase().includes(search),
      );
    }
    if (category) filtered = filtered.filter((p) => p.category === category);

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const data = filtered.slice((page - 1) * limit, page * limit);

    return HttpResponse.json({ data, page, limit, total, totalPages });
  }),

  http.get(`${API}/products/low-stock`, ({ request }) => {
    if (!requireAuth(request)) return unauth();
    const low = products.filter((p) => p.active && p.quantity <= p.minStock);
    return HttpResponse.json({ data: low });
  }),

  http.get(`${API}/products/:id`, ({ request, params }) => {
    if (!requireAuth(request)) return unauth();
    const p = products.find((x) => x.id === params.id);
    return p ? HttpResponse.json(p) : notFound("Produto não encontrado");
  }),

  http.post(`${API}/products`, async ({ request }) => {
    const user = requireAuth(request);
    if (!user) return unauth();
    if (user.role !== "admin") return forbidden();
    const body = (await request.json()) as Omit<Product, "id" | "active" | "createdAt" | "updatedAt">;
    if (products.some((p) => p.sku === body.sku.toUpperCase())) {
      return HttpResponse.json(
        { error: "DUPLICATE_SKU", message: "SKU já existe" },
        { status: 409 },
      );
    }
    const now = new Date().toISOString();
    const created: Product = {
      ...body,
      id: nextId("p"),
      sku: body.sku.toUpperCase(),
      active: true,
      createdAt: now,
      updatedAt: now,
    };
    products.push(created);
    return HttpResponse.json(created, { status: 201 });
  }),

  http.put(`${API}/products/:id`, async ({ request, params }) => {
    const user = requireAuth(request);
    if (!user) return unauth();
    if (user.role !== "admin") return forbidden();
    const idx = products.findIndex((p) => p.id === params.id);
    if (idx === -1) return notFound("Produto não encontrado");
    const body = (await request.json()) as Partial<Product>;
    if (body.sku && products.some((p) => p.sku === body.sku!.toUpperCase() && p.id !== params.id)) {
      return HttpResponse.json(
        { error: "DUPLICATE_SKU", message: "SKU já existe" },
        { status: 409 },
      );
    }
    products[idx] = {
      ...products[idx],
      ...body,
      sku: body.sku ? body.sku.toUpperCase() : products[idx].sku,
      updatedAt: new Date().toISOString(),
    };
    return HttpResponse.json(products[idx]);
  }),

  http.delete(`${API}/products/:id`, ({ request, params }) => {
    const user = requireAuth(request);
    if (!user) return unauth();
    if (user.role !== "admin") return forbidden();
    const idx = products.findIndex((p) => p.id === params.id);
    if (idx === -1) return notFound("Produto não encontrado");
    products[idx].active = false;
    return new HttpResponse(null, { status: 204 });
  }),

  // ─── Stock ────────────────────────────────────────────
  http.get(`${API}/stock/movements`, ({ request }) => {
    if (!requireAuth(request)) return unauth();
    const url = new URL(request.url);
    const productId = url.searchParams.get("productId");
    const type = url.searchParams.get("type");
    const page = Math.max(1, Number(url.searchParams.get("page") ?? 1));
    const limit = Math.min(50, Number(url.searchParams.get("limit") ?? 20));

    let filtered = [...stockMovements].sort((a, b) => b.date.localeCompare(a.date));
    if (productId) filtered = filtered.filter((m) => m.productId === productId);
    if (type) filtered = filtered.filter((m) => m.type === type);

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const data = filtered.slice((page - 1) * limit, page * limit);
    return HttpResponse.json({ data, page, limit, total, totalPages });
  }),

  http.post(`${API}/stock/movements`, async ({ request }) => {
    const user = requireAuth(request);
    if (!user) return unauth();
    if (user.role !== "admin") return forbidden();
    const body = (await request.json()) as {
      productId: string;
      type: "in" | "adjustment";
      qty: number;
      reason?: string;
    };
    const product = products.find((p) => p.id === body.productId);
    if (!product) return notFound("Produto não encontrado");
    const newQty = product.quantity + body.qty;
    if (newQty < 0) {
      return HttpResponse.json(
        { error: "NEGATIVE_STOCK", message: "Ajuste deixaria estoque negativo" },
        { status: 422 },
      );
    }
    product.quantity = newQty;
    const movement: StockMovement = {
      id: nextId("m"),
      productId: product.id,
      productName: product.name,
      type: body.type,
      qty: body.qty,
      reason: body.reason,
      userId: user.id,
      date: new Date().toISOString(),
    };
    stockMovements.push(movement);
    return HttpResponse.json(movement, { status: 201 });
  }),

  // ─── Sales ────────────────────────────────────────────
  http.get(`${API}/sales`, ({ request }) => {
    if (!requireAuth(request)) return unauth();
    const url = new URL(request.url);
    const page = Math.max(1, Number(url.searchParams.get("page") ?? 1));
    const limit = Math.min(500, Number(url.searchParams.get("limit") ?? 10));
    const from = url.searchParams.get("from");
    const to = url.searchParams.get("to");

    let filtered = [...sales];
    if (from) {
      const fromTs = new Date(from + "T00:00:00").getTime();
      filtered = filtered.filter((s) => new Date(s.date).getTime() >= fromTs);
    }
    if (to) {
      const toTs = new Date(to + "T23:59:59").getTime();
      filtered = filtered.filter((s) => new Date(s.date).getTime() <= toTs);
    }
    const sorted = filtered.sort((a, b) => b.date.localeCompare(a.date));
    const total = sorted.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const data = sorted.slice((page - 1) * limit, page * limit);
    return HttpResponse.json({ data, page, limit, total, totalPages });
  }),

  http.get(`${API}/sales/:id`, ({ request, params }) => {
    if (!requireAuth(request)) return unauth();
    const sale = sales.find((s) => s.id === params.id);
    return sale ? HttpResponse.json(sale) : notFound("Venda não encontrada");
  }),

  http.post(`${API}/sales`, async ({ request }) => {
    const user = requireAuth(request);
    if (!user) return unauth();
    const body = (await request.json()) as {
      items: { productId: string; qty: number }[];
      discountCents?: number;
      taxCents?: number;
      shippingCents?: number;
      notes?: string;
    };
    if (!body.items?.length) {
      return HttpResponse.json(
        { error: "VALIDATION", message: "Itens obrigatórios" },
        { status: 400 },
      );
    }
    const items: SaleItem[] = [];
    for (const item of body.items) {
      const p = products.find((x) => x.id === item.productId && x.active);
      if (!p) {
        return HttpResponse.json(
          { error: "PRODUCT_NOT_FOUND", message: "Produto não encontrado", productId: item.productId },
          { status: 404 },
        );
      }
      if (item.qty > p.quantity) {
        return HttpResponse.json(
          {
            error: "INSUFFICIENT_STOCK",
            message: "Estoque insuficiente",
            productId: p.id,
            available: p.quantity,
          },
          { status: 422 },
        );
      }
      items.push({
        productId: p.id,
        name: p.name,
        qty: item.qty,
        unitPrice: p.salePrice,
        unitCost: p.costPrice,
      });
    }
    // Apply changes
    const grossTotal = items.reduce((s, i) => s + i.qty * i.unitPrice, 0);
    const netTotal = items.reduce((s, i) => s + i.qty * (i.unitPrice - i.unitCost), 0);
    const discountCents = Math.min(grossTotal, Math.max(0, body.discountCents ?? 0));
    const taxCents = Math.max(0, body.taxCents ?? 0);
    const shippingCents = Math.max(0, body.shippingCents ?? 0);
    const totalPaid = Math.max(0, grossTotal - discountCents + taxCents + shippingCents);
    const sale: Sale = {
      id: nextId("s"),
      date: new Date().toISOString(),
      items,
      grossTotal,
      netTotal: netTotal - discountCents,
      discountCents,
      taxCents,
      shippingCents,
      totalPaid,
      notes: body.notes?.trim() || undefined,
      userId: user.id,
    };
    for (const item of items) {
      const p = products.find((x) => x.id === item.productId)!;
      p.quantity -= item.qty;
      stockMovements.push({
        id: nextId("m"),
        productId: p.id,
        productName: p.name,
        type: "sale",
        qty: -item.qty,
        refSaleId: sale.id,
        userId: user.id,
        date: sale.date,
      });
    }
    sales.push(sale);
    return HttpResponse.json(sale, { status: 201 });
  }),

  // ─── Reports ──────────────────────────────────────────
  http.get(`${API}/reports/monthly`, ({ request }) => {
    if (!requireAuth(request)) return unauth();
    const url = new URL(request.url);
    const year = Number(url.searchParams.get("year") ?? new Date().getFullYear());
    const month = Number(url.searchParams.get("month") ?? new Date().getMonth() + 1);

    const filtered = sales.filter((s) => {
      const d = new Date(s.date);
      return d.getFullYear() === year && d.getMonth() + 1 === month;
    });

    const grossRevenue = filtered.reduce((s, x) => s + x.grossTotal, 0);
    const netRevenue = filtered.reduce((s, x) => s + x.netTotal, 0);
    const itemsSold = filtered.reduce(
      (s, x) => s + x.items.reduce((ss, i) => ss + i.qty, 0),
      0,
    );

    const byProduct = new Map<string, { name: string; qty: number; gross: number }>();
    filtered.forEach((s) =>
      s.items.forEach((i) => {
        const cur = byProduct.get(i.productId) ?? { name: i.name, qty: 0, gross: 0 };
        cur.qty += i.qty;
        cur.gross += i.qty * i.unitPrice;
        byProduct.set(i.productId, cur);
      }),
    );
    const topProducts = [...byProduct.entries()]
      .map(([productId, v]) => ({
        productId,
        name: v.name,
        qtySold: v.qty,
        grossRevenue: v.gross,
      }))
      .sort((a, b) => b.grossRevenue - a.grossRevenue)
      .slice(0, 5);

    const daysInMonth = new Date(year, month, 0).getDate();
    const dailySeries = Array.from({ length: daysInMonth }, (_, i) => {
      const day = i + 1;
      const daySales = filtered.filter((s) => new Date(s.date).getDate() === day);
      return {
        day,
        grossRevenue: daySales.reduce((s, x) => s + x.grossTotal, 0),
        netRevenue: daySales.reduce((s, x) => s + x.netTotal, 0),
      };
    });

    return HttpResponse.json({
      year,
      month,
      grossRevenue,
      netRevenue,
      salesCount: filtered.length,
      itemsSold,
      topProducts,
      dailySeries,
    });
  }),
];
