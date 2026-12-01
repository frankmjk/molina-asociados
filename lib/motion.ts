import type { Transition } from "framer-motion";

/** Curvas personalizadas: las de CSS por defecto son demasiado débiles. */
export const ease = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.77, 0, 0.175, 1],
  drawer: [0.32, 0.72, 0, 1],
} as const satisfies Record<string, [number, number, number, number]>;

export const spring = {
  /** Interacciones decorativas que siguen al cursor (tilt). */
  tilt: { stiffness: 170, damping: 20, mass: 0.5 },
  /** Barra de progreso de lectura. */
  progress: { stiffness: 220, damping: 34, restDelta: 0.001 },
  /** Elementos de UI que cambian de estado. */
  ui: { type: "spring", duration: 0.45, bounce: 0.12 } satisfies Transition,
} as const;

export const duration = {
  enter: 0.6,
  sheetIn: 0.48,
  sheetOut: 0.28,
} as const;
