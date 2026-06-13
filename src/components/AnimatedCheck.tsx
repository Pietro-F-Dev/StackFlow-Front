import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface Props {
  size?: number;
  className?: string;
  strokeWidth?: number;
}

export function AnimatedCheck({ size = 40, className, strokeWidth = 3 }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      className={cn("text-current", className)}
    >
      <motion.circle
        cx="20"
        cy="20"
        r="18"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        initial={{ pathLength: 0, opacity: 0.4 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      />
      <motion.path
        d="M12 21 L18 27 L29 14"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.35, ease: "easeOut", delay: 0.3 }}
      />
    </svg>
  );
}
