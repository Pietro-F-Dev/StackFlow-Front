import { useCallback, useEffect, useMemo, useState } from "react";
import { useLowStockProducts } from "@/hooks/useProducts";
import type { Product } from "@/schemas/product";

export interface Notification {
  id: string;
  kind: "low-stock";
  title: string;
  description: string;
  href: string;
  productId?: string;
  ts: string;
  read: boolean;
}

interface PersistedState {
  read: Record<string, string>;
  dismissed: Record<string, { ts: string; qty?: number }>;
  firstSeen: Record<string, string>;
}

const STORAGE_KEY = "stockflow.notifications.v1";

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { read: {}, dismissed: {}, firstSeen: {} };
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      read: parsed.read ?? {},
      dismissed: parsed.dismissed ?? {},
      firstSeen: parsed.firstSeen ?? {},
    };
  } catch {
    return { read: {}, dismissed: {}, firstSeen: {} };
  }
}

function saveState(state: PersistedState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

function lowStockNotificationId(p: Product) {
  return `low-stock:${p.id}`;
}

export function useNotifications() {
  const { data: lowStock = [] } = useLowStockProducts();
  const [state, setState] = useState<PersistedState>(() => loadState());

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    setState((prev) => {
      const next = { ...prev, firstSeen: { ...prev.firstSeen }, dismissed: { ...prev.dismissed } };
      const activeIds = new Set<string>();
      const nowIso = new Date().toISOString();
      let mutated = false;

      for (const p of lowStock) {
        const id = lowStockNotificationId(p);
        activeIds.add(id);
        if (!next.firstSeen[id]) {
          next.firstSeen[id] = nowIso;
          mutated = true;
        }
        const dismissed = next.dismissed[id];
        if (dismissed && dismissed.qty !== undefined && p.quantity < dismissed.qty) {
          delete next.dismissed[id];
          delete next.read[id];
          next.firstSeen[id] = nowIso;
          mutated = true;
        }
      }

      // Cleanup: drop persisted entries for sources that no longer apply.
      for (const id of Object.keys(next.firstSeen)) {
        if (!activeIds.has(id)) {
          delete next.firstSeen[id];
          delete next.read[id];
          delete next.dismissed[id];
          mutated = true;
        }
      }

      return mutated ? next : prev;
    });
  }, [lowStock]);

  const items = useMemo<Notification[]>(() => {
    return lowStock
      .map<Notification | null>((p) => {
        const id = lowStockNotificationId(p);
        if (state.dismissed[id]) return null;
        return {
          id,
          kind: "low-stock",
          title: p.name,
          description: `Estoque ${p.quantity} / mínimo ${p.minStock}`,
          href: "/produtos",
          productId: p.id,
          ts: state.firstSeen[id] ?? new Date().toISOString(),
          read: !!state.read[id],
        };
      })
      .filter((n): n is Notification => n !== null)
      .sort((a, b) => {
        if (a.read !== b.read) return a.read ? 1 : -1;
        return b.ts.localeCompare(a.ts);
      });
  }, [lowStock, state]);

  const unreadCount = useMemo(() => items.filter((i) => !i.read).length, [items]);

  const markRead = useCallback((id: string) => {
    setState((prev) =>
      prev.read[id]
        ? prev
        : { ...prev, read: { ...prev.read, [id]: new Date().toISOString() } },
    );
  }, []);

  const markAllRead = useCallback(() => {
    setState((prev) => {
      const read = { ...prev.read };
      const nowIso = new Date().toISOString();
      let mutated = false;
      for (const id of Object.keys(prev.firstSeen)) {
        if (!prev.dismissed[id] && !read[id]) {
          read[id] = nowIso;
          mutated = true;
        }
      }
      return mutated ? { ...prev, read } : prev;
    });
  }, []);

  const dismiss = useCallback(
    (id: string) => {
      const productId = id.startsWith("low-stock:") ? id.slice("low-stock:".length) : undefined;
      const qty = productId
        ? lowStock.find((p) => p.id === productId)?.quantity
        : undefined;
      setState((prev) => ({
        ...prev,
        dismissed: { ...prev.dismissed, [id]: { ts: new Date().toISOString(), qty } },
      }));
    },
    [lowStock],
  );

  const dismissAll = useCallback(() => {
    setState((prev) => {
      const dismissed = { ...prev.dismissed };
      const nowIso = new Date().toISOString();
      for (const p of lowStock) {
        const id = lowStockNotificationId(p);
        dismissed[id] = { ts: nowIso, qty: p.quantity };
      }
      return { ...prev, dismissed };
    });
  }, [lowStock]);

  return { items, unreadCount, markRead, markAllRead, dismiss, dismissAll };
}
