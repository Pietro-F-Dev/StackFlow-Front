import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface Props {
  updatedAt: number;
  className?: string;
}

function formatAgo(seconds: number): string {
  if (seconds < 5) return "agora";
  if (seconds < 60) return `há ${Math.floor(seconds)}s`;
  if (seconds < 3600) return `há ${Math.floor(seconds / 60)}min`;
  return `há ${Math.floor(seconds / 3600)}h`;
}

export function LiveBadge({ updatedAt, className }: Props) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 5000);
    return () => clearInterval(id);
  }, []);

  if (!updatedAt) return null;
  const seconds = Math.max(0, (now - updatedAt) / 1000);
  const fresh = seconds < 5;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs rounded-full border px-2 py-0.5 transition-colors",
        fresh
          ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
          : "border-border bg-muted/40 text-muted-foreground",
        className,
      )}
      title={`Atualizado ${formatAgo(seconds)}`}
    >
      <span className="relative flex size-2">
        {fresh && (
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
        )}
        <span
          className={cn(
            "relative inline-flex rounded-full size-2",
            fresh ? "bg-emerald-500" : "bg-muted-foreground/50",
          )}
        />
      </span>
      <span className="tabular-nums">{fresh ? "Ao vivo" : formatAgo(seconds)}</span>
    </span>
  );
}
