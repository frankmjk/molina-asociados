"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { useState } from "react";
import { ease } from "@/lib/motion";
import { whatsappHref } from "@/lib/site";

/**
 * Botón flotante de WhatsApp. Aparece tras el hero (ahí ya hay CTAs) y respeta
 * las zonas seguras de iOS para no quedar bajo la barra de gestos.
 */
export function WhatsAppButton() {
  const { scrollY } = useScroll();
  const [visible, setVisible] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setVisible(y > window.innerHeight * 0.6));

  return (
    <AnimatePresence>
      {visible && (
        <motion.a
          href={whatsappHref()}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Escríbenos por WhatsApp"
          initial={{ opacity: 0, scale: 0.9, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 12, transition: { duration: 0.18, ease: ease.out } }}
          transition={{ type: "spring", duration: 0.5, bounce: 0.2 }}
          whileTap={{ scale: 0.95 }}
          className="group glass fixed z-40 flex h-14 items-center gap-2.5 rounded-full border border-line-gold pl-4 pr-4 text-accent-text shadow-[0_16px_40px_-12px_rgb(0_0_0/0.55),0_0_0_1px_rgb(202_154_86/0.08)] transition-[border-color,box-shadow,color] duration-200 hover:border-accent hover:text-champagne hover:shadow-[0_16px_40px_-12px_rgb(0_0_0/0.55),0_0_28px_-6px_rgb(202_154_86/0.55)] sm:pr-5"
          style={{
            right: "max(1rem, env(safe-area-inset-right))",
            bottom: "max(1rem, calc(env(safe-area-inset-bottom) + 0.75rem))",
          }}
        >
          <span className="relative grid size-6 place-items-center">
            <span className="absolute inset-0 animate-ping rounded-full bg-accent/25 [animation-duration:2.4s] motion-reduce:hidden" />
            <MessageCircle className="relative size-[22px]" strokeWidth={1.75} aria-hidden />
          </span>
          <span className="hidden text-sm font-semibold text-fg sm:inline">WhatsApp</span>
        </motion.a>
      )}
    </AnimatePresence>
  );
}
