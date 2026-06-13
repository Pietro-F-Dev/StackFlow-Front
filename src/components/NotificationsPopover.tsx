import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Bell, BellOff, Check, CheckCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { useNotifications } from "@/hooks/useNotifications";
import { cn } from "@/lib/utils";

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60_000);
  if (min < 1) return "agora";
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h}h`;
  const d = Math.floor(h / 24);
  return `${d}d`;
}

export function NotificationsPopover() {
  const navigate = useNavigate();
  const { items, unreadCount, markRead, markAllRead, dismiss, dismissAll } =
    useNotifications();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open || unreadCount === 0) return;
    const t = window.setTimeout(() => markAllRead(), 1500);
    return () => window.clearTimeout(t);
  }, [open, unreadCount, markAllRead]);

  const total = items.length;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label="Notificações">
          <motion.div
            animate={unreadCount > 0 ? { rotate: [0, -10, 10, -6, 6, 0] } : undefined}
            transition={{ duration: 0.6, repeat: unreadCount > 0 ? Infinity : 0, repeatDelay: 3 }}
          >
            <Bell className="size-4" />
          </motion.div>
          <AnimatePresence>
            {unreadCount > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="absolute -top-0.5 -right-0.5 min-w-4 h-4 rounded-full bg-destructive text-destructive-foreground text-[10px] font-semibold flex items-center justify-center px-1 ring-2 ring-background tabular-nums"
              >
                {unreadCount > 9 ? "9+" : unreadCount}
              </motion.span>
            )}
          </AnimatePresence>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-96 p-0">
        <div className="px-4 py-3 border-b flex items-center justify-between gap-2">
          <div>
            <div className="text-sm font-semibold">Notificações</div>
            <div className="text-xs text-muted-foreground">
              {total === 0
                ? "Nenhuma notificação"
                : `${total} ${total === 1 ? "item" : "itens"} · ${unreadCount} não ${unreadCount === 1 ? "lida" : "lidas"}`}
            </div>
          </div>
          <div className="flex gap-1">
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs gap-1"
                onClick={markAllRead}
                title="Marcar todas como lidas"
              >
                <CheckCheck className="size-3.5" />
                Lidas
              </Button>
            )}
            {total > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs gap-1 text-destructive hover:text-destructive"
                onClick={dismissAll}
                title="Limpar todas"
              >
                <BellOff className="size-3.5" />
                Limpar
              </Button>
            )}
          </div>
        </div>

        <div className="max-h-96 overflow-y-auto">
          {total === 0 ? (
            <div className="px-4 py-12 text-center text-sm text-muted-foreground flex flex-col items-center gap-2">
              <div className="size-12 rounded-full bg-muted flex items-center justify-center">
                <Check className="size-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="font-medium text-foreground">Tudo em ordem!</div>
              <div className="text-xs">Sem alertas no momento.</div>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {items.map((n) => (
                <motion.div
                  key={n.id}
                  layout
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 100, height: 0 }}
                  transition={{ duration: 0.18 }}
                  className={cn(
                    "group flex items-start gap-3 px-4 py-3 border-b last:border-0 transition-colors",
                    !n.read && "bg-brand/5",
                  )}
                >
                  <div
                    className="size-9 rounded-md bg-amber-500/15 flex items-center justify-center shrink-0 relative"
                    aria-hidden
                  >
                    <AlertTriangle className="size-4 text-amber-600 dark:text-amber-400" />
                    {!n.read && (
                      <span className="absolute -top-0.5 -left-0.5 size-2 rounded-full bg-brand ring-2 ring-background" />
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      markRead(n.id);
                      setOpen(false);
                      navigate(n.href);
                    }}
                    className="flex-1 min-w-0 text-left"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-sm font-medium truncate">{n.title}</div>
                      <span className="text-[10px] text-muted-foreground shrink-0">
                        {relativeTime(n.ts)}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground">{n.description}</div>
                    <Badge variant="warning" className="mt-1.5 text-[10px]">
                      Estoque baixo
                    </Badge>
                  </button>
                  <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                    {!n.read && (
                      <Button
                        size="icon"
                        variant="ghost"
                        className="size-6"
                        onClick={(e) => {
                          e.stopPropagation();
                          markRead(n.id);
                        }}
                        title="Marcar como lida"
                        aria-label="Marcar como lida"
                      >
                        <Check className="size-3" />
                      </Button>
                    )}
                    <Button
                      size="icon"
                      variant="ghost"
                      className="size-6 hover:text-destructive"
                      onClick={(e) => {
                        e.stopPropagation();
                        dismiss(n.id);
                      }}
                      title="Dispensar"
                      aria-label="Dispensar notificação"
                    >
                      <X className="size-3" />
                    </Button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
