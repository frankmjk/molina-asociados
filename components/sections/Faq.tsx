import { MessageCircle } from "lucide-react";
import { Accordion } from "@/components/ui/Accordion";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { Container, SectionHeading } from "@/components/ui/SectionHeading";
import { faqs, whatsappHref } from "@/lib/site";

export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="py-24 sm:py-32">
      <Container className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionHeading
            id="faq-title"
            align="start"
            eyebrow="Resolvemos tus dudas"
            title="Preguntas frecuentes"
            lead="Nuevo RUS, RER, Régimen MYPE Tributario o Régimen General: te explicamos cuál te conviene y por qué."
          />
          <Reveal delay={0.1} className="mt-8">
            <ButtonLink href={whatsappHref("Hola, tengo una consulta tributaria.")} variant="outline">
              <MessageCircle className="size-[18px]" strokeWidth={1.75} aria-hidden />
              ¿Otra duda? Pregúntanos
            </ButtonLink>
          </Reveal>
        </div>
        <Reveal delay={0.05}>
          <Accordion items={faqs} />
        </Reveal>
      </Container>
    </section>
  );
}
