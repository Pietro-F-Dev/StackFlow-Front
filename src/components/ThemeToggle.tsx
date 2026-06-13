import { Moon, Sun, Monitor } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useTheme } from "./ThemeProvider";
import { cn } from "@/lib/utils";

export function ThemeToggle({ collapsed = false }: { collapsed?: boolean }) {
  const { theme, setTheme } = useTheme();
  const next = theme === "light" ? "dark" : theme === "dark" ? "system" : "light";
  const Icon = theme === "light" ? Sun : theme === "dark" ? Moon : Monitor;
  const label = theme === "light" ? "Claro" : theme === "dark" ? "Escuro" : "Sistema";

  const btn = (
    <button
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setTheme(next, {
          origin: { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 },
        });
      }}
      className={cn(
        "flex items-center h-10 w-full rounded-md text-muted-foreground font-medium transition-colors hover:bg-accent hover:text-foreground",
        collapsed ? "justify-center" : "gap-3 px-3 text-sm",
      )}
      aria-label="Alternar tema"
    >
      <Icon className="size-5 shrink-0" strokeWidth={2.25} />
      {!collapsed && <span>Tema · {label}</span>}
    </button>
  );

  if (!collapsed) return btn;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{btn}</TooltipTrigger>
      <TooltipContent side="right">Tema · {label}</TooltipContent>
    </Tooltip>
  );
}
