import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { DollarSign, ShoppingBag, TrendingUp, X, Package } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import { ParticlesBackground } from "@/components/ParticlesBackground";
import { formatCents } from "@/lib/format";

interface Slide {
  label: string;
  value: number;
  formatter: (n: number) => string;
  icon: LucideIcon;
  accent: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  data: {
    grossRevenue: number;
    netRevenue: number;
    salesCount: number;
    itemsSold: number;
  } | null;
  monthLabel: string;
}

const ROTATE_MS = 5000;

export function PresentationMode({ open, onClose, data, monthLabel }: Props) {
  const [index, setIndex] = useState(0);

  const slides: Slide[] = data
    ? [
        {
          label: "Receita bruta",
          value: data.grossRevenue,
          formatter: formatCents,
          icon: DollarSign,
          accent: "from-brand-500 to-emerald-400",
        },
        {
          label: "Receita líquida",
          value: data.netRevenue,
          formatter: formatCents,
          icon: TrendingUp,
          accent: "from-violet-500 to-fuchsia-400",
        },
        {
          label: "Vendas",
          value: data.salesCount,
          formatter: (n) => n.toLocaleString("pt-BR"),
          icon: ShoppingBag,
          accent: "from-blue-500 to-cyan-400",
        },
        {
          label: "Itens vendidos",
          value: data.itemsSold,
          formatter: (n) => n.toLocaleString("pt-BR"),
          icon: Package,
          accent: "from-amber-500 to-orange-400",
        },
      ]
    : [];

  useEffect(() => {
    if (!open || slides.length === 0) return;
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, ROTATE_MS);
    return () => clearInterval(id);
  }, [open, slides.length]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setIndex((i) => (i + 1) % slides.length);
      if (e.key === "ArrowLeft")
        setIndex((i) => (i - 1 + slides.length) % slides.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, slides.length, onClose]);

  if (!open || slides.length === 0) return null;

  const current = slides[index];
  const Icon = current.icon;

  return (
    <div className="fixed inset-0 z-[100] bg-background overflow-hidden">
      <div className="absolute inset-0 opacity-60">
        <ParticlesBackground density={0.00012} />
      </div>

      <div className="absolute top-4 right-4 z-10">
        <Button variant="ghost" size="icon" onClick={onClose} aria-label="Sair do modo apresentação">
          <X className="size-5" />
        </Button>
      </div>

      <div className="absolute top-4 left-4 z-10 text-sm text-muted-foreground">
        {monthLabel} · Modo apresentação
      </div>

      <div className="relative z-10 h-full flex flex-col items-center justify-center px-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -30, scale: 0.95 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center text-center"
          >
            <div
              className={`size-24 rounded-3xl bg-gradient-to-br ${current.accent} flex items-center justify-center shadow-2xl mb-8`}
            >
              <Icon className="size-12 text-white" strokeWidth={2.5} />
            </div>

            <div className="text-lg md:text-xl text-muted-foreground uppercase tracking-widest mb-4">
              {current.label}
            </div>

            <div className="text-6xl md:text-8xl lg:text-9xl font-bold tabular-nums leading-none">
              <AnimatedNumber
                value={current.value}
                format={current.formatter}
                duration={0.8}
              />
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="absolute bottom-12 flex gap-2">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              aria-label={`Slide ${i + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                i === index
                  ? "w-10 bg-foreground"
                  : "w-1.5 bg-muted-foreground/40 hover:bg-muted-foreground/70"
              }`}
            />
          ))}
        </div>

        <div className="absolute bottom-4 text-xs text-muted-foreground">
          ESC para sair · ← → para navegar
        </div>
      </div>
    </div>
  );
}
