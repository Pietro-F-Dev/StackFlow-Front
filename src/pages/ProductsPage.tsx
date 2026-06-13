import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  FileSpreadsheet,
  History,
  PackagePlus,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ProductThumb } from "@/components/ProductThumb";
import { StatusPill } from "@/components/StatusPill";
import { FilterChip } from "@/components/FilterChip";
import { InlineNumberEdit } from "@/components/InlineNumberEdit";
import { StockBar } from "@/components/StockBar";
import { EmptyState } from "@/components/EmptyState";
import { useConfirm } from "@/components/ConfirmDialog";
import {
  useDeleteProduct,
  useProductsList,
  useUpdateProduct,
} from "@/hooks/useProducts";
import { useAuth } from "@/hooks/useAuth";
import { formatCents } from "@/lib/format";
import { cn } from "@/lib/utils";
import { CsvImportDialog } from "@/components/CsvImportDialog";
import { ProductFormDialog } from "./products/ProductFormDialog";
import { ProductHistoryDrawer } from "./products/ProductHistoryDrawer";
import type { Product } from "@/schemas/product";

type SortKey = "name" | "sku" | "category" | "salePrice" | "quantity";
type SortDir = "asc" | "desc";

const ALL = "__all__";

function productStatus(p: Product) {
  if (p.quantity === 0) return { tone: "danger" as const, label: "Sem estoque" };
  if (p.quantity <= p.minStock)
    return { tone: "warn" as const, label: "Estoque baixo" };
  return { tone: "ok" as const, label: "Ativo" };
}

export default function ProductsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === "admin";
  const confirm = useConfirm();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>(ALL);
  const [page, setPage] = useState(1);
  const limit = 10;

  const [sort, setSort] = useState<{ key: SortKey; dir: SortDir }>({
    key: "name",
    dir: "asc",
  });

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [historyOf, setHistoryOf] = useState<Product | null>(null);
  const [csvOpen, setCsvOpen] = useState(false);

  const [selected, setSelected] = useState<Set<string>>(new Set());

  const { data, isLoading } = useProductsList({
    search,
    category: category === ALL ? undefined : category,
    page,
    limit,
  });

  const deleteMut = useDeleteProduct();
  const updateMut = useUpdateProduct();

  const allCategories = useMemo(() => {
    const set = new Set<string>();
    (data?.data ?? []).forEach((p) => set.add(p.category));
    return [...set].sort();
  }, [data]);

  const rows = useMemo(() => {
    const arr = [...(data?.data ?? [])];
    arr.sort((a, b) => {
      const av = a[sort.key];
      const bv = b[sort.key];
      const cmp =
        typeof av === "number" && typeof bv === "number"
          ? av - bv
          : String(av).localeCompare(String(bv));
      return sort.dir === "asc" ? cmp : -cmp;
    });
    return arr;
  }, [data, sort]);

  const handleDelete = async (product: Product) => {
    const ok = await confirm({
      title: `Desativar "${product.name}"?`,
      description: "Vendas históricas serão preservadas. Você pode reativar pelo backend.",
      confirmText: "Desativar",
      destructive: true,
    });
    if (!ok) return;
    try {
      await deleteMut.mutateAsync(product.id);
      toast.success("Produto desativado");
    } catch {
      toast.error("Erro ao desativar produto");
    }
  };

  const bulkDeactivate = async () => {
    const ids = [...selected];
    if (!ids.length) return;
    const ok = await confirm({
      title: `Desativar ${ids.length} produto(s)?`,
      description: "Vendas históricas serão preservadas.",
      confirmText: "Desativar",
      destructive: true,
    });
    if (!ok) return;
    try {
      await Promise.all(ids.map((id) => deleteMut.mutateAsync(id)));
      toast.success(`${ids.length} produto(s) desativado(s)`);
      setSelected(new Set());
    } catch {
      toast.error("Erro ao desativar produtos");
    }
  };

  const toggleSort = (key: SortKey) => {
    setSort((cur) =>
      cur.key === key
        ? { key, dir: cur.dir === "asc" ? "desc" : "asc" }
        : { key, dir: "asc" },
    );
  };

  const toggleSelected = (id: string) => {
    setSelected((cur) => {
      const next = new Set(cur);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selected.size === rows.length && rows.length > 0) {
      setSelected(new Set());
    } else {
      setSelected(new Set(rows.map((p) => p.id)));
    }
  };

  const updateQty = async (p: Product, next: number) => {
    try {
      await updateMut.mutateAsync({ id: p.id, input: { quantity: next } });
      toast.success(`Estoque de "${p.name}" atualizado`);
    } catch {
      toast.error("Erro ao atualizar estoque");
      throw new Error("update failed");
    }
  };

  const openNew = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setDialogOpen(true);
  };

  const hasFilters = !!search || category !== ALL;
  const colCount = (isAdmin ? 7 : 5) + 1;

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Produtos</h1>
          <p className="text-sm text-muted-foreground">
            Gerencie seu catálogo, preços e níveis de estoque.
          </p>
        </div>
        {isAdmin && (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setCsvOpen(true)}>
              <FileSpreadsheet className="size-4" />
              Importar CSV
            </Button>
            <Button onClick={openNew}>
              <Plus className="size-4" />
              Novo produto
            </Button>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome ou SKU"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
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

        <Select
          value={category}
          onValueChange={(v) => {
            setCategory(v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Categoria" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todas as categorias</SelectItem>
            {allCategories.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {hasFilters && (
        <div className="flex flex-wrap items-center gap-2">
          {search && (
            <FilterChip label="Busca" value={search} onRemove={() => setSearch("")} />
          )}
          {category !== ALL && (
            <FilterChip
              label="Categoria"
              value={category}
              onRemove={() => setCategory(ALL)}
            />
          )}
          <Button
            variant="ghost"
            size="sm"
            className="h-6 px-2 text-xs"
            onClick={() => {
              setSearch("");
              setCategory(ALL);
              setPage(1);
            }}
          >
            Limpar tudo
          </Button>
        </div>
      )}

      {isAdmin && selected.size > 0 && (
        <div className="flex items-center justify-between gap-3 rounded-lg border bg-brand/5 border-brand/30 px-4 py-2 text-sm">
          <span>
            <strong className="tabular-nums">{selected.size}</strong> selecionado(s)
          </span>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => setSelected(new Set())}>
              Cancelar
            </Button>
            <Button variant="destructive" size="sm" onClick={bulkDeactivate}>
              <Trash2 className="size-4" />
              Desativar
            </Button>
          </div>
        </div>
      )}

      <div className="rounded-lg border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              {isAdmin && (
                <TableHead className="w-10">
                  <Checkbox
                    checked={selected.size > 0 && selected.size === rows.length}
                    onCheckedChange={toggleAll}
                    aria-label="Selecionar todos"
                  />
                </TableHead>
              )}
              <SortHead
                label="Produto"
                col="name"
                sort={sort}
                onToggle={toggleSort}
              />
              <SortHead label="SKU" col="sku" sort={sort} onToggle={toggleSort} />
              <SortHead
                label="Categoria"
                col="category"
                sort={sort}
                onToggle={toggleSort}
              />
              <SortHead
                label="Preço"
                col="salePrice"
                sort={sort}
                onToggle={toggleSort}
                align="right"
              />
              <SortHead
                label="Estoque"
                col="quantity"
                sort={sort}
                onToggle={toggleSort}
                align="right"
              />
              <TableHead>Status</TableHead>
              <TableHead className="w-[120px] text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: colCount }).map((__, j) => (
                    <TableCell key={j}>
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={colCount}>
                  <EmptyState
                    icon={Search}
                    title="Nenhum produto encontrado"
                    description={
                      hasFilters
                        ? "Tente ajustar os filtros ou limpá-los."
                        : "Cadastre seu primeiro produto para começar."
                    }
                    action={
                      isAdmin && !hasFilters ? (
                        <Button onClick={openNew}>
                          <Plus className="size-4" />
                          Novo produto
                        </Button>
                      ) : undefined
                    }
                  />
                </TableCell>
              </TableRow>
            ) : (
              rows.map((p, idx) => {
                const status = productStatus(p);
                const isSel = selected.has(p.id);
                const isOut = p.quantity === 0;
                return (
                  <motion.tr
                    key={p.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, delay: Math.min(idx * 0.02, 0.2) }}
                    className={cn(
                      "border-b transition-colors hover:bg-muted/50",
                      isSel && "bg-brand/5",
                    )}
                  >
                    {isAdmin && (
                      <TableCell>
                        <Checkbox
                          checked={isSel}
                          onCheckedChange={() => toggleSelected(p.id)}
                          aria-label={`Selecionar ${p.name}`}
                        />
                      </TableCell>
                    )}
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <ProductThumb name={p.name} seed={p.sku} />
                        <button
                          type="button"
                          onClick={() => setHistoryOf(p)}
                          className="text-left font-medium hover:underline underline-offset-4 truncate max-w-[200px]"
                        >
                          {p.name}
                        </button>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{p.sku}</TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">{p.category}</span>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatCents(p.salePrice)}
                    </TableCell>
                    <TableCell className="min-w-[140px]">
                      <div className="flex items-center justify-end gap-2">
                        {isAdmin ? (
                          <InlineNumberEdit
                            value={p.quantity}
                            min={0}
                            onCommit={(n) => updateQty(p, n)}
                            ariaLabel={`Editar estoque de ${p.name}`}
                          />
                        ) : (
                          <span className="tabular-nums">{p.quantity}</span>
                        )}
                      </div>
                      <StockBar
                        current={p.quantity}
                        min={p.minStock}
                        className="mt-1.5 ml-auto w-24"
                      />
                    </TableCell>
                    <TableCell>
                      <StatusPill tone={status.tone} label={status.label} />
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-0.5 justify-end">
                        {isOut && isAdmin && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => navigate("/movimentacoes")}
                            className="h-8 text-xs gap-1"
                            title="Reabastecer estoque"
                          >
                            <PackagePlus className="size-3.5" />
                            Reabastecer
                          </Button>
                        )}
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => setHistoryOf(p)}
                          aria-label="Histórico"
                          title="Histórico"
                          className="size-8"
                        >
                          <History className="size-4" />
                        </Button>
                        {isAdmin && (
                          <>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => openEdit(p)}
                              aria-label="Editar"
                              title="Editar"
                              className="size-8"
                            >
                              <Pencil className="size-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => handleDelete(p)}
                              aria-label="Desativar"
                              title="Desativar"
                              className="size-8 hover:text-destructive"
                            >
                              <Trash2 className="size-4" />
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </motion.tr>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            Página {data.page} de {data.totalPages} — {data.total} produtos
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= data.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Próxima
            </Button>
          </div>
        </div>
      )}

      <ProductFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        product={editing}
      />

      <ProductHistoryDrawer
        product={historyOf}
        onClose={() => setHistoryOf(null)}
      />

      <CsvImportDialog open={csvOpen} onClose={() => setCsvOpen(false)} />
    </div>
  );
}

interface SortHeadProps {
  label: string;
  col: SortKey;
  sort: { key: SortKey; dir: SortDir };
  onToggle: (k: SortKey) => void;
  align?: "left" | "right";
}

function SortHead({ label, col, sort, onToggle, align = "left" }: SortHeadProps) {
  const active = sort.key === col;
  const Icon = !active ? ArrowUpDown : sort.dir === "asc" ? ArrowUp : ArrowDown;
  return (
    <TableHead className={align === "right" ? "text-right" : undefined}>
      <button
        type="button"
        onClick={() => onToggle(col)}
        className={cn(
          "inline-flex items-center gap-1 hover:text-foreground transition-colors",
          active ? "text-foreground" : "text-muted-foreground",
          align === "right" && "justify-end w-full",
        )}
      >
        {label}
        <Icon className="size-3" />
      </button>
    </TableHead>
  );
}
