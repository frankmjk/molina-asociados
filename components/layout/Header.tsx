"use client";

import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Menu } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { ease } from "@/lib/motion";
import { handleAnchorClick } from "@/lib/scroll";
import { nav, site, type SectionId } from "@/lib/site";
import { cn } from "@/lib/utils";
import { MobileSheet } from "./MobileSheet";
import { Monogram } from "./Monogram";
import { ThemeToggle } from "./ThemeToggle";

function useActiveSection() {
  const [active, setActive] = useState<SectionId | null>(null);
  useEffect(() => {
    const els = nav.map((n) => document.getElementById(n.id)).filter((el): el is HTMLElement => !!el);
    // Una sección está "activa" cuando cruza la franja central de la pantalla
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id as SectionId);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return active;
}

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const active = useActiveSection();
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: ease.out, delay: 0.1 }}
        className="fixed inset-x-0 top-0 z-50 pt-[max(0.75rem,env(safe-area-inset-top))]"
      >
        <div className="mx-auto w-full max-w-7xl px-3 sm:px-6 lg:px-8">
          <div
            className={cn(
              "flex h-[var(--header-h)] items-center justify-between gap-3 rounded-full border pl-2.5 pr-1.5 transition-[background-color,border-color,box-shadow] duration-300 sm:pl-3 sm:pr-2",
              scrolled
                ? "glass border-line shadow-[0_12px_40px_-16px_rgb(0_0_0/0.5)]"
                : "border-transparent bg-transparent",
            )}
          >
            <a href="#main" onClick={handleAnchorClick} className="pressable flex min-h-11 items-center gap-3 rounded-full pr-2" aria-label={`${site.name}, inicio`}>
              <Monogram />
              <span className="hidden font-serif text-[1.0625rem] font-semibold tracking-tight text-fg min-[360px]:inline">
                Molina <span className="text-accent-text">&amp;</span> Asociados
              </span>
            </a>

            <nav aria-label="Principal" className="hidden lg:block">
              <ul className="flex items-center gap-1">
                {nav.map((item) => {
                  const isActive = active === item.id;
                  return (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        onClick={handleAnchorClick}
                        aria-current={isActive ? "true" : undefined}
                        className={cn(
                          "relative flex h-11 items-center rounded-full px-4 text-sm font-medium transition-colors duration-200",
                          isActive ? "text-fg" : "text-muted hover:text-fg",
                        )}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="nav-pill"
                            className="absolute inset-0 rounded-full border border-line-gold bg-[rgb(202_154_86/0.08)]"
                            transition={{ type: "spring", duration: 0.45, bounce: 0.15 }}
                          />
                        )}
                        <span className="relative">{item.label}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="flex items-center gap-1">
              <ThemeToggle />
              <ButtonLink href="#contacto" size="sm" className="hidden sm:inline-flex">
                Agenda una consulta
              </ButtonLink>
              <button
                ref={menuBtn}
                type="button"
                onClick={() => setOpen(true)}
                aria-label="Abrir menú"
                aria-expanded={open}
                aria-controls="mobile-sheet"
                className="pressable grid size-11 place-items-center rounded-full text-fg lg:hidden"
              >
                <Menu className="size-5" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        </div>
      </motion.header>

      <MobileSheet
        open={open}
        onClose={() => {
          setOpen(false);
          menuBtn.current?.focus({ preventScroll: true });
        }}
        active={active}
      />
    </>
  );
}
