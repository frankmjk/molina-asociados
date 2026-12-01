"use client";

import { Plus } from "lucide-react";
import { useId, useState } from "react";
import { cn } from "@/lib/utils";

type Item = { q: string; a: string };

/**
 * Acordeón de apertura única. La altura se anima con grid-template-rows (transición CSS
 * interrumpible): si el usuario abre y cierra rápido, retoma desde donde estaba.
 */
export function Accordion({ items, defaultOpen = 0 }: { items: Item[]; defaultOpen?: number | null }) {
  const [open, setOpen] = useState<number | null>(defaultOpen);
  const baseId = useId();

  return (
    <div className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-surface">
      {items.map((item, i) => {
        const isOpen = open === i;
        const btnId = `${baseId}-b${i}`;
        const panelId = `${baseId}-p${i}`;
        return (
          <div key={item.q} className="group relative">
            {/* Filo dorado a la izquierda del ítem abierto */}
            <span
              aria-hidden
              className={cn(
                "absolute inset-y-0 left-0 w-px origin-top bg-accent transition-transform duration-300 ease-[var(--ease-out)]",
                isOpen ? "scale-y-100" : "scale-y-0",
              )}
            />
            <h3 className="font-sans">
              <button
                id={btnId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex min-h-[4.25rem] w-full items-center justify-between gap-5 px-5 py-5 text-left sm:px-8"
              >
                <span
                  className={cn(
                    "text-[1.0625rem] font-medium leading-snug transition-colors duration-200 sm:text-lg",
                    isOpen ? "text-fg" : "text-fg/85 group-hover:text-fg",
                  )}
                >
                  {item.q}
                </span>
                <span
                  aria-hidden
                  className={cn(
                    "grid size-9 shrink-0 place-items-center rounded-full border transition-[transform,border-color,background-color,color] duration-300 ease-[var(--ease-out)]",
                    isOpen
                      ? "rotate-45 border-accent bg-accent text-on-accent"
                      : "border-line-gold text-accent-text",
                  )}
                >
                  <Plus className="size-4" strokeWidth={1.75} />
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={btnId}
              data-open={isOpen}
              className="collapse-panel"
              inert={!isOpen}
            >
              <div className="min-h-0 overflow-hidden">
                <p className="max-w-3xl px-5 pb-6 text-[0.9875rem] leading-relaxed text-muted sm:px-8">{item.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
