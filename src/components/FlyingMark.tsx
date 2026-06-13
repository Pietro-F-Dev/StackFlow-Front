import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";

interface Fly {
  id: number;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
}

interface Props {
  flies: Fly[];
}

export function FlyingMark({ flies }: Props) {
  return (
    <div className="fixed inset-0 pointer-events-none z-[60]">
      <AnimatePresence>
        {flies.map((f) => (
          <motion.div
            key={f.id}
            initial={{ x: f.fromX, y: f.fromY, scale: 0.6, opacity: 0 }}
            animate={{
              x: [f.fromX, (f.fromX + f.toX) / 2, f.toX],
              y: [f.fromY, Math.min(f.fromY, f.toY) - 60, f.toY],
              scale: [0.8, 1.1, 0.4],
              opacity: [1, 1, 0],
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            style={{ position: "absolute", left: 0, top: 0 }}
          >
            <div className="size-9 rounded-full bg-gradient-to-br from-brand-500 to-accent-brand text-brand-foreground flex items-center justify-center shadow-lg">
              <Plus className="size-4" />
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
