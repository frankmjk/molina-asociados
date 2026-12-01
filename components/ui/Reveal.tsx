"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import { ease } from "@/lib/motion";

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "li" | "article" | "section";
};

/** Entrada suave al entrar en el viewport (una sola vez). Sin movimiento con reduced-motion. */
export function Reveal({ children, className, delay = 0, as = "div" }: RevealProps) {
  const reduce = useReducedMotion();
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: reduce ? 0.2 : 0.7, ease: ease.out, delay }}
    >
      {children}
    </Comp>
  );
}

/**
 * Grupo con entrada escalonada. Delays no uniformes (rápido al inicio, se asienta después)
 * para que la cascada se sienta natural y no mecánica.
 */
const STAGGER = [0, 0.06, 0.11, 0.15, 0.18, 0.21, 0.23, 0.25];

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: ease.out, delay: STAGGER[Math.min(i, STAGGER.length - 1)] },
  }),
};

export const staggerItemReduced: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.2 } },
};

export function StaggerGroup({
  children,
  className,
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "ul" | "ol";
}) {
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
    >
      {children}
    </Comp>
  );
}

export function useStaggerVariants() {
  return useReducedMotion() ? staggerItemReduced : staggerItem;
}
