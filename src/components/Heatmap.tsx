import { motion } from "framer-motion";
import { useMemo } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatCents } from "@/lib/format";

interface DayData {
  date: string;
  value: number;
}

interface Props {
  days: DayData[];
  weeks?: number;
  className?: string;
}

const WEEK_LABEL = ["D", "S", "T", "Q", "Q", "S", "S"];

export function Heatmap({ days, weeks = 13, className }: Props) {
  const grid = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const totalDays = weeks * 7;
    const start = new Date(today);
    start.setDate(today.getDate() - totalDays + 1);
    while (start.getDay() !== 0) start.setDate(start.getDate() - 1);

    const map = new Map(days.map((d) => [d.date, d.value]));
    const max = Math.max(1, ...days.map((d) => d.value));

    const cells: { date: string; value: number; intensity: number; future: boolean }[] = [];
    for (let i = 0; i < weeks * 7 + 6; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const iso = d.toISOString().slice(0, 10);
      const v = map.get(iso) ?? 0;
      cells.push({
        date: iso,
        value: v,
        intensity: v / max,
        future: d.getTime() > today.getTime(),
      });
    }
    return cells;
  }, [days, weeks]);

  const cols = Math.ceil(grid.length / 7);

  return (
    <div className={className}>
      <div className="flex gap-2 items-start">
        <div className="flex flex-col gap-[3px] text-[9px] text-muted-foreground pt-[1px]">
          {WEEK_LABEL.map((l, i) => (
            <div key={i} className="h-3 leading-3">
              {i % 2 === 1 ? l : ""}
            </div>
          ))}
        </div>
        <div
          className="grid grid-flow-col gap-[3px]"
          style={{ gridTemplateRows: "repeat(7, minmax(0, 1fr))", gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
          {grid.map((cell, i) => {
            const bg = cell.future
              ? "rgba(127,127,127,0.06)"
              : cell.value === 0
                ? "rgba(127,127,127,0.12)"
                : `color-mix(in srgb, var(--color-brand) ${20 + Math.round(cell.intensity * 70)}%, transparent)`;
            return (
              <Tooltip key={i}>
                <TooltipTrigger asChild>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2, delay: i * 0.003 }}
                    className="size-3 rounded-[3px]"
                    style={{ backgroundColor: bg }}
                  />
                </TooltipTrigger>
                <TooltipContent side="top">
                  <div className="text-xs">
                    <div className="font-medium">{new Date(cell.date).toLocaleDateString("pt-BR")}</div>
                    <div className="text-muted-foreground tabular-nums">
                      {cell.value > 0 ? formatCents(cell.value) : "Sem vendas"}
                    </div>
                  </div>
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>
      </div>
    </div>
  );
}
