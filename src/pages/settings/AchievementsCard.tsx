import { motion } from "framer-motion";
import { Lock, Trophy } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ACHIEVEMENTS, tierStyles } from "@/lib/achievements";
import { useAchievements } from "@/hooks/useAchievements";
import { formatCents } from "@/lib/format";
import { cn } from "@/lib/utils";

export function AchievementsCard() {
  const { unlockedIds, stats } = useAchievements();
  const total = ACHIEVEMENTS.length;
  const unlockedCount = ACHIEVEMENTS.filter((a) => unlockedIds.has(a.id)).length;
  const pct = total > 0 ? Math.round((unlockedCount / total) * 100) : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Trophy className="size-4 text-yellow-500" />
          Conquistas
          <Badge variant="secondary" className="ml-auto tabular-nums">
            {unlockedCount}/{total}
          </Badge>
        </CardTitle>
        <CardDescription>
          Marcos do seu progresso. Desbloqueie todas para completar 100%.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="h-2 rounded-full bg-muted overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-yellow-400 via-amber-500 to-orange-500"
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {ACHIEVEMENTS.map((a, idx) => {
            const Icon = a.icon;
            const unlocked = unlockedIds.has(a.id);
            const current = Math.min(a.target, a.current(stats));
            const progressPct = Math.min(100, (current / a.target) * 100);
            const style = tierStyles[a.tier];
            const isRevenue = a.id.startsWith("revenue-");
            const fmt = (n: number) =>
              isRevenue ? formatCents(n) : n.toLocaleString("pt-BR");

            return (
              <motion.div
                key={a.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
                className={cn(
                  "relative rounded-lg border p-3 transition-all group",
                  unlocked
                    ? `bg-gradient-to-br ${style.bg} ring-1 ${style.ring} hover:-translate-y-0.5`
                    : "bg-muted/30 opacity-70 hover:opacity-90",
                )}
                title={a.description}
              >
                <div className="flex items-start gap-2 mb-2">
                  <div
                    className={cn(
                      "size-9 rounded-md flex items-center justify-center shrink-0",
                      unlocked ? style.text : "text-muted-foreground",
                      unlocked ? "bg-card/60" : "bg-muted/50",
                    )}
                  >
                    {unlocked ? <Icon className="size-5" /> : <Lock className="size-4" />}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-medium truncate">{a.title}</div>
                    <div className={cn("text-[10px] uppercase tracking-wide font-semibold", style.text)}>
                      {style.label}
                    </div>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="h-1 rounded-full bg-muted overflow-hidden">
                    <div
                      className={cn(
                        "h-full transition-all",
                        unlocked ? "bg-gradient-to-r from-yellow-400 to-amber-500" : "bg-muted-foreground/40",
                      )}
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <div className="text-[10px] text-muted-foreground tabular-nums">
                    {fmt(current)} / {fmt(a.target)}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
