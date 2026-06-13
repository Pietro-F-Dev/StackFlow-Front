import { motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useSalesList } from "@/hooks/useSales";
import { formatCents } from "@/lib/format";

const relativeTime = (iso: string) => {
  const now = Date.now();
  const t = new Date(iso).getTime();
  const diff = Math.max(0, now - t);
  const min = Math.floor(diff / 60_000);
  if (min < 1) return "agora";
  if (min < 60) return `${min} min atrás`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h}h atrás`;
  const d = Math.floor(h / 24);
  return `${d}d atrás`;
};

export function ActivityFeed() {
  const { data, isLoading } = useSalesList({ page: 1, limit: 6 });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Atividade recente</CardTitle>
        <CardDescription>Últimas vendas registradas.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : !data?.data.length ? (
          <p className="text-sm text-muted-foreground py-4 text-center">
            Nenhuma venda ainda.
          </p>
        ) : (
          <div className="space-y-3">
            {data.data.map((s, idx) => {
              const qty = s.items.reduce((sum, i) => sum + i.qty, 0);
              const firstItem = s.items[0]?.name ?? "—";
              return (
                <motion.div
                  key={s.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  className="flex items-center gap-3"
                >
                  <div className="size-9 rounded-md bg-brand/10 flex items-center justify-center shrink-0">
                    <ShoppingBag className="size-4 text-brand" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">
                      {qty}× {firstItem}
                      {s.items.length > 1 && (
                        <span className="text-muted-foreground"> +{s.items.length - 1}</span>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground">{relativeTime(s.date)}</div>
                  </div>
                  <div className="text-sm font-medium tabular-nums">
                    {formatCents(s.grossTotal)}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
