import { animate, useMotionValue, useTransform } from "framer-motion";
import { motion } from "framer-motion";
import { useEffect } from "react";

interface Props {
  value: number;
  format?: (n: number) => string;
  duration?: number;
  className?: string;
}

export function AnimatedNumber({ value, format = (n) => n.toLocaleString("pt-BR"), duration = 0.8, className }: Props) {
  const mv = useMotionValue(0);
  const display = useTransform(mv, (latest) => format(Math.round(latest)));

  useEffect(() => {
    const controls = animate(mv, value, { duration, ease: "easeOut" });
    return controls.stop;
  }, [value, duration, mv]);

  return <motion.span className={className}>{display}</motion.span>;
}
