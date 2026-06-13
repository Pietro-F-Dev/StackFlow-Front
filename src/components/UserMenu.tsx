import { LogOut, Settings, User as UserIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

const initials = (name?: string) =>
  (name ?? "?")
    .split(" ")
    .map((s) => s[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export function UserMenu({ collapsed = false }: { collapsed?: boolean }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const trigger = (
    <DropdownMenuTrigger asChild>
      <button
        className={cn(
          "flex items-center h-10 w-full rounded-md hover:bg-accent transition-colors",
          collapsed ? "justify-center" : "gap-2 px-2",
        )}
      >
        <span className="size-8 rounded-full overflow-hidden bg-gradient-to-br from-brand-500 to-accent-brand text-white flex items-center justify-center text-xs font-semibold shrink-0">
          {user?.avatarUrl ? (
            <img src={user.avatarUrl} alt="" className="size-full object-cover" />
          ) : (
            initials(user?.name)
          )}
        </span>
        {!collapsed && (
          <span className="text-left min-w-0 flex-1 overflow-hidden">
            <span className="block text-sm font-medium truncate text-foreground">
              {user?.name}
            </span>
            <span className="block text-xs text-muted-foreground capitalize truncate">
              {user?.role === "admin" ? "Admin" : "Vendedor"}
            </span>
          </span>
        )}
      </button>
    </DropdownMenuTrigger>
  );

  return (
    <DropdownMenu>
      {collapsed ? (
        <Tooltip>
          <TooltipTrigger asChild>{trigger}</TooltipTrigger>
          <TooltipContent side="right">
            {user?.name} · {user?.role === "admin" ? "Admin" : "Vendedor"}
          </TooltipContent>
        </Tooltip>
      ) : (
        trigger
      )}
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium">{user?.name}</p>
            <p className="text-xs text-muted-foreground">{user?.email}</p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => navigate("/configuracoes#perfil")}>
          <UserIcon className="size-4" />
          Perfil
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => navigate("/configuracoes")}>
          <Settings className="size-4" />
          Configurações
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={logout} className="text-destructive">
          <LogOut className="size-4" />
          Sair
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
