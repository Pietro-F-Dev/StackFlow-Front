import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { Command } from "cmdk";
import {
  ArrowLeftRight,
  LayoutDashboard,
  Package,
  Plus,
  Search,
  ShoppingCart,
  Sun,
  Moon,
  Monitor,
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useProductsList } from "@/hooks/useProducts";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "./ThemeProvider";
import { formatCents } from "@/lib/format";

interface CommandPaletteContextValue {
  open: () => void;
  close: () => void;
}

const CommandPaletteContext = createContext<CommandPaletteContextValue | null>(null);

export function CommandPaletteProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const { user } = useAuth();
  const { setTheme } = useTheme();
  const isAdmin = user?.role === "admin";

  const { data: products } = useProductsList({ search, page: 1, limit: 8 });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const openPalette = useCallback(() => setOpen(true), []);
  const closePalette = useCallback(() => {
    setOpen(false);
    setSearch("");
  }, []);

  const run = useCallback(
    (fn: () => void) => {
      fn();
      closePalette();
    },
    [closePalette],
  );

  const value = useMemo(() => ({ open: openPalette, close: closePalette }), [openPalette, closePalette]);

  return (
    <CommandPaletteContext.Provider value={value}>
      {children}
      <Dialog open={open} onOpenChange={(o) => (o ? setOpen(true) : closePalette())}>
        <DialogContent className="p-0 max-w-xl gap-0 overflow-hidden">
          <DialogTitle className="sr-only">Buscar</DialogTitle>
          <Command shouldFilter={false} className="w-full">
            <div className="flex items-center gap-2 border-b px-4">
              <Search className="size-4 text-muted-foreground" />
              <Command.Input
                value={search}
                onValueChange={setSearch}
                placeholder="Buscar produto, ir para... ou digite um comando"
                className="flex h-12 w-full bg-transparent outline-none text-sm placeholder:text-muted-foreground"
              />
              <kbd className="text-[10px] text-muted-foreground bg-muted rounded px-1.5 py-0.5">ESC</kbd>
            </div>
            <Command.List className="max-h-80 overflow-y-auto p-2">
              <Command.Empty className="py-8 text-center text-sm text-muted-foreground">
                Nada encontrado.
              </Command.Empty>

              <Command.Group heading="Navegar" className="text-xs text-muted-foreground px-2 py-1.5">
                <Command.Item
                  onSelect={() => run(() => navigate("/"))}
                  className="flex items-center gap-2 px-2 py-2 rounded-md text-sm aria-selected:bg-accent cursor-pointer"
                >
                  <LayoutDashboard className="size-4" />
                  Dashboard
                </Command.Item>
                <Command.Item
                  onSelect={() => run(() => navigate("/produtos"))}
                  className="flex items-center gap-2 px-2 py-2 rounded-md text-sm aria-selected:bg-accent cursor-pointer"
                >
                  <Package className="size-4" />
                  Produtos
                </Command.Item>
                <Command.Item
                  onSelect={() => run(() => navigate("/vendas"))}
                  className="flex items-center gap-2 px-2 py-2 rounded-md text-sm aria-selected:bg-accent cursor-pointer"
                >
                  <ShoppingCart className="size-4" />
                  Vendas
                </Command.Item>
                {isAdmin && (
                  <Command.Item
                    onSelect={() => run(() => navigate("/movimentacoes"))}
                    className="flex items-center gap-2 px-2 py-2 rounded-md text-sm aria-selected:bg-accent cursor-pointer"
                  >
                    <ArrowLeftRight className="size-4" />
                    Movimentações
                  </Command.Item>
                )}
              </Command.Group>

              <Command.Group heading="Ações" className="text-xs text-muted-foreground px-2 py-1.5 mt-1">
                <Command.Item
                  onSelect={() => run(() => navigate("/vendas/nova"))}
                  className="flex items-center gap-2 px-2 py-2 rounded-md text-sm aria-selected:bg-accent cursor-pointer"
                >
                  <Plus className="size-4" />
                  Nova venda
                  <kbd className="ml-auto text-[10px] bg-muted rounded px-1.5 py-0.5">N</kbd>
                </Command.Item>
                <Command.Item
                  onSelect={() => run(() => setTheme("light"))}
                  className="flex items-center gap-2 px-2 py-2 rounded-md text-sm aria-selected:bg-accent cursor-pointer"
                >
                  <Sun className="size-4" />
                  Tema claro
                </Command.Item>
                <Command.Item
                  onSelect={() => run(() => setTheme("dark"))}
                  className="flex items-center gap-2 px-2 py-2 rounded-md text-sm aria-selected:bg-accent cursor-pointer"
                >
                  <Moon className="size-4" />
                  Tema escuro
                </Command.Item>
                <Command.Item
                  onSelect={() => run(() => setTheme("system"))}
                  className="flex items-center gap-2 px-2 py-2 rounded-md text-sm aria-selected:bg-accent cursor-pointer"
                >
                  <Monitor className="size-4" />
                  Tema do sistema
                </Command.Item>
              </Command.Group>

              {products && products.data.length > 0 && (
                <Command.Group heading="Produtos" className="text-xs text-muted-foreground px-2 py-1.5 mt-1">
                  {products.data.map((p) => (
                    <Command.Item
                      key={p.id}
                      value={`${p.name} ${p.sku}`}
                      onSelect={() => run(() => navigate("/produtos"))}
                      className="flex items-center gap-3 px-2 py-2 rounded-md text-sm aria-selected:bg-accent cursor-pointer"
                    >
                      <div className="size-6 rounded bg-gradient-to-br from-brand-500/30 to-accent-brand/20 flex items-center justify-center text-[10px] font-semibold">
                        {p.name.slice(0, 1)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="truncate">{p.name}</div>
                        <div className="text-xs text-muted-foreground font-mono">{p.sku}</div>
                      </div>
                      <div className="text-xs font-medium">{formatCents(p.salePrice)}</div>
                    </Command.Item>
                  ))}
                </Command.Group>
              )}
            </Command.List>
          </Command>
        </DialogContent>
      </Dialog>
    </CommandPaletteContext.Provider>
  );
}

export function useCommandPalette() {
  const ctx = useContext(CommandPaletteContext);
  if (!ctx) throw new Error("useCommandPalette precisa estar dentro de <CommandPaletteProvider>");
  return ctx;
}
