import { cn } from "@/lib/utils";
import { thumbColors, initials } from "@/lib/thumb";

interface Props {
  name: string;
  seed?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizes = {
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-14 text-base",
};

export function ProductThumb({ name, seed, size = "md", className }: Props) {
  const [from, to] = thumbColors(seed ?? name);
  return (
    <div
      className={cn(
        "rounded-md flex items-center justify-center font-semibold text-white shrink-0 shadow-sm",
        sizes[size],
        className,
      )}
      style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
    >
      {initials(name)}
    </div>
  );
}
