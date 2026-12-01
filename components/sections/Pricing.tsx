"use client";

import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import { useStaggerVariants } from "@/components/ui/Reveal";
import { Container, SectionHeading } from "@/components/ui/SectionHeading";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { SELECT_TOPIC_EVENT } from "@/lib/events";
import { handleAnchorClick } from "@/lib/scroll";
import { plans, pricingNote } from "@/lib/site";
import { cn, formatSoles } from "@/lib/utils";


/** Lleva al formulario y preselecciona el plan elegido. */
function choosePlan(planId: string) {
  window.dispatchEvent(new CustomEvent(SELECT_TOPIC_EVENT, { detail: `plan:${planId}` }));
}

export function Pricing() {
  const variants = useStaggerVariants();
  return (
    <section id="planes" aria-labelledby="planes-title" className="relative py-24 sm:py-32">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[60%] w-[min(90vw,900px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(202_154_86/0.1),transparent)]"
      />
      <Container>
        <SectionHeading
          id="planes-title"
          eyebrow="Planes mensuales"
          title="Un plan según tu régimen tributario"
          lead="Honorarios claros desde el primer mes. Elige el punto de partida y lo ajustamos a tu volumen real."
        />

        <motion.ul
          className="mx-auto mt-14 grid max-w-md gap-5 sm:mt-16 lg:max-w-none lg:grid-cols-3 lg:items-stretch"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        >
          {plans.map((plan, i) => (
            <motion.li key={plan.id} custom={i} variants={variants} className={cn(plan.featured && "lg:-my-4")}>
              <SpotlightCard
                tilt={3}
                className={cn(
                  "flex flex-col p-7 sm:p-8",
                  plan.featured &&
                    "border-accent/70 bg-[linear-gradient(180deg,rgb(202_154_86/0.11),transparent_45%),var(--surface)] shadow-[0_0_0_1px_rgb(202_154_86/0.25),0_30px_80px_-30px_rgb(202_154_86/0.35)] lg:py-12",
                )}
              >
                <div className="flex h-full flex-col">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-serif text-2xl font-semibold text-fg">{plan.name}</h3>
                    {plan.featured && (
                      <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-on-accent">
                        Más elegido
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm font-medium text-accent-text">{plan.regime}</p>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{plan.audience}</p>

                  <div className="mt-7 flex items-end gap-2 border-t border-line pt-7">
                    <div>
                      {plan.pricePrefix && <span className="block text-xs text-subtle">{plan.pricePrefix}</span>}
                      <span className="type-price font-serif font-semibold text-fg">{formatSoles(plan.price)}</span>
                    </div>
                    <span className="pb-1.5 text-sm text-muted">/ mes</span>
                  </div>

                  <ul className="mt-7 grid gap-3 text-[0.9375rem]">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-3">
                        <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border border-line-gold text-accent-text">
                          <Check className="size-3" strokeWidth={2.5} aria-hidden />
                        </span>
                        <span className="text-fg/85">{f}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-8">
                    <a
                      href="#contacto"
                      onClick={(e) => {
                        choosePlan(plan.id);
                        handleAnchorClick(e);
                      }}
                      className={buttonClasses(plan.featured ? "primary" : "outline", "lg", "w-full")}
                    >
                      Consultar este plan
                      <ArrowRight className="size-4" strokeWidth={2} aria-hidden />
                    </a>
                  </div>
                </div>
              </SpotlightCard>
            </motion.li>
          ))}
        </motion.ul>

        <p className="mx-auto mt-10 max-w-2xl text-center text-sm leading-relaxed text-subtle">{pricingNote}</p>
      </Container>
    </section>
  );
}
