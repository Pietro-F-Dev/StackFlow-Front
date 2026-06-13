import { useMemo } from "react";
import { CalendarDays } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Heatmap } from "@/components/Heatmap";
import type { Sale } from "@/schemas/sale";

interface Props {
  sales: Sale[];
}

export function HeatmapCard({ sales }: Props) {
  const days = useMemo(() => {
    const byDay = new Map<string, number>();
    sales.forEach((s) => {
      const day = s.date.slice(0, 10);
      byDay.set(day, (byDay.get(day) ?? 0) + s.grossTotal);
    });
    return [...byDay.entries()].map(([date, value]) => ({ date, value }));
  }, [sales]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <CalendarDays className="size-4 text-brand" />
          Atividade dos últimos 90 dias
        </CardTitle>
        <CardDescription>Receita bruta por dia.</CardDescription>
      </CardHeader>
      <CardContent>
        <Heatmap days={days} weeks={13} />
        <div className="flex items-center justify-end gap-1.5 mt-3 text-[10px] text-muted-foreground">
          <span>menos</span>
          {[0.15, 0.35, 0.6, 0.85].map((i) => (
            <span
              key={i}
              className="size-2.5 rounded-sm"
              style={{
                backgroundColor: `color-mix(in srgb, var(--color-brand) ${i * 100}%, transparent)`,
              }}
            />
          ))}
          <span>mais</span>
        </div>
      </CardContent>
    </Card>
  );
}
