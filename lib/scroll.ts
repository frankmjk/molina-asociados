/**
 * Scroll a secciones de la misma página.
 *
 * Por qué existe: `<Link href="#contacto">` de Next.js ignora la navegación cuando la URL
 * ya termina en `#contacto`, así que el segundo clic a la misma sección no hacía nada.
 * Este helper siempre desplaza, respeta `scroll-padding-top` (header fijo) y
 * `prefers-reduced-motion`.
 */
export function scrollToHash(hash: string): boolean {
  const id = decodeURIComponent(hash.replace(/^#/, ""));
  if (!id) return false;
  const el = document.getElementById(id);
  if (!el) return false;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });

  if (window.location.hash !== `#${id}`) window.history.pushState(null, "", `#${id}`);
  return true;
}

/** onClick para cualquier `<a href="#seccion">`. Respeta Ctrl/Cmd+clic (abrir en otra pestaña). */
export function handleAnchorClick(e: React.MouseEvent<HTMLAnchorElement>) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const href = e.currentTarget.getAttribute("href");
  if (!href?.startsWith("#")) return;
  if (scrollToHash(href)) e.preventDefault();
}

/**
 * Para enlaces dentro de un overlay que bloquea el scroll (menú móvil):
 * primero se cierra y se libera el scroll, y en el siguiente frame se desplaza.
 */
export function scrollToHashAfterClose(hash: string) {
  requestAnimationFrame(() => requestAnimationFrame(() => scrollToHash(hash)));
}
