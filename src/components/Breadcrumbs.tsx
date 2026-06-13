import { Link, useLocation } from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";

const labels: Record<string, string> = {
  produtos: "Produtos",
  vendas: "Vendas",
  nova: "Nova",
  movimentacoes: "Movimentações",
};

export function Breadcrumbs() {
  const { pathname } = useLocation();
  const parts = pathname.split("/").filter(Boolean);

  if (parts.length === 0) return null;

  return (
    <nav className="flex items-center gap-1 text-xs text-muted-foreground" aria-label="Breadcrumbs">
      <Link to="/" className="hover:text-foreground inline-flex items-center gap-1">
        <Home className="size-3" />
        Dashboard
      </Link>
      {parts.map((p, idx) => {
        const path = "/" + parts.slice(0, idx + 1).join("/");
        const isLast = idx === parts.length - 1;
        return (
          <span key={path} className="inline-flex items-center gap-1">
            <ChevronRight className="size-3" />
            {isLast ? (
              <span className="text-foreground font-medium">{labels[p] ?? p}</span>
            ) : (
              <Link to={path} className="hover:text-foreground">
                {labels[p] ?? p}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
