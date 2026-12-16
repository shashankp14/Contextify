"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

/** Keep the same short entry motion across Studio steps and page panels. */
export function Enter({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { y: 12, opacity: 0.5 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: reduced ? 0 : 0.3, ease: [0.18, 0.8, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}
