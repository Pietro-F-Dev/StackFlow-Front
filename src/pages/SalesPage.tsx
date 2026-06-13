import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Ban, Calendar, Plus, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/EmptyState";
import { FilterChip } from "@/components/FilterChip";
import { useSalesList } from "@/hooks/useSales";
import { formatCents, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { SaleDetailDialog } from "./sales/SaleDetailDialog";

const toIso = (d: Date) => d.toISOString().slice(0, 10);

function presetRange(preset: "today" | "7d" | "30d" | "month") {
  const now = new Date();
  const end = toIso(now);
  if (preset === "today") return { from: end, to: end };
  if (preset === "7d") {
    const s = new Date(now);
    s.setDate(s.getDate() - 6);
    return { from: toIso(s), to: end };
  }
  if (preset === "30d") {
    const s = new Date(now);
    s.setDate(s.getDate() - 29);
    return { from: toIso(s), to: end };
  }
  const s = new Date(now.getFullYear(), now.getMonth(), 1);
  return { from: toIso(s), to: end };
}

export default function SalesPage() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const limit = 15;
  const [openId, setOpenId] = useState<string | null>(null);

  const { data, isLoading } = useSalesList({
    from: from || undefined,
    to: to || undefined,
    page,
    limit,
  });

  const applyPreset = (preset: "today" | "7d" | "30d" | "month") => {
    const r = presetRange(preset);
    setFrom(r.from);
    setTo(r.to);
    setPage(1);
  };

  const clearAll = () => {
    setFrom("");
    setTo("");
    setPage(1);
  };

  const hasFilters = !!from || !!to;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Vendas</h1>
          <p className="text-sm text-muted-foreground">Histórico e detalhes.</p>
        </div>
        <Button asChild>
          <Link to="/vendas/nova">
            <Plus className="size-4" />
            Nova venda
          </Link>
        </Button>
      </div>

      <Card className="p-4">
        <div className="flex flex-wrap items-end gap-3">
          <div className="space-y-1">
            <Label htmlFor="from">De</Label>
            <Input
              id="from"
              type="date"
              value={from}
              onChange={(e) => {
                setFrom(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="to">Até</Label>
            <Input
              id="to"
              type="date"
              value={to}
              onChange={(e) => {
                setTo(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div className="flex flex-wrap gap-1.5 ml-auto">
            <Button variant="outline" size="sm" onClick={() => applyPreset("today")}>
              <Calendar className="size-3.5" />
              Hoje
            </Button>
            <Button variant="outline" size="sm" onClick={() => applyPreset("7d")}>
              7 dias
            </Button>
            <Button variant="outline" size="sm" onClick={() => applyPreset("30d")}>
              30 dias
            </Button>
            <Button variant="outline" size="sm" onClick={() => applyPreset("month")}>
              Este mês
            </Button>
          </div>
        </div>
      </Card>

      {hasFilters && (
        <div className="flex flex-wrap items-center gap-2">
          {from && <FilterChip label="De" value={from} onRemove={() => setFrom("")} />}
          {to && <FilterChip label="Até" value={to} onRemove={() => setTo("")} />}
          <Button variant="ghost" size="sm" className="h-6 px-2 text-xs" onClick={clearAll}>
            Limpar tudo
          </Button>
        </div>
      )}

      <div className="rounded-lg border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Data</TableHead>
              <TableHead>Itens</TableHead>
              <TableHead className="text-right">Total pago</TableHead>
              <TableHead className="text-right">Lucro</TableHead>
              <TableHead className="w-[100px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 5 }).map((__, j) => (
                    <TableCell key={j}>
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : data?.data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5}>
                  <EmptyState
                    icon={ShoppingBag}
                    title={hasFilters ? "Nenhuma venda no período" : "Nenhuma venda registrada"}
                    description={
                      hasFilters
                        ? "Tente outro intervalo de datas."
                        : "Quando você registrar vendas, elas aparecerão aqui."
                    }
                    action={
                      hasFilters ? (
                        <Button variant="outline" onClick={clearAll}>
                          Limpar filtros
                        </Button>
                      ) : (
                        <Button asChild>
                          <Link to="/vendas/nova">
                            <Plus className="size-4" />
                            Nova venda
                          </Link>
                        </Button>
                      )
                    }
                  />
                </TableCell>
              </TableRow>
            ) : (
              data?.data.map((s, idx) => {
                const itemsCount = s.items.reduce((sum, i) => sum + i.qty, 0);
                return (
                  <motion.tr
                    key={s.id}
                    onClick={() => setOpenId(s.id)}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, delay: Math.min(idx * 0.02, 0.2) }}
                    className="border-b transition-colors hover:bg-muted/50 cursor-pointer"
                  >
                    <TableCell className="whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className={cn(s.cancelledAt && "line-through opacity-60")}>
                          {formatDate(s.date)}
                        </span>
                        {s.cancelledAt && (
                          <Badge variant="destructive" className="gap-1 text-[10px] py-0 px-1.5">
                            <Ban className="size-3" /> Cancelada
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className={cn("text-sm", s.cancelledAt && "line-through opacity-60")}>
                        {s.items.length} {s.items.length === 1 ? "produto" : "produtos"}
                        <span className="text-muted-foreground"> · {itemsCount} un.</span>
                      </div>
                    </TableCell>
                    <TableCell className={cn("text-right font-medium tabular-nums", s.cancelledAt && "line-through opacity-60")}>
                      <div>{formatCents(s.totalPaid)}</div>
                      {(s.discountCents > 0 || s.taxCents !== 0 || s.shippingCents !== 0) && (
                        <div className="text-[10px] text-muted-foreground flex flex-wrap justify-end gap-x-1.5">
                          {s.discountCents > 0 && <span>−{formatCents(s.discountCents)}</span>}
                          {s.taxCents !== 0 && (
                            <span>
                              {s.taxCents > 0 ? "+" : "−"}taxa {formatCents(Math.abs(s.taxCents))}
                            </span>
                          )}
                          {s.shippingCents !== 0 && (
                            <span>
                              {s.shippingCents > 0 ? "+" : "−"}frete {formatCents(Math.abs(s.shippingCents))}
                            </span>
                          )}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground tabular-nums">
                      {formatCents(s.netTotal)}
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Button variant="outline" size="sm" onClick={() => setOpenId(s.id)}>
                        Detalhes
                      </Button>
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
            Página {data.page} de {data.totalPages} — {data.total} vendas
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

      <SaleDetailDialog saleId={openId} onClose={() => setOpenId(null)} />
    </div>
  );
}
