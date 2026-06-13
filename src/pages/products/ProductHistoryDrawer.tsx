import { ArrowDown, ArrowUp, Equal, History } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductThumb } from "@/components/ProductThumb";
import { useMovementsList } from "@/hooks/useStock";
import { formatCents, formatDate } from "@/lib/format";
import type { Product } from "@/schemas/product";

const typeLabel: Record<string, string> = {
  in: "Entrada",
  out: "Saída",
  sale: "Venda",
  adjustment: "Ajuste",
};

interface Props {
  product: Product | null;
  onClose: () => void;
}

export function ProductHistoryDrawer({ product, onClose }: Props) {
  const open = !!product;
  const { data, isLoading } = useMovementsList({
    productId: product?.id,
    page: 1,
    limit: 50,
  });

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="sm:max-w-md">
        {product && (
          <>
            <SheetHeader className="mb-4">
              <div className="flex items-center gap-3">
                <ProductThumb name={product.name} seed={product.sku} size="lg" />
                <div className="min-w-0">
                  <SheetTitle className="truncate">{product.name}</SheetTitle>
                  <SheetDescription className="font-mono text-xs">
                    {product.sku} · {product.category}
                  </SheetDescription>
                </div>
              </div>
            </SheetHeader>

            <div className="grid grid-cols-3 gap-2 mb-6 text-sm">
              <div className="rounded-md border bg-card p-2">
                <div className="text-xs text-muted-foreground">Preço</div>
                <div className="font-semibold tabular-nums">
                  {formatCents(product.salePrice)}
                </div>
              </div>
              <div className="rounded-md border bg-card p-2">
                <div className="text-xs text-muted-foreground">Custo</div>
                <div className="font-semibold tabular-nums">
                  {formatCents(product.costPrice)}
                </div>
              </div>
              <div className="rounded-md border bg-card p-2">
                <div className="text-xs text-muted-foreground">Estoque</div>
                <div className="font-semibold tabular-nums">
                  {product.quantity}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 mb-3">
              <History className="size-4 text-muted-foreground" />
              <h3 className="text-sm font-semibold">Movimentações</h3>
            </div>

            {isLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-14 w-full" />
                ))}
              </div>
            ) : !data?.data.length ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                Nenhuma movimentação registrada.
              </p>
            ) : (
              <div className="space-y-2">
                {data.data.map((m) => {
                  const variant =
                    m.qty > 0 ? "success" : m.qty < 0 ? "destructive" : "secondary";
                  const Icon = m.qty > 0 ? ArrowUp : m.qty < 0 ? ArrowDown : Equal;
                  return (
                    <div
                      key={m.id}
                      className="flex items-start gap-3 rounded-md border bg-card p-3 text-sm"
                    >
                      <Badge variant={variant} className="shrink-0">
                        <Icon className="size-3" />
                        {Math.abs(m.qty)}
                      </Badge>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="outline" className="text-xs">
                            {typeLabel[m.type]}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {formatDate(m.date)}
                          </span>
                        </div>
                        {m.reason && (
                          <div className="text-xs text-muted-foreground mt-1 truncate">
                            {m.reason}
                          </div>
                        )}
                        {m.refSaleId && (
                          <div className="text-xs text-muted-foreground mt-1 font-mono">
                            Venda {m.refSaleId}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
