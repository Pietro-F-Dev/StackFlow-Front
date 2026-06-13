import { useEffect } from "react";
import { motion } from "framer-motion";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AnimatedCheck } from "@/components/AnimatedCheck";
import { formatCents } from "@/lib/format";
import { fireConfetti } from "@/lib/confetti";
import { sound } from "@/lib/sound";

interface Props {
  open: boolean;
  onClose: () => void;
  grossTotal: number;
  itemCount: number;
  onNewSale: () => void;
  onViewSales: () => void;
}

const HIGH_VALUE_THRESHOLD = 10000;

export function SaleConfirmationDialog({
  open,
  onClose,
  grossTotal,
  itemCount,
  onNewSale,
  onViewSales,
}: Props) {
  useEffect(() => {
    if (open) {
      sound.success();
      if (grossTotal >= HIGH_VALUE_THRESHOLD) {
        const t = setTimeout(fireConfetti, 120);
        return () => clearTimeout(t);
      }
    }
  }, [open, grossTotal]);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-sm text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.05 }}
          className="mx-auto size-16 rounded-full bg-gradient-to-br from-brand-500 to-accent-brand flex items-center justify-center shadow-lg shadow-brand-500/30 text-white"
        >
          <AnimatedCheck size={40} strokeWidth={3.5} />
        </motion.div>
        <DialogTitle className="text-xl mt-2">Venda registrada!</DialogTitle>
        <DialogDescription>
          {itemCount} {itemCount === 1 ? "item" : "itens"} ·{" "}
          <span className="font-semibold text-foreground tabular-nums">
            {formatCents(grossTotal)}
          </span>
        </DialogDescription>
        <div className="flex flex-col gap-2 pt-2">
          <Button onClick={onNewSale} size="lg" className="w-full">
            Nova venda
          </Button>
          <Button onClick={onViewSales} variant="outline" className="w-full">
            Ver histórico
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
