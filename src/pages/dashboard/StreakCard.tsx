import { Flame } from "lucide-react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import type { Sale } from "@/schemas/sale";

interface Props {
  sales: Sale[];
}

function computeStreak(sales: Sale[]): number {
  if (!sales.length) return 0;
  const set = new Set(sales.map((s) => s.date.slice(0, 10)));
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let streak = 0;
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    if (set.has(key)) streak++;
    else if (i === 0) continue;
    else break;
  }
  return streak;
}

export function StreakCard({ sales }: Props) {
  const streak = computeStreak(sales);
  return (
    <Card className="overflow-hidden relative">
      <motion.div
        className="absolute -right-6 -top-6 size-28 rounded-full bg-gradient-to-br from-amber-400/30 to-rose-500/20 blur-2xl"
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />
      <CardContent className="pt-5 pb-4 relative">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Streak</span>
          <Flame className="size-4 text-amber-500" />
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <div className="text-3xl font-semibold tabular-nums">
            <AnimatedNumber value={streak} />
          </div>
          <span className="text-sm text-muted-foreground">
            {streak === 1 ? "dia" : "dias"}
          </span>
        </div>
        <div className="text-xs text-muted-foreground mt-1">
          {streak === 0
            ? "Registre uma venda para iniciar."
            : streak < 3
              ? "Continue! Mantenha o ritmo."
              : streak < 7
                ? "Boa! Está pegando ritmo."
                : "Sequência impressionante 🔥"}
        </div>
      </CardContent>
    </Card>
  );
}
