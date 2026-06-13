import { useEffect, useRef, useState } from "react";
import { Target } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import { formatCents } from "@/lib/format";
import { fireConfetti } from "@/lib/confetti";

const STORAGE_KEY = "stockflow.monthlyGoal";
const MILESTONES_KEY = "stockflow.monthlyGoal.milestones";
const MILESTONES = [50, 75, 100];

interface Props {
  current: number;
}

export function MonthlyGoalCard({ current }: Props) {
  const [goalReais, setGoalReais] = useState<number>(() => {
    return Number(localStorage.getItem(STORAGE_KEY) ?? "5000");
  });
  const firedRef = useRef<Set<number>>(
    new Set(
      (localStorage.getItem(MILESTONES_KEY) ?? "")
        .split(",")
        .map(Number)
        .filter(Boolean),
    ),
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, String(goalReais));
  }, [goalReais]);

  const goalCents = goalReais * 100;
  const pct = goalCents > 0 ? Math.min(100, (current / goalCents) * 100) : 0;
  const remaining = Math.max(0, goalCents - current);

  useEffect(() => {
    MILESTONES.forEach((m) => {
      if (pct >= m && !firedRef.current.has(m)) {
        firedRef.current.add(m);
        localStorage.setItem(MILESTONES_KEY, [...firedRef.current].join(","));
        fireConfetti();
      }
    });
  }, [pct]);

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Target className="size-4 text-brand" />
          Meta do mês
        </CardTitle>
        <CardDescription>
          {pct >= 100
            ? "Meta atingida 🎉"
            : `Faltam ${formatCents(remaining)} para a meta.`}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="flex items-baseline justify-between mb-1.5">
            <span className="text-2xl font-semibold tabular-nums">{formatCents(current)}</span>
            <span className="text-sm text-muted-foreground tabular-nums">
              de {formatCents(goalCents)}
            </span>
          </div>
          <div className="relative h-2.5 rounded-full bg-secondary overflow-hidden">
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-brand-500 to-accent-brand"
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
            {MILESTONES.map((m) => (
              <div
                key={m}
                className="absolute inset-y-0 w-px bg-foreground/30"
                style={{ left: `${m}%` }}
                title={`${m}%`}
              />
            ))}
          </div>
          <div className="mt-1 text-xs font-medium text-muted-foreground">
            {pct.toFixed(0)}%
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground whitespace-nowrap">Definir meta (R$):</span>
          <Input
            type="number"
            min={0}
            step={100}
            value={goalReais}
            onChange={(e) => setGoalReais(Number(e.target.value) || 0)}
            className="h-8"
          />
        </div>
      </CardContent>
    </Card>
  );
}
