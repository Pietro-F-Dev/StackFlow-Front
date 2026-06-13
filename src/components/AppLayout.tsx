import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useMatch } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeftRight,
  ChevronRight,
  Command,
  LayoutDashboard,
  Package,
  Plus,
  Settings,
  ShoppingCart,
  Users,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useLowStockProducts } from "@/hooks/useProducts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { UserMenu } from "./UserMenu";
import { NotificationsPopover } from "./NotificationsPopover";
import { Breadcrumbs } from "./Breadcrumbs";
import { MobileNav } from "./MobileNav";
import { LiveDot } from "./LiveDot";
import { useCommandPalette } from "./CommandPalette";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/produtos", label: "Produtos", icon: Package },
  { to: "/vendas", label: "Vendas", icon: ShoppingCart },
  { to: "/movimentacoes", label: "Movimentações", icon: ArrowLeftRight, adminOnly: true },
  { to: "/usuarios", label: "Usuários", icon: Users, adminOnly: true },
  { to: "/configuracoes", label: "Configurações", icon: Settings },
];

const SIDEBAR_KEY = "stockflow.sidebar.collapsed";
const SIDEBAR_EXPANDED = 240;
const SIDEBAR_COLLAPSED = 72;

function greeting(name: string | undefined) {
  const h = new Date().getHours();
  const first = (name ?? "").split(" ")[0] || "";
  if (h < 6) return `Boa madrugada${first ? `, ${first}` : ""}`;
  if (h < 12) return `Bom dia${first ? `, ${first}` : ""}`;
  if (h < 18) return `Boa tarde${first ? `, ${first}` : ""}`;
  return `Boa noite${first ? `, ${first}` : ""}`;
}

interface NavRowProps {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  end?: boolean;
  collapsed: boolean;
  primary?: boolean;
  badge?: number;
}

function NavRow({ to, label, icon: Icon, end, collapsed, primary, badge }: NavRowProps) {
  const match = useMatch({ path: to, end: end ?? false });
  const isActive = !!match;

  const inner = (
    <NavLink
      to={to}
      end={end}
      className={cn(
        "relative flex items-center h-10 w-full rounded-md transition-colors",
        collapsed ? "justify-center" : "gap-3 px-3",
        primary
          ? isActive
            ? "bg-brand text-brand-foreground font-medium shadow-md shadow-brand/30"
            : "bg-brand/90 text-brand-foreground font-medium hover:bg-brand shadow-sm"
          : isActive
            ? "text-brand font-semibold hover:bg-accent"
            : "text-muted-foreground font-medium hover:bg-accent hover:text-foreground",
      )}
    >
      {!primary && isActive && (
        <span
          aria-hidden
          className="absolute -left-3 top-1/2 -translate-y-1/2 w-[3px] h-6 rounded-r-full bg-brand"
        />
      )}
      <Icon className="size-5 shrink-0" strokeWidth={2.25} />
      {!collapsed && <span className="whitespace-nowrap flex-1">{label}</span>}
      {!collapsed && badge !== undefined && badge > 0 && (
        <Badge variant="destructive" className="ml-auto text-[10px] h-5 px-1.5 tabular-nums">
          {badge > 9 ? "9+" : badge}
        </Badge>
      )}
      {collapsed && badge !== undefined && badge > 0 && (
        <span className="absolute top-1 right-1 size-2 rounded-full bg-destructive ring-2 ring-card" />
      )}
    </NavLink>
  );

  if (!collapsed) return inner;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{inner}</TooltipTrigger>
      <TooltipContent side="right">
        {label}
        {badge !== undefined && badge > 0 && ` · ${badge} alertas`}
      </TooltipContent>
    </Tooltip>
  );
}

export function AppLayout() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const location = useLocation();
  const { open: openCommandPalette } = useCommandPalette();

  const [collapsed, setCollapsed] = useState<boolean>(() => {
    return localStorage.getItem(SIDEBAR_KEY) === "1";
  });
  useEffect(() => {
    localStorage.setItem(SIDEBAR_KEY, collapsed ? "1" : "0");
  }, [collapsed]);

  const filteredNav = navItems.filter((i) => !i.adminOnly || isAdmin);
  const { data: lowStock = [] } = useLowStockProducts();
  const lowStockCount = lowStock.length;

  return (
    <TooltipProvider delayDuration={200}>
      <div className="min-h-screen flex bg-mesh">
        {/* Sidebar (desktop) */}
        <motion.aside
          initial={false}
          animate={{ width: collapsed ? SIDEBAR_COLLAPSED : SIDEBAR_EXPANDED }}
          transition={{ type: "spring", stiffness: 260, damping: 30 }}
          className="hidden md:flex flex-col border-r bg-card/70 backdrop-blur-sm sticky top-0 h-screen relative"
        >
          {/* Header */}
          <div
            className={cn(
              "border-b h-16 flex items-center shrink-0 overflow-hidden",
              collapsed ? "justify-center px-2" : "px-4",
            )}
          >
            <Logo withText={!collapsed} />
          </div>

          {/* Floating collapse/expand button on the right border */}
          <Tooltip>
            <TooltipTrigger asChild>
              <motion.button
                type="button"
                onClick={() => setCollapsed((c) => !c)}
                aria-label={collapsed ? "Expandir sidebar" : "Colapsar sidebar"}
                whileHover={{ scale: 1.15, x: 1 }}
                whileTap={{ scale: 0.85 }}
                transition={{ type: "spring", stiffness: 400, damping: 18 }}
                className="absolute -right-3.5 top-20 z-20 size-7 rounded-full bg-card border border-border shadow-md flex items-center justify-center text-muted-foreground hover:text-brand hover:border-brand/40 hover:shadow-lg hover:shadow-brand/20 focus:outline-none focus:ring-2 focus:ring-brand/30"
              >
                <motion.div
                  animate={{ rotate: collapsed ? 0 : 180 }}
                  transition={{ type: "spring", stiffness: 250, damping: 22 }}
                  className="flex"
                >
                  <ChevronRight className="size-4" />
                </motion.div>
              </motion.button>
            </TooltipTrigger>
            <TooltipContent side="right">
              {collapsed ? "Expandir" : "Colapsar"}
            </TooltipContent>
          </Tooltip>

          {/* Search / Command palette trigger */}
          <div className="py-3 px-3 shrink-0">
            {collapsed ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={openCommandPalette}
                    aria-label="Buscar"
                    className="flex items-center justify-center w-full h-10 rounded-md text-muted-foreground font-medium hover:bg-accent hover:text-foreground transition-colors"
                  >
                    <Command className="size-5 shrink-0" strokeWidth={2.25} />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right">Buscar (⌘K)</TooltipContent>
              </Tooltip>
            ) : (
              <Button
                variant="outline"
                className="w-full justify-between text-muted-foreground hover:text-foreground h-10"
                onClick={openCommandPalette}
              >
                <span className="text-xs">Buscar...</span>
                <kbd className="text-[10px] bg-muted rounded px-1.5 py-0.5">⌘K</kbd>
              </Button>
            )}
          </div>

          {/* Nav */}
          <nav className="flex-1 space-y-1 overflow-y-auto overflow-x-hidden px-3">
            {filteredNav.map((item) => (
              <NavRow
                key={item.to}
                {...item}
                collapsed={collapsed}
                badge={item.to === "/produtos" ? lowStockCount : undefined}
              />
            ))}

            <div className="pt-3">
              <NavRow
                to="/vendas/nova"
                label="Nova venda"
                icon={Plus}
                collapsed={collapsed}
                primary
              />
            </div>
          </nav>

          {/* Footer */}
          <div className="border-t py-3 px-3 space-y-1 shrink-0">
            <ThemeToggle collapsed={collapsed} />
            <UserMenu collapsed={collapsed} />
          </div>
        </motion.aside>

        {/* Main */}
        <main className="flex-1 min-w-0 flex flex-col">
          {/* Mobile top bar */}
          <header className="md:hidden sticky top-0 z-30 bg-card/80 backdrop-blur-sm border-b px-4 py-3 flex items-center justify-between">
            <Logo />
            <div className="flex items-center gap-1">
              <NotificationsPopover />
              <UserMenu />
            </div>
          </header>

          {/* Desktop top bar */}
          <header className="hidden md:flex sticky top-0 z-30 bg-background/70 backdrop-blur-md border-b px-6 py-3 items-center justify-between gap-4">
            <div className="flex flex-col">
              <Breadcrumbs />
              <div className="text-xs text-muted-foreground mt-0.5 flex items-center gap-2">
                <span>{greeting(user?.name)}</span>
                <span aria-hidden>·</span>
                <LiveDot />
              </div>
            </div>
            <div className="flex items-center gap-1">
              <NotificationsPopover />
            </div>
          </header>

          <div className="px-4 md:px-8 py-6 md:py-8 pb-20 md:pb-8 max-w-6xl w-full mx-auto">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </div>
        </main>

        <MobileNav />
      </div>
    </TooltipProvider>
  );
}
