import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface Props {
  current: number;
  min: number;
  max?: number;
  className?: string;
  showLabel?: boolean;
}

function colorFor(ratio: number) {
  if (ratio >= 1) return "from-emerald-500 to-emerald-400";
  if (ratio >= 0.5) return "from-amber-500 to-amber-400";
  return "from-red-500 to-rose-400";
}

export function StockBar({ current, min, max, className, showLabel }: Props) {
  const upper = Math.max(max ?? min * 3, min || 10, current);
  const ratio = upper > 0 ? Math.min(1, current / upper) : 0;
  const minRatio = upper > 0 ? Math.min(1, min / upper) : 0;
  const healthRatio = min > 0 ? current / min : 1;
  const color = colorFor(healthRatio);

  return (
    <div className={cn("space-y-1", className)}>
      <div className="relative h-1.5 rounded-full bg-secondary overflow-hidden">
        <motion.div
          className={cn("absolute inset-y-0 left-0 rounded-full bg-gradient-to-r", color)}
          initial={{ width: 0 }}
          animate={{ width: `${ratio * 100}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
        {min > 0 && (
          <div
            className="absolute inset-y-0 w-px bg-foreground/40"
            style={{ left: `${minRatio * 100}%` }}
            aria-label={`Mínimo: ${min}`}
            title={`Mínimo: ${min}`}
          />
        )}
      </div>
      {showLabel && (
        <div className="flex justify-between text-[10px] text-muted-foreground tabular-nums">
          <span>{current} un.</span>
          <span>mín {min}</span>
        </div>
      )}
    </div>
  );
}
