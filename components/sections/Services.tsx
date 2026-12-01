"use client";

import { motion } from "framer-motion";
import { BookOpenText, Building2, Calculator, Check, ShieldCheck, UsersRound, type LucideIcon } from "lucide-react";
import { useStaggerVariants } from "@/components/ui/Reveal";
import { Container, SectionHeading } from "@/components/ui/SectionHeading";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { services, type ServiceIcon } from "@/lib/site";
import { cn } from "@/lib/utils";

const icons: Record<ServiceIcon, LucideIcon> = {
  fiscal: Calculator,
  contabilidad: BookOpenText,
  auditoria: ShieldCheck,
  constitucion: Building2,
  planillas: UsersRound,
};

/* Bento de 6 columnas: 2 tarjetas anchas arriba, 3 abajo. Sin huérfanas en ningún ancho. */
const span = ["lg:col-span-3", "lg:col-span-3", "lg:col-span-2", "lg:col-span-2", "md:col-span-2 lg:col-span-2"];

export function Services() {
  const variants = useStaggerVariants();
  return (
    <section id="servicios" aria-labelledby="servicios-title" className="py-24 sm:py-32">
      <Container>
        <SectionHeading
          id="servicios-title"
          eyebrow="Qué hacemos"
          title="Servicios para cada etapa de tu negocio"
          lead="Desde la constitución hasta la auditoría, con un equipo que responde tus dudas en el día."
        />

        <motion.ul
          className="mt-14 grid gap-4 sm:mt-16 md:grid-cols-2 lg:grid-cols-6 lg:gap-5"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        >
          {services.map((s, i) => {
            const Icon = icons[s.icon];
            const wide = i < 2;
            return (
              <motion.li key={s.id} custom={i} variants={variants} className={cn(span[i])}>
                <SpotlightCard className="p-6 sm:p-8">
                  <div className="flex h-full flex-col">
                    <div className="flex items-start justify-between gap-4">
                      <span className="grid size-12 place-items-center rounded-2xl border border-line-gold bg-[rgb(202_154_86/0.07)] text-accent-text">
                        <Icon className="size-[22px]" strokeWidth={1.5} aria-hidden />
                      </span>
                      <span className="tabular font-serif text-sm text-subtle" aria-hidden>
                        0{i + 1}
                      </span>
                    </div>
                    <h3 className="type-h3 mt-7 font-semibold text-fg">{s.title}</h3>
                    <p className={cn("mt-3 leading-relaxed text-muted", wide && "lg:max-w-md")}>{s.description}</p>
                    <ul className="mt-6 grid gap-2.5 border-t border-line pt-5 text-sm text-fg/85">
                      {s.points.map((p) => (
                        <li key={p} className="flex items-start gap-2.5">
                          <Check className="mt-0.5 size-4 shrink-0 text-accent-text" strokeWidth={2} aria-hidden />
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </SpotlightCard>
              </motion.li>
            );
          })}
        </motion.ul>
      </Container>
    </section>
  );
}
