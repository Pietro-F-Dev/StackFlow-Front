import { motion } from "framer-motion";
import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Sparkline } from "@/components/Sparkline";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import { TiltCard } from "@/components/TiltCard";
import { cn } from "@/lib/utils";

interface Props {
  icon: LucideIcon;
  label: string;
  value: number | null;
  previousValue?: number;
  formatter?: (n: number) => string;
  sparklineData?: number[];
  isLoading?: boolean;
  accent?: "brand" | "violet" | "amber" | "blue";
}

const accentClasses: Record<string, string> = {
  brand: "from-brand-500/15 to-brand-500/5 text-brand",
  violet: "from-violet-500/15 to-violet-500/5 text-violet-600 dark:text-violet-400",
  amber: "from-amber-500/15 to-amber-500/5 text-amber-600 dark:text-amber-400",
  blue: "from-blue-500/15 to-blue-500/5 text-blue-600 dark:text-blue-400",
};

const sparkColor: Record<string, string> = {
  brand: "var(--color-brand)",
  violet: "#8b5cf6",
  amber: "#f59e0b",
  blue: "#3b82f6",
};

export function KpiCard({
  icon: Icon,
  label,
  value,
  previousValue,
  formatter = (n) => n.toLocaleString("pt-BR"),
  sparklineData,
  isLoading,
  accent = "brand",
}: Props) {
  const delta =
    value !== null && previousValue !== undefined && previousValue > 0
      ? ((value - previousValue) / previousValue) * 100
      : null;

  const DeltaIcon = delta === null || delta === 0 ? Minus : delta > 0 ? ArrowUp : ArrowDown;
  const deltaColor =
    delta === null
      ? "text-muted-foreground"
      : delta > 0
        ? "text-emerald-600 dark:text-emerald-400"
        : delta < 0
          ? "text-red-600 dark:text-red-400"
          : "text-muted-foreground";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <TiltCard className="rounded-xl">
      <Card className="overflow-hidden relative">
        <div
          className={cn(
            "absolute inset-0 bg-gradient-to-br opacity-50 pointer-events-none",
            accentClasses[accent],
          )}
        />
        <CardContent className="pt-5 pb-4 relative">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{label}</span>
            <div className={cn("size-7 rounded-md flex items-center justify-center", accentClasses[accent])}>
              <Icon className="size-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            {isLoading || value === null ? (
              <Skeleton className="h-8 w-32" />
            ) : (
              <div className="text-2xl font-semibold tabular-nums">
                <AnimatedNumber value={value} format={formatter} />
              </div>
            )}
          </div>
          <div className="flex items-end justify-between mt-2 min-h-[36px]">
            <div className={cn("flex items-center gap-1 text-xs font-medium", deltaColor)}>
              <DeltaIcon className="size-3" />
              {delta === null ? "—" : `${Math.abs(delta).toFixed(1)}%`}
              <span className="text-muted-foreground font-normal">vs mês anterior</span>
            </div>
            {sparklineData && sparklineData.length > 0 && (
              <div className="w-20 h-9">
                <Sparkline data={sparklineData} color={sparkColor[accent]} height={36} />
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      </TiltCard>
    </motion.div>
  );
}
