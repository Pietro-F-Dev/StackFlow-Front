import {
  Award,
  Coins,
  Flame,
  Gem,
  Package,
  ShoppingBag,
  Sparkles,
  Trophy,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type Tier = "bronze" | "silver" | "gold";

export interface AchievementStats {
  totalSales: number;
  totalRevenue: number;
  totalProducts: number;
  currentStreak: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  tier: Tier;
  target: number;
  current: (stats: AchievementStats) => number;
  unlocked: (stats: AchievementStats) => boolean;
}

const make = (
  id: string,
  title: string,
  description: string,
  icon: LucideIcon,
  tier: Tier,
  target: number,
  current: (s: AchievementStats) => number,
): Achievement => ({
  id,
  title,
  description,
  icon,
  tier,
  target,
  current,
  unlocked: (s) => current(s) >= target,
});

export const ACHIEVEMENTS: Achievement[] = [
  make("first-sale", "Primeira venda", "Registre a primeira venda.", Sparkles, "bronze", 1, (s) => s.totalSales),
  make("ten-sales", "Em ritmo", "Alcance 10 vendas.", ShoppingBag, "silver", 10, (s) => s.totalSales),
  make("hundred-sales", "Centurião", "Atinja 100 vendas registradas.", Trophy, "gold", 100, (s) => s.totalSales),

  make("revenue-1k", "Primeiro mil", "Acumule R$ 1.000 em receita.", Coins, "bronze", 100_000, (s) => s.totalRevenue),
  make("revenue-10k", "Cinco zeros", "Acumule R$ 10.000 em receita.", Award, "silver", 1_000_000, (s) => s.totalRevenue),
  make("revenue-100k", "Seis dígitos", "Acumule R$ 100.000 em receita.", Gem, "gold", 10_000_000, (s) => s.totalRevenue),

  make("catalog-5", "Começo de catálogo", "Cadastre 5 produtos.", Package, "bronze", 5, (s) => s.totalProducts),
  make("catalog-20", "Catálogo robusto", "Cadastre 20 produtos.", Package, "silver", 20, (s) => s.totalProducts),

  make("streak-7", "Semana cheia", "Mantenha 7 dias consecutivos com vendas.", Flame, "gold", 7, (s) => s.currentStreak),
];

export const tierStyles: Record<Tier, { ring: string; bg: string; text: string; label: string }> = {
  bronze: {
    ring: "ring-amber-700/40",
    bg: "from-amber-700/20 to-amber-900/10",
    text: "text-amber-700 dark:text-amber-400",
    label: "Bronze",
  },
  silver: {
    ring: "ring-slate-400/50",
    bg: "from-slate-300/20 to-slate-500/10",
    text: "text-slate-600 dark:text-slate-300",
    label: "Prata",
  },
  gold: {
    ring: "ring-yellow-500/60",
    bg: "from-yellow-400/25 to-amber-600/15",
    text: "text-yellow-700 dark:text-yellow-400",
    label: "Ouro",
  },
};
