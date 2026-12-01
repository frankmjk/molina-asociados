"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, BadgeCheck } from "lucide-react";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { ButtonLink } from "@/components/ui/Button";
import { Counter } from "@/components/ui/Counter";
import { Container } from "@/components/ui/SectionHeading";
import { useFinePointer, useMediaQuery } from "@/hooks/useMediaQuery";
import { ease } from "@/lib/motion";
import { metrics, site } from "@/lib/site";

// Three.js solo se descarga en el cliente y después del contenido crítico
const HeroScene = dynamic(() => import("@/components/three/HeroScene"), { ssr: false });

const item = (delay: number, reduce: boolean | null) => ({
  initial: { opacity: 0, y: reduce ? 0 : 20, filter: reduce ? "none" : "blur(6px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { duration: 0.9, ease: ease.out, delay },
});

export function Hero() {
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const desktop = useMediaQuery("(min-width: 1024px)");
  const tablet = useMediaQuery("(min-width: 640px)");
  const { resolvedTheme } = useTheme();
  const density = desktop ? 1 : tablet ? 0.6 : 0.38;

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] flex-col pt-[calc(var(--header-h)+env(safe-area-inset-top)+2.5rem)]"
    >
      {/* Fondo: halo dorado estático (también es el fallback si WebGL no está disponible) */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20">
        <div className="absolute right-[-20%] top-[8%] size-[min(110vw,900px)] rounded-full bg-[radial-gradient(closest-side,rgb(202_154_86/0.16),transparent)] lg:right-[-6%]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-bg" />
      </div>

      {/* Escena 3D: a la derecha en escritorio; detrás y atenuada en móvil */}
      <div
        aria-hidden
        className="pointer-events-none absolute -z-10 opacity-45 [mask-image:radial-gradient(closest-side,#000_55%,transparent)] max-lg:right-[-35%] max-lg:top-[4%] max-lg:size-[min(120vw,640px)] lg:inset-y-0 lg:left-[44%] lg:right-[-4%] lg:opacity-100 lg:[mask-image:radial-gradient(closest-side,#000_70%,transparent)]"
      >
        <HeroScene density={density} light={resolvedTheme === "light"} reduced={!!reduce} interactive={fine} />
      </div>

      <Container className="relative z-10 flex flex-1 flex-col justify-center pb-10">
        <div className="max-w-[40rem] lg:max-w-[44rem]">
          <motion.p {...item(0.15, reduce)} className="eyebrow">
            {site.tagline}
          </motion.p>

          <motion.h1 {...item(0.25, reduce)} id="hero-title" className="type-display mt-6 font-semibold text-fg">
            Tu contabilidad, en <span className="text-accent-text">manos expertas</span>.
          </motion.h1>

          <motion.p {...item(0.38, reduce)} className="type-lead mt-6 max-w-[34rem] text-muted">
            Asesoría fiscal, contabilidad, planillas y auditorías para pymes y emprendedores en Perú que quieren
            crecer sin sorpresas ni multas de SUNAT.
          </motion.p>

          <motion.div {...item(0.5, reduce)} className="mt-9 flex flex-col gap-3 min-[420px]:flex-row">
            <ButtonLink href="#contacto" size="lg" className="w-full min-[420px]:w-auto">
              Agenda una consulta gratuita
              <ArrowRight className="size-4" strokeWidth={2} aria-hidden />
            </ButtonLink>
            <ButtonLink href="#servicios" variant="outline" size="lg" className="w-full min-[420px]:w-auto">
              Ver servicios
            </ButtonLink>
          </motion.div>
        </div>
      </Container>

      {/* Barra de métricas */}
      <Container className="relative z-10 pb-[max(2rem,env(safe-area-inset-bottom))]">
        <motion.ul
          {...item(0.65, reduce)}
          aria-label="Datos del estudio"
          className="grid grid-cols-3 divide-x divide-line rounded-2xl border border-line bg-[color-mix(in_oklab,var(--surface)_55%,transparent)] backdrop-blur-md sm:max-w-2xl"
        >
          {metrics.map((m) => (
            <li key={m.label} className="flex min-w-0 flex-col gap-1.5 px-3 py-4 sm:px-6 sm:py-5">
              <span className="type-metric flex items-center gap-1.5 font-serif font-semibold text-accent-text">
                {"value" in m ? (
                  <Counter value={m.value} prefix={m.prefix} suffix={m.suffix} />
                ) : (
                  <>
                    <span className="text-[0.82em]">{m.text}</span>
                    <BadgeCheck className="hidden size-5 shrink-0 sm:block" strokeWidth={1.75} aria-hidden />
                  </>
                )}
              </span>
              <span className="text-[0.75rem] leading-snug text-muted sm:text-sm">{m.label}</span>
            </li>
          ))}
        </motion.ul>
      </Container>
    </section>
  );
}
