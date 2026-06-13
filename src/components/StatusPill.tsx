import { cn } from "@/lib/utils";

type Tone = "ok" | "warn" | "danger" | "muted";

interface Props {
  tone: Tone;
  label: string;
  className?: string;
}

const styles: Record<Tone, { wrap: string; dot: string }> = {
  ok: {
    wrap: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
    dot: "bg-emerald-500",
  },
  warn: {
    wrap: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
    dot: "bg-amber-500",
  },
  danger: {
    wrap: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20",
    dot: "bg-red-500",
  },
  muted: {
    wrap: "bg-muted text-muted-foreground border-border",
    dot: "bg-muted-foreground",
  },
};

export function StatusPill({ tone, label, className }: Props) {
  const s = styles[tone];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        s.wrap,
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", s.dot)} />
      {label}
    </span>
  );
}
