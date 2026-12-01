"use client";

import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { useRef, useState } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { Container, SectionHeading } from "@/components/ui/SectionHeading";
import { spring } from "@/lib/motion";
import { steps } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * Timeline de 3 pasos: una línea dorada se llena con el scroll y enciende cada paso
 * al alcanzarlo. Al pasar el cursor o enfocar un paso, este se destaca.
 * Horizontal en escritorio, vertical en móvil.
 */
export function Process() {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 55%"] });
  const progress = useSpring(scrollYProgress, spring.progress);
  const [reached, setReached] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setReached(v >= 0.98 ? 3 : v >= 0.5 ? 2 : v > 0.02 ? 1 : 0);
  });

  const line = reduce ? scrollYProgress : progress;

  return (
    <section id="proceso" aria-labelledby="proceso-title" className="border-y border-line bg-surface-2 py-24 sm:py-32">
      <Container>
        <SectionHeading
          id="proceso-title"
          eyebrow="Cómo trabajamos"
          title="Más de 10 años acompañando pymes y emprendedores"
          lead="Somos contadores colegiados que traducen las normas tributarias al lenguaje de tu negocio. 100% en remoto, con reportes mensuales y respuesta directa por WhatsApp o correo."
        />

        <ol ref={ref} className="relative mt-16 grid gap-10 sm:mt-20 lg:grid-cols-3 lg:gap-8">
          {/* Riel + relleno: vertical en móvil, horizontal en escritorio */}
          <span aria-hidden className="absolute bottom-6 left-[23px] top-6 w-px bg-line lg:hidden" />
          <motion.span
            aria-hidden
            style={{ scaleY: line }}
            className="absolute bottom-6 left-[23px] top-6 w-px origin-top bg-accent lg:hidden"
          />
          <span aria-hidden className="absolute left-[16.67%] right-[16.67%] top-6 hidden h-px bg-line lg:block" />
          <motion.span
            aria-hidden
            style={{ scaleX: line }}
            className="absolute left-[16.67%] right-[16.67%] top-6 hidden h-px origin-left bg-accent lg:block"
          />

          {steps.map((step, i) => {
            const on = reached > i;
            const focus = hovered === i;
            return (
              <Reveal as="li" key={step.title} delay={i * 0.06} className="relative">
                <div
                  tabIndex={0}
                  onPointerEnter={() => setHovered(i)}
                  onPointerLeave={() => setHovered(null)}
                  onFocus={() => setHovered(i)}
                  onBlur={() => setHovered(null)}
                  className="group flex gap-6 rounded-2xl outline-offset-8 lg:flex-col lg:items-center lg:text-center"
                >
                  <span
                    className={cn(
                      "relative z-10 grid size-12 shrink-0 place-items-center rounded-full border font-serif text-lg font-semibold transition-[background-color,border-color,color,box-shadow,transform] duration-500 ease-[var(--ease-out)]",
                      on
                        ? "border-accent bg-accent text-on-accent shadow-[0_0_0_6px_rgb(202_154_86/0.12)]"
                        : "border-line-gold bg-bg text-accent-text",
                      focus && "scale-110",
                    )}
                  >
                    {i + 1}
                  </span>
                  <div className="pt-2 lg:max-w-xs lg:pt-4">
                    <h3
                      className={cn(
                        "type-h3 font-semibold transition-colors duration-300",
                        on || focus ? "text-fg" : "text-fg/70",
                      )}
                    >
                      {step.title}
                    </h3>
                    <p className="mt-3 leading-relaxed text-muted">{step.text}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}
