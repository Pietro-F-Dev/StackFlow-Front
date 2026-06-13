import { motion } from "framer-motion";
import type { ReactNode } from "react";

interface Props {
  trigger: unknown;
  children: ReactNode;
  className?: string;
}

export function Shake({ trigger, children, className }: Props) {
  return (
    <motion.div
      key={String(trigger ?? "")}
      animate={trigger ? { x: [0, -6, 6, -4, 4, 0] } : undefined}
      transition={{ duration: 0.35, ease: "easeInOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
