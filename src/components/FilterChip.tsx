import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  label: string;
  value: string;
  onRemove: () => void;
  className?: string;
}

export function FilterChip({ label, value, onRemove, className }: Props) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-brand/10 text-brand border border-brand/30 px-2.5 py-0.5 text-xs font-medium",
        className,
      )}
    >
      <span className="text-muted-foreground font-normal">{label}:</span>
      {value}
      <button
        type="button"
        onClick={onRemove}
        className="hover:bg-brand/20 rounded-full p-0.5 -mr-1 transition-colors"
        aria-label={`Remover filtro ${label}`}
      >
        <X className="size-3" />
      </button>
    </span>
  );
}
