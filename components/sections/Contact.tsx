import { ArrowUpRight, Clock, MapPin, MessageCircle, Mail } from "lucide-react";
import { ContactForm } from "@/components/forms/ContactForm";
import { Reveal } from "@/components/ui/Reveal";
import { Container, SectionHeading } from "@/components/ui/SectionHeading";
import { site, whatsappHref } from "@/lib/site";

export function Contact() {
  const { contact } = site;
  const a = contact.address;

  const items = [
    {
      icon: MessageCircle,
      label: "WhatsApp",
      value: contact.phoneDisplay,
      href: whatsappHref(),
      external: true,
    },
    ...(contact.email
      ? [{ icon: Mail, label: "Correo", value: contact.email, href: `mailto:${contact.email}`, external: false }]
      : []),
    {
      icon: MapPin,
      label: "Oficina",
      value: `${a.street}, ${a.district}, ${a.city}`,
      href: contact.mapLink,
      external: true,
    },
    { icon: Clock, label: "Tiempo de respuesta", value: contact.responseTime },
  ];

  return (
    <section id="contacto" aria-labelledby="contacto-title" className="border-t border-line bg-surface-2 py-24 sm:py-32">
      <Container>
        <SectionHeading
          id="contacto-title"
          eyebrow="Hablemos"
          title="Agenda tu diagnóstico gratuito"
          lead="Cuéntanos sobre tu empresa y te respondemos en menos de 24 horas hábiles."
        />

        <div className="mt-14 grid gap-6 sm:mt-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8">
          {/* Formulario primero en móvil: es la acción principal */}
          <Reveal className="lg:order-2">
            <div className="rounded-3xl border border-line bg-surface p-5 shadow-card sm:p-8 lg:p-10">
              <ContactForm />
            </div>
          </Reveal>

          <Reveal delay={0.08} className="flex flex-col gap-6 lg:order-1">
            <ul className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line">
              {items.map(({ icon: Icon, label, value, href, external }) => {
                const content = (
                  <>
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-line-gold text-accent-text">
                      <Icon className="size-[18px]" strokeWidth={1.75} aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-medium uppercase tracking-[0.14em] text-subtle">{label}</span>
                      <span className="mt-1 block text-[0.9375rem] text-fg">{value}</span>
                    </span>
                    {href && (
                      <ArrowUpRight
                        className="size-4 shrink-0 text-subtle transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent-text"
                        aria-hidden
                      />
                    )}
                  </>
                );
                return (
                  <li key={label} className="bg-surface">
                    {href ? (
                      <a
                        href={href}
                        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        className="group flex items-center gap-4 p-5 transition-colors hover:bg-[rgb(202_154_86/0.05)]"
                      >
                        {content}
                      </a>
                    ) : (
                      <div className="flex items-center gap-4 p-5">{content}</div>
                    )}
                  </li>
                );
              })}
            </ul>

            <div className="relative min-h-[260px] flex-1 overflow-hidden rounded-3xl border border-line bg-surface sm:min-h-[320px]">
              <iframe
                title={`Mapa: ${site.name}, ${a.street}, ${a.district}`}
                src={contact.mapEmbedSrc}
                className="map-frame absolute inset-0 size-full border-0"
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
