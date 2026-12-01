"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { spring } from "@/lib/motion";

/** Barra dorada de progreso de lectura (arriba de todo). */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, spring.progress);
  const reduce = useReducedMotion();

  return (
    <motion.div
      aria-hidden
      style={{ scaleX: reduce ? scrollYProgress : smooth }}
      className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-[linear-gradient(90deg,var(--color-bronze),var(--color-gold),var(--color-champagne))]"
    />
  );
}
