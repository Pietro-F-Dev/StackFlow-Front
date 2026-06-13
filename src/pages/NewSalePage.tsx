import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  LayoutGrid,
  List,
  Minus,
  Percent,
  Plus,
  Receipt,
  ScanBarcode,
  Search,
  ShoppingCart,
  Sparkles,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MoneyInput } from "@/components/ui/money-input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductThumb } from "@/components/ProductThumb";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import { FlyingMark } from "@/components/FlyingMark";
import { SkuScannerDialog } from "@/components/SkuScannerDialog";
import { SaleConfirmationDialog } from "@/pages/sales/SaleConfirmationDialog";
import { useProductsList } from "@/hooks/useProducts";
import { useCreateSale } from "@/hooks/useSales";
import { useMonthlyReport } from "@/hooks/useReports";
import { listProducts } from "@/services/products";
import { formatCents } from "@/lib/format";
import { sound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import type { Product } from "@/schemas/product";

interface CartItem {
  product: Product;
  qty: number;
}

interface Fly {
  id: number;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
}

type ViewMode = "list" | "grid";

const VIEW_KEY = "stockflow.newSale.view";

export default function NewSalePage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [discountReais, setDiscountReais] = useState(0);
  const [taxCents, setTaxCents] = useState(0);
  const [shippingCents, setShippingCents] = useState(0);
  const [notes, setNotes] = useState("");
  const [view, setView] = useState<ViewMode>(() => {
    return (localStorage.getItem(VIEW_KEY) as ViewMode) || "list";
  });
  const [pulseCart, setPulseCart] = useState(0);
  const [flies, setFlies] = useState<Fly[]>([]);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [confirmation, setConfirmation] = useState<{
    grossTotal: number;
    itemCount: number;
  } | null>(null);

  const searchRef = useRef<HTMLInputElement>(null);
  const cartIconRef = useRef<HTMLDivElement>(null);
  const flyIdRef = useRef(0);

  const now = new Date();
  const { data, isLoading } = useProductsList({ search, page: 1, limit: 20 });
  const { data: report } = useMonthlyReport(now.getFullYear(), now.getMonth() + 1);
  const createMut = useCreateSale();

  useEffect(() => {
    localStorage.setItem(VIEW_KEY, view);
  }, [view]);

  const launchFly = (originEl: HTMLElement | null) => {
    if (!originEl || !cartIconRef.current) return;
    const from = originEl.getBoundingClientRect();
    const to = cartIconRef.current.getBoundingClientRect();
    const id = ++flyIdRef.current;
    const fly: Fly = {
      id,
      fromX: from.left + from.width / 2 - 18,
      fromY: from.top + from.height / 2 - 18,
      toX: to.left + to.width / 2 - 18,
      toY: to.top + to.height / 2 - 18,
    };
    setFlies((prev) => [...prev, fly]);
    setTimeout(() => setFlies((prev) => prev.filter((f) => f.id !== id)), 800);
  };

  const addToCart = (product: Product, originEl?: HTMLElement | null) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        if (existing.qty + 1 > product.quantity) {
          toast.warning(`Estoque insuficiente (máx. ${product.quantity})`);
          return prev;
        }
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i,
        );
      }
      if (product.quantity < 1) {
        toast.warning("Sem estoque disponível");
        return prev;
      }
      return [...prev, { product, qty: 1 }];
    });
    setPulseCart((p) => p + 1);
    sound.add();
    if (originEl) launchFly(originEl);
  };

  const changeQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => {
          if (i.product.id !== productId) return i;
          const next = i.qty + delta;
          if (next > i.product.quantity) {
            toast.warning(`Estoque máx.: ${i.product.quantity}`);
            return i;
          }
          return { ...i, qty: next };
        })
        .filter((i) => i.qty > 0),
    );
  };

  const removeItem = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const totals = useMemo(() => {
    const gross = cart.reduce((s, i) => s + i.qty * i.product.salePrice, 0);
    const net = cart.reduce(
      (s, i) => s + i.qty * (i.product.salePrice - i.product.costPrice),
      0,
    );
    const qty = cart.reduce((s, i) => s + i.qty, 0);
    const discountCents = Math.min(gross, Math.max(0, discountReais * 100));
    const total = Math.max(0, gross - discountCents + taxCents + shippingCents);
    return { gross, net, qty, discountCents, total };
  }, [cart, discountReais, taxCents, shippingCents]);

  const products = useMemo(() => data?.data ?? [], [data]);

  const topProducts = useMemo(() => {
    if (!report) return [];
    const ids = new Set(report.topProducts.slice(0, 5).map((t) => t.productId));
    return products.filter((p) => ids.has(p.id) && p.quantity > 0);
  }, [report, products]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      if (e.key === "/" && !isTyping) {
        e.preventDefault();
        searchRef.current?.focus();
        return;
      }
      if (e.key === "Escape") {
        if (search) {
          setSearch("");
          (e.target as HTMLElement | null)?.blur?.();
        }
        return;
      }
      if (e.key === "Enter" && target === searchRef.current) {
        const first = products[0];
        if (first && first.quantity > 0) {
          e.preventDefault();
          addToCart(first);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products, search]);

  const handleScannedCode = async (code: string) => {
    try {
      const result = await listProducts({ search: code, limit: 5, page: 1 });
      const exact = result.data.find((p) => p.sku.toLowerCase() === code.toLowerCase());
      const match = exact ?? result.data[0];
      if (match) {
        addToCart(match);
        toast.success(`Adicionado: ${match.name}`);
      } else {
        setSearch(code);
        toast.warning(`Nenhum produto com SKU "${code}"`);
        setScannerOpen(false);
      }
    } catch {
      toast.error("Erro ao buscar produto");
    }
  };

  const confirmSale = async () => {
    if (cart.length === 0) return;
    try {
      const sale = await createMut.mutateAsync({
        items: cart.map((i) => ({ productId: i.product.id, qty: i.qty })),
        discountCents: totals.discountCents || undefined,
        taxCents: taxCents || undefined,
        shippingCents: shippingCents || undefined,
        notes: notes.trim() || undefined,
      });
      const itemCount = cart.reduce((s, i) => s + i.qty, 0);
      toast.success(`Venda registrada — ${formatCents(sale.totalPaid)}`);
      setCart([]);
      setDiscountReais(0);
      setTaxCents(0);
      setShippingCents(0);
      setNotes("");
      setConfirmation({ grossTotal: sale.totalPaid, itemCount });
    } catch (err: unknown) {
      const resp = (err as { response?: { data?: { error?: string; message?: string; available?: number } } })
        ?.response?.data;
      if (resp?.error === "INSUFFICIENT_STOCK") {
        toast.error(`Estoque insuficiente (disponível: ${resp.available})`);
      } else {
        toast.error(resp?.message ?? "Erro ao registrar venda");
      }
      sound.error();
    }
  };

  return (
    <div className="space-y-6">
      <FlyingMark flies={flies} />

      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Nova venda</h1>
          <p className="text-sm text-muted-foreground">
            Adicione produtos ao carrinho e confirme.{" "}
            <span className="hidden sm:inline">
              <kbd className="px-1.5 py-0.5 text-xs rounded border bg-muted font-mono">/</kbd>{" "}
              busca,{" "}
              <kbd className="px-1.5 py-0.5 text-xs rounded border bg-muted font-mono">Enter</kbd>{" "}
              adiciona,{" "}
              <kbd className="px-1.5 py-0.5 text-xs rounded border bg-muted font-mono">Esc</kbd>{" "}
              limpa.
            </span>
          </p>
        </div>
        <div className="flex items-center gap-1 rounded-md border bg-card p-1">
          <Button
            size="sm"
            variant={view === "list" ? "secondary" : "ghost"}
            className="h-7 px-2"
            onClick={() => setView("list")}
            aria-label="Visualização em lista"
          >
            <List className="size-4" />
          </Button>
          <Button
            size="sm"
            variant={view === "grid" ? "secondary" : "ghost"}
            className="h-7 px-2"
            onClick={() => setView("grid")}
            aria-label="Visualização em cards"
          >
            <LayoutGrid className="size-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6">
        <div className="space-y-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                ref={searchRef}
                placeholder="Buscar por nome ou SKU"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-9"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label="Limpar busca"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() => setScannerOpen(true)}
              aria-label="Escanear código"
              title="Escanear código de barras"
            >
              <ScanBarcode className="size-4" />
              <span className="hidden sm:inline">Escanear</span>
            </Button>
          </div>

          {topProducts.length > 0 && !search && (
            <div>
              <div className="flex items-center gap-2 mb-2 text-xs font-medium text-muted-foreground">
                <Sparkles className="size-3.5 text-amber-500" />
                Mais vendidos este mês
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
                {topProducts.map((p) => (
                  <motion.button
                    key={p.id}
                    type="button"
                    onClick={(e) => addToCart(p, e.currentTarget)}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    className="shrink-0 w-40 rounded-lg border bg-card p-3 text-left hover:border-brand/40 hover:shadow-sm transition-all"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <ProductThumb name={p.name} size="sm" />
                      <Plus className="size-3.5 text-brand ml-auto" />
                    </div>
                    <div className="text-sm font-medium truncate">{p.name}</div>
                    <div className="text-xs text-muted-foreground tabular-nums">
                      {formatCents(p.salePrice)}
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {view === "list" ? (
            <motion.div
              layout
              className="rounded-lg border bg-card divide-y"
            >
              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="p-4 flex items-center gap-3">
                    <Skeleton className="size-10 rounded-md" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-2/3" />
                      <Skeleton className="h-3 w-1/3" />
                    </div>
                  </div>
                ))
              ) : products.length === 0 ? (
                <div className="p-8 text-center text-sm text-muted-foreground">
                  Nenhum produto encontrado.
                </div>
              ) : (
                products.map((p, idx) => (
                  <motion.button
                    key={p.id}
                    type="button"
                    onClick={(e) => addToCart(p, e.currentTarget)}
                    disabled={p.quantity === 0}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, delay: Math.min(idx * 0.015, 0.2) }}
                    className="w-full text-left p-4 hover:bg-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3"
                  >
                    <ProductThumb name={p.name} seed={p.sku} />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{p.name}</div>
                      <div className="text-xs text-muted-foreground font-mono">{p.sku}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium tabular-nums">{formatCents(p.salePrice)}</div>
                      <div className="text-xs">
                        {p.quantity === 0 ? (
                          <Badge variant="destructive">Sem estoque</Badge>
                        ) : (
                          <span className="text-muted-foreground">{p.quantity} em estoque</span>
                        )}
                      </div>
                    </div>
                  </motion.button>
                ))
              )}
            </motion.div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {isLoading
                ? Array.from({ length: 6 }).map((_, i) => (
                    <Skeleton key={i} className="h-40 rounded-lg" />
                  ))
                : products.length === 0
                  ? (
                    <div className="col-span-full p-8 text-center text-sm text-muted-foreground rounded-lg border bg-card">
                      Nenhum produto encontrado.
                    </div>
                  )
                  : products.map((p, idx) => (
                      <motion.button
                        key={p.id}
                        type="button"
                        onClick={(e) => addToCart(p, e.currentTarget)}
                        disabled={p.quantity === 0}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, delay: Math.min(idx * 0.025, 0.25) }}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.97 }}
                        className="group rounded-lg border bg-card p-3 text-left hover:border-brand/40 hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed flex flex-col gap-2"
                      >
                        <div className="flex items-start justify-between">
                          <ProductThumb name={p.name} seed={p.sku} size="lg" />
                          {p.quantity === 0 ? (
                            <Badge variant="destructive">Sem estoque</Badge>
                          ) : p.quantity <= p.minStock ? (
                            <Badge variant="warning">Baixo</Badge>
                          ) : null}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium truncate">{p.name}</div>
                          <div className="text-xs text-muted-foreground font-mono truncate">{p.sku}</div>
                        </div>
                        <div className="flex items-baseline justify-between">
                          <span className="font-semibold tabular-nums">{formatCents(p.salePrice)}</span>
                          <span className="text-xs text-muted-foreground">{p.quantity} un</span>
                        </div>
                      </motion.button>
                    ))}
            </div>
          )}
        </div>

        <Card className="h-fit sticky top-6 overflow-hidden">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <div ref={cartIconRef} className="size-9 rounded-md bg-brand/10 flex items-center justify-center">
                <ShoppingCart className="size-5 text-brand" />
              </div>
              Carrinho
              <AnimatePresence mode="popLayout">
                {totals.qty > 0 && (
                  <motion.div
                    key={pulseCart}
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 350, damping: 15 }}
                  >
                    <Badge variant="secondary">{totals.qty}</Badge>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {cart.length === 0 ? (
              <div className="text-sm text-muted-foreground text-center py-8">
                <ShoppingCart className="size-8 mx-auto mb-2 opacity-30" />
                Selecione produtos ao lado.
              </div>
            ) : (
              <>
                <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                  <AnimatePresence initial={false}>
                    {cart.map((item) => (
                      <motion.div
                        key={item.product.id}
                        layout
                        initial={{ opacity: 0, x: -16 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 16, height: 0 }}
                        transition={{ type: "spring", stiffness: 300, damping: 25 }}
                        className="flex items-start justify-between gap-2 text-sm py-1"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="font-medium truncate">{item.product.name}</div>
                          <div className="text-xs text-muted-foreground tabular-nums">
                            {formatCents(item.product.salePrice)} / un
                          </div>
                        </div>
                        <div className="flex items-center gap-0.5">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="size-7"
                            onClick={() => changeQty(item.product.id, -1)}
                            aria-label="Diminuir"
                          >
                            <Minus className="size-3" />
                          </Button>
                          <span className="w-6 text-center text-sm tabular-nums">{item.qty}</span>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="size-7"
                            onClick={() => changeQty(item.product.id, 1)}
                            aria-label="Aumentar"
                          >
                            <Plus className="size-3" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="size-7 text-destructive"
                            onClick={() => removeItem(item.product.id)}
                            aria-label="Remover"
                          >
                            <Trash2 className="size-3" />
                          </Button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                <div className="space-y-1 pt-3 border-t text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-medium tabular-nums">{formatCents(totals.gross)}</span>
                  </div>
                  {totals.discountCents > 0 && (
                    <div className="flex justify-between text-rose-600 dark:text-rose-400">
                      <span>Desconto</span>
                      <span className="font-medium tabular-nums">
                        −{formatCents(totals.discountCents)}
                      </span>
                    </div>
                  )}
                  {taxCents !== 0 && (
                    <div
                      className={cn(
                        "flex justify-between",
                        taxCents > 0
                          ? "text-amber-700 dark:text-amber-400"
                          : "text-rose-600 dark:text-rose-400",
                      )}
                    >
                      <span>Taxa</span>
                      <span className="font-medium tabular-nums">
                        {taxCents > 0 ? "+" : "−"}
                        {formatCents(Math.abs(taxCents))}
                      </span>
                    </div>
                  )}
                  {shippingCents !== 0 && (
                    <div
                      className={cn(
                        "flex justify-between",
                        shippingCents > 0
                          ? "text-blue-600 dark:text-blue-400"
                          : "text-rose-600 dark:text-rose-400",
                      )}
                    >
                      <span>Frete</span>
                      <span className="font-medium tabular-nums">
                        {shippingCents > 0 ? "+" : "−"}
                        {formatCents(Math.abs(shippingCents))}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-xs text-muted-foreground pt-1">
                    <span>Lucro estimado</span>
                    <span
                      className={cn(
                        "tabular-nums",
                        totals.net - totals.discountCents > 0
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "",
                      )}
                    >
                      {formatCents(totals.net - totals.discountCents)}
                    </span>
                  </div>
                </div>

                <div className="rounded-md border bg-card/50 px-3 py-3 space-y-2">
                  <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
                    <Receipt className="size-3" />
                    Ajustes
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label className="text-[10px] uppercase tracking-wide flex items-center gap-1">
                        <Truck className="size-3" />
                        Frete
                      </Label>
                      <MoneyInput
                        value={shippingCents}
                        onChange={setShippingCents}
                        allowNegative
                        className="h-8 text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] uppercase tracking-wide flex items-center gap-1">
                        <Receipt className="size-3" />
                        Taxa
                      </Label>
                      <MoneyInput
                        value={taxCents}
                        onChange={setTaxCents}
                        allowNegative
                        className="h-8 text-sm"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[10px] uppercase tracking-wide flex items-center gap-1">
                      <Percent className="size-3" />
                      Desconto (R$)
                    </Label>
                    <Input
                      type="number"
                      min={0}
                      value={discountReais || ""}
                      onChange={(e) => setDiscountReais(Number(e.target.value) || 0)}
                      className="h-8 text-sm"
                      placeholder="0,00"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[10px] uppercase tracking-wide">
                      Notas (opcional)
                    </Label>
                    <Input
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Ex.: Entrega expressa, parcelado..."
                      className="h-8 text-sm"
                    />
                  </div>
                </div>

                <motion.div
                  layout
                  className="rounded-md bg-gradient-to-br from-brand-500/10 to-accent-brand/10 p-3 border border-brand/20"
                >
                  <div className="text-xs text-muted-foreground">Total</div>
                  <div className="text-2xl font-semibold tabular-nums">
                    <AnimatedNumber value={totals.total} format={formatCents} duration={0.4} />
                  </div>
                </motion.div>

                <Button
                  className="w-full"
                  size="lg"
                  onClick={confirmSale}
                  disabled={createMut.isPending}
                >
                  {createMut.isPending ? "Registrando..." : "Confirmar venda"}
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <SkuScannerDialog
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onDetected={handleScannedCode}
      />

      <SaleConfirmationDialog
        open={!!confirmation}
        onClose={() => setConfirmation(null)}
        grossTotal={confirmation?.grossTotal ?? 0}
        itemCount={confirmation?.itemCount ?? 0}
        onNewSale={() => setConfirmation(null)}
        onViewSales={() => {
          setConfirmation(null);
          navigate("/vendas");
        }}
      />
    </div>
  );
}
