"use client";

import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "framer-motion";
import { ArrowRight, MessageCircle, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { duration, ease } from "@/lib/motion";
import { scrollToHashAfterClose } from "@/lib/scroll";
import { nav, whatsappHref, type SectionId } from "@/lib/site";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./ThemeToggle";

type Props = { open: boolean; onClose: () => void; active: SectionId | null };

/**
 * Menú móvil tipo hoja inferior (estilo Vaul): entra con la curva de cajón de iOS,
 * se cierra arrastrando hacia abajo (por distancia o por velocidad del gesto),
 * con Escape o tocando el fondo.
 */
export function MobileSheet({ open, onClose, active }: Props) {
  const reduce = useReducedMotion();

  function go(e: React.MouseEvent<HTMLAnchorElement>) {
    const href = e.currentTarget.getAttribute("href");
    if (!href?.startsWith("#")) return;
    e.preventDefault();
    onClose();
    scrollToHashAfterClose(href);
  }
  const firstLink = useRef<HTMLAnchorElement>(null);
  const sheet = useRef<HTMLDivElement>(null);

  // Bloquea el scroll del fondo, Escape para cerrar y trampa de foco básica
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = "hidden";
    const t = window.setTimeout(() => firstLink.current?.focus({ preventScroll: true }), 60);

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && sheet.current) {
        const f = sheet.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = prevOverflow;
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  // Cierra si se pasa a escritorio con el menú abierto
  useEffect(() => {
    const mql = window.matchMedia("(min-width: 1024px)");
    const onChange = () => mql.matches && onClose();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [onClose]);

  function onDragEnd(_: unknown, info: PanInfo) {
    // Un gesto rápido basta: no hace falta arrastrar hasta un umbral
    if (info.offset.y > 120 || info.velocity.y > 500) onClose();
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <motion.div
            aria-hidden
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.3, ease: "easeOut" } }}
            exit={{ opacity: 0, transition: { duration: duration.sheetOut, ease: "easeOut" } }}
          />
          <motion.div
            ref={sheet}
            id="mobile-sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Menú de navegación"
            drag={reduce ? false : "y"}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.04, bottom: 0.7 }}
            onDragEnd={onDragEnd}
            initial={{ y: reduce ? 0 : "100%", opacity: reduce ? 0 : 1 }}
            animate={{ y: 0, opacity: 1, transition: { duration: duration.sheetIn, ease: ease.drawer } }}
            exit={{
              y: reduce ? 0 : "100%",
              opacity: reduce ? 0 : 1,
              transition: { duration: duration.sheetOut, ease: ease.drawer },
            }}
            className="glass absolute inset-x-0 bottom-0 max-h-[88dvh] overflow-y-auto rounded-t-[28px] border-t border-line-gold px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-24px_60px_-20px_rgb(0_0_0/0.7)] [background:color-mix(in_oklab,var(--surface)_92%,transparent)]"
          >
            <div className="flex justify-center pb-2" aria-hidden>
              <span className="h-1.5 w-11 rounded-full bg-[color-mix(in_oklab,var(--fg)_22%,transparent)]" />
            </div>

            <div className="flex items-center justify-between">
              <p className="eyebrow">Menú</p>
              <div className="flex items-center gap-1">
                <ThemeToggle />
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Cerrar menú"
                  className="pressable grid size-11 place-items-center rounded-full text-fg"
                >
                  <X className="size-5" strokeWidth={1.75} />
                </button>
              </div>
            </div>

            <nav aria-label="Móvil" className="mt-2">
              <ul>
                {nav.map((item, i) => (
                  <motion.li
                    key={item.id}
                    initial={{ opacity: 0, y: reduce ? 0 : 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: ease.out, delay: 0.08 + i * 0.035 }}
                    className="border-b border-line last:border-b-0"
                  >
                    <a
                      ref={i === 0 ? firstLink : undefined}
                      href={`#${item.id}`}
                      onClick={go}
                      aria-current={active === item.id ? "true" : undefined}
                      className="pressable flex min-h-14 items-center justify-between font-serif text-[1.375rem] font-semibold text-fg"
                    >
                      <span className={cn(active === item.id && "text-accent-text")}>{item.label}</span>
                      <ArrowRight className="size-4 text-subtle" strokeWidth={1.75} aria-hidden />
                    </a>
                  </motion.li>
                ))}
              </ul>
            </nav>

            <div className="mt-6 grid gap-3">
              <ButtonLink href="#contacto" size="lg" onClick={go} className="w-full">
                Agenda una consulta
              </ButtonLink>
              <ButtonLink href={whatsappHref()} variant="outline" size="lg" className="w-full">
                <MessageCircle className="size-[18px]" strokeWidth={1.75} aria-hidden />
                Escríbenos por WhatsApp
              </ButtonLink>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
