import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { Trophy } from "lucide-react";
import { ACHIEVEMENTS, type AchievementStats } from "@/lib/achievements";
import { useSalesList } from "./useSales";
import { useProductsList } from "./useProducts";
import { useAuth } from "./useAuth";
import { fireConfetti } from "@/lib/confetti";
import { sound } from "@/lib/sound";

const STORAGE_PREFIX = "stockflow.achievements";

interface AchievementsContextValue {
  unlockedIds: Set<string>;
  stats: AchievementStats;
}

const Ctx = createContext<AchievementsContextValue | null>(null);

function loadUnlocked(userId: string | undefined): Set<string> {
  if (!userId) return new Set();
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}.${userId}`);
    if (!raw) return new Set();
    const arr = JSON.parse(raw) as string[];
    return new Set(arr);
  } catch {
    return new Set();
  }
}

function persistUnlocked(userId: string, ids: Set<string>) {
  localStorage.setItem(`${STORAGE_PREFIX}.${userId}`, JSON.stringify([...ids]));
}

function computeStreak(dates: string[]): number {
  if (dates.length === 0) return 0;
  const days = new Set(dates.map((d) => d.slice(0, 10)));
  const today = new Date();
  let streak = 0;
  const cursor = new Date(today);
  for (;;) {
    const iso = cursor.toISOString().slice(0, 10);
    if (days.has(iso)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      if (streak === 0 && iso === today.toISOString().slice(0, 10)) {
        cursor.setDate(cursor.getDate() - 1);
        continue;
      }
      break;
    }
  }
  return streak;
}

export function AchievementsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { data: sales } = useSalesList({ page: 1, limit: 500 });
  const { data: products } = useProductsList({ page: 1, limit: 200 });
  const [unlockedIds, setUnlockedIds] = useState<Set<string>>(() => loadUnlocked(user?.id));
  const initialLoadRef = useRef(true);
  const lastUserIdRef = useRef<string | undefined>(user?.id);

  useEffect(() => {
    if (lastUserIdRef.current !== user?.id) {
      lastUserIdRef.current = user?.id;
      initialLoadRef.current = true;
      setUnlockedIds(loadUnlocked(user?.id));
    }
  }, [user?.id]);

  const stats = useMemo<AchievementStats>(() => {
    const activeSales = sales?.data.filter((s) => !s.cancelledAt) ?? [];
    const totalSales = activeSales.length;
    const totalRevenue = activeSales.reduce((s, x) => s + x.totalPaid, 0);
    const totalProducts = products?.total ?? products?.data.length ?? 0;
    const currentStreak = computeStreak(activeSales.map((s) => s.date));
    return { totalSales, totalRevenue, totalProducts, currentStreak };
  }, [sales, products]);

  useEffect(() => {
    if (!user?.id) return;
    if (!sales || !products) return;

    const newlyUnlocked: string[] = [];
    const next = new Set(unlockedIds);
    for (const a of ACHIEVEMENTS) {
      if (!next.has(a.id) && a.unlocked(stats)) {
        next.add(a.id);
        newlyUnlocked.push(a.id);
      }
    }

    if (newlyUnlocked.length === 0) return;

    persistUnlocked(user.id, next);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUnlockedIds(next);

    if (initialLoadRef.current) {
      initialLoadRef.current = false;
      return;
    }

    newlyUnlocked.forEach((id, idx) => {
      const ach = ACHIEVEMENTS.find((a) => a.id === id);
      if (!ach) return;
      setTimeout(() => {
        toast.success(`Conquista desbloqueada: ${ach.title}`, {
          description: ach.description,
          icon: <Trophy className="size-4 text-yellow-500" />,
          duration: 4500,
        });
        sound.success();
        fireConfetti();
      }, idx * 350);
    });
  }, [stats, sales, products, user?.id, unlockedIds]);

  useEffect(() => {
    if (!sales || !products) return;
    initialLoadRef.current = false;
  }, [sales, products]);

  const value = useMemo(() => ({ unlockedIds, stats }), [unlockedIds, stats]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAchievements() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAchievements precisa estar dentro de <AchievementsProvider>");
  return ctx;
}
