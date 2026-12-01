"use client";

import { useSyncExternalStore } from "react";

/** Suscripción a una media query, segura para SSR (devuelve `false` en el servidor). */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Puntero preciso con hover real (mouse/trackpad). Los efectos de hover se limitan a esto. */
export const useFinePointer = () => useMediaQuery("(hover: hover) and (pointer: fine)");
