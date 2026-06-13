import { NavLink } from "react-router-dom";
import { ArrowLeftRight, LayoutDashboard, Package, ShoppingCart } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

const items = [
  { to: "/", label: "Início", icon: LayoutDashboard, end: true },
  { to: "/produtos", label: "Produtos", icon: Package },
  { to: "/vendas", label: "Vendas", icon: ShoppingCart },
  { to: "/movimentacoes", label: "Estoque", icon: ArrowLeftRight, adminOnly: true },
];

export function MobileNav() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const filtered = items.filter((i) => !i.adminOnly || isAdmin);

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-card border-t flex justify-around py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]">
      {filtered.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            cn(
              "flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-md text-xs",
              isActive ? "text-brand" : "text-muted-foreground",
            )
          }
        >
          <Icon className="size-5" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
