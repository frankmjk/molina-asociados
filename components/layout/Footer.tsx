import { Container } from "@/components/ui/SectionHeading";
import { nav, services, site, whatsappHref } from "@/lib/site";
import { Monogram } from "./Monogram";

export function Footer() {
  const year = new Date().getFullYear();
  const { address } = site.contact;
  return (
    <footer className="border-t border-line pb-28 pt-16 sm:pb-16">
      <Container>
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="max-w-sm">
            <div className="flex items-center gap-3">
              <Monogram />
              <span className="font-serif text-lg font-semibold text-fg">{site.name}</span>
            </div>
            <p className="mt-5 text-sm leading-relaxed text-muted">
              {site.tagline}. Contabilidad, tributación y planillas para pymes y emprendedores en todo el Perú.
            </p>
          </div>

          <nav aria-label="Servicios">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-subtle">Servicios</p>
            <ul className="mt-4 grid gap-1">
              {services.map((s) => (
                <li key={s.id}>
                  <a href="#servicios" className="inline-flex min-h-9 items-center text-sm text-muted transition-colors hover:text-accent-text">
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-subtle">Estudio</p>
            <ul className="mt-4 grid gap-1">
              {nav.slice(1).map((n) => (
                <li key={n.id}>
                  <a href={`#${n.id}`} className="inline-flex min-h-9 items-center text-sm text-muted transition-colors hover:text-accent-text">
                    {n.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={whatsappHref()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tabular inline-flex min-h-9 items-center text-sm text-muted transition-colors hover:text-accent-text"
                >
                  {site.contact.phoneDisplay}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-line pt-6 text-xs text-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {site.name}. Todos los derechos reservados.
          </p>
          <p>
            {address.street}, {address.district}, {address.city}
          </p>
        </div>
      </Container>
    </footer>
  );
}
