# Molina & Asociados · Sitio web (Fase 1: Frontend)

Next.js (App Router) + TypeScript + Tailwind CSS v4 + Framer Motion + React Three Fiber.

## Cómo ejecutarlo

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # build de producción (incluye chequeo de TypeScript)
npm start
```

Requisitos: Node.js 20.9 o superior.

## Dónde editar el contenido

Todo el texto vive en **`lib/site.ts`**: datos de contacto, servicios, **precios de los planes**, pasos y preguntas frecuentes. No hace falta tocar los componentes.

- Para mostrar un correo en Contacto, completa `site.contact.email`.
- Los precios son referenciales: cámbialos en `plans[].price`.

## Estructura

```
app/            layout (fuentes, SEO, JSON-LD), page, estilos globales, /api/contact
components/
  layout/       Header, MobileSheet (menú inferior arrastrable), ThemeToggle, ScrollProgress, WhatsAppButton, Footer
  sections/     Hero, Services, Pricing, Process, Faq, Contact
  three/        HeroScene (Three.js, carga diferida)
  forms/        ContactForm
  ui/           Button, SpotlightCard, Reveal, Counter, Accordion, SectionHeading
lib/            site.ts (contenido), motion.ts (curvas y springs), contact-schema.ts (Zod), utils
hooks/          useMediaQuery
```

## Decisiones clave

- **Fuentes:** Lora e Inter (Google Fonts) están autoalojadas en `app/fonts` con `next/font/local`, así que no hacen peticiones externas y no provocan saltos de layout.
- **Escena 3D:** se descarga solo en el cliente. En móvil reduce las partículas (~38 %) y la resolución. Se pausa cuando sale de pantalla o la pestaña está oculta, y si los FPS caen baja el DPR. Con `prefers-reduced-motion` se renderiza estática.
- **Movimiento:** usa curvas propias (`--ease-out`, `--ease-drawer`) y el efecto `scale(0.97)` al presionar. Los efectos de hover solo se activan con un puntero preciso (`hover: hover`). `MotionConfig reducedMotion="user"` cubre todo el sitio.
- **Responsive:** el hero usa `100svh`/`100dvh`, la tipografía es fluida con `clamp()` y `overflow-x-clip` evita el scroll lateral. Las áreas táctiles miden 44 px o más y se respetan las zonas seguras de iOS.

## Fase 2 (backend)

`app/api/contact/route.ts` ya valida con el mismo esquema Zod que el formulario y aplica el anti-spam (honeypot y tiempo mínimo de llenado). Los puntos donde van **Supabase** (guardar el lead) y **Resend** (enviar los correos) están comentados. Las variables necesarias están en `.env.example`.
