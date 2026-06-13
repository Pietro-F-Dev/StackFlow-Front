import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface Props {
  value: number;
  onCommit: (next: number) => Promise<void> | void;
  min?: number;
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
}

export function InlineNumberEdit({
  value,
  onCommit,
  min = 0,
  disabled,
  className,
  ariaLabel,
}: Props) {
  const [local, setLocal] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const ref = useRef<HTMLInputElement>(null);

  const display = local ?? String(value);

  const commit = async () => {
    if (local === null) return;
    const n = Number(local);
    setLocal(null);
    if (Number.isNaN(n) || n === value || n < min) return;
    setSaving(true);
    try {
      await onCommit(n);
    } catch {
      // swallow — caller handles UX
    } finally {
      setSaving(false);
    }
  };

  return (
    <input
      ref={ref}
      type="number"
      inputMode="numeric"
      min={min}
      value={display}
      disabled={disabled || saving}
      onFocus={() => setLocal(String(value))}
      onChange={(e) => setLocal(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          ref.current?.blur();
        } else if (e.key === "Escape") {
          setLocal(null);
          ref.current?.blur();
        }
      }}
      aria-label={ariaLabel}
      className={cn(
        "w-16 px-1.5 py-0.5 rounded border text-right tabular-nums bg-transparent",
        "border-transparent hover:border-input focus:border-ring focus:bg-background focus:ring-2 focus:ring-ring/30 outline-none",
        "transition-colors disabled:opacity-50",
        saving && "animate-pulse",
        className,
      )}
    />
  );
}
