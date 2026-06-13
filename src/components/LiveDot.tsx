import { cn } from "@/lib/utils";

interface Props {
  className?: string;
  label?: string;
}

export function LiveDot({ className, label = "Sincronizado" }: Props) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs text-muted-foreground", className)}>
      <span className="relative flex size-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex rounded-full size-2 bg-emerald-500" />
      </span>
      {label}
    </span>
  );
}
