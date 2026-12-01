"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { useRef } from "react";
import { useFinePointer } from "@/hooks/useMediaQuery";
import { spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

type SpotlightCardProps = {
  children: React.ReactNode;
  className?: string;
  /** Grados máximos de inclinación. Sutil por defecto. */
  tilt?: number;
};

/**
 * Tarjeta con inclinación 3D sutil (spring) y borde dorado que sigue al cursor.
 * Solo se activa con puntero preciso; en táctil y con reduced-motion es una tarjeta estática.
 */
export function SpotlightCard({ children, className, tilt = 4 }: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const interactive = fine && !reduce;

  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(py, [0, 1], [tilt, -tilt]), spring.tilt);
  const rotateY = useSpring(useTransform(px, [0, 1], [-tilt, tilt]), spring.tilt);

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    // Variables sobre el propio elemento (no en un ancestro) para no recalcular estilos de toda la página
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
    if (interactive) {
      px.set(x);
      py.set(y);
    }
  }

  function onPointerLeave() {
    px.set(0.5);
    py.set(0.5);
  }

  return (
    <div className="[perspective:1200px]">
      <motion.div
        ref={ref}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        style={interactive ? { rotateX, rotateY, transformStyle: "preserve-3d" } : undefined}
        className={cn(
          "group/spot relative h-full rounded-3xl border border-line bg-surface shadow-card",
          className,
        )}
      >
        <span aria-hidden className="spotlight-fill" />
        <span aria-hidden className="spotlight-border" />
        <div className="relative h-full">{children}</div>
      </motion.div>
    </div>
  );
}
