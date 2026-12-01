import "server-only";
import { Resend } from "resend";
import { site } from "@/lib/site";

/* ──────────────────────────────────────────────────────────────
   Correos transaccionales: HTML en tablas con estilos en línea
   (lo único que respetan Gmail, Outlook y Apple Mail por igual).
   Negro #000000, carbón #121212, dorado #CA9A56.
   ────────────────────────────────────────────────────────────── */

export type LeadEmailData = {
  nombre: string;
  correo: string;
  telefono: string | null;
  servicio: string | null;
  plan: string | null;
  mensaje: string;
  createdAt: Date;
};

const C = {
  black: "#000000",
  carbon: "#121212",
  line: "#2a2a2a",
  gold: "#CA9A56",
  champagne: "#DFBA7D",
  text: "#F3EFE7",
  muted: "#A8A29A",
};
const SERIF = "Lora, Georgia, 'Times New Roman', serif";
const SANS = "Inter, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

/** Todo dato del usuario pasa por aquí antes de entrar al HTML. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const nl2br = (s: string) => escapeHtml(s).replace(/\r?\n/g, "<br>");
/** Evita saltos de línea en asuntos (inyección de cabeceras) y los acota. */
const oneLine = (s: string, max = 80) => s.replace(/[\r\n]+/g, " ").trim().slice(0, max);

/** Normaliza un teléfono peruano a formato wa.me (51 + 9 dígitos). */
export function whatsappLink(phone: string | null): string | null {
  if (!phone) return null;
  let digits = phone.replace(/\D/g, "");
  if (digits.length === 9 && digits.startsWith("9")) digits = `51${digits}`;
  if (digits.length < 9 || digits.length > 15) return null;
  return `https://wa.me/${digits}`;
}

const formatDate = (d: Date) =>
  new Intl.DateTimeFormat("es-PE", { dateStyle: "full", timeStyle: "short", timeZone: "America/Lima" }).format(d);

function layout({ preheader, body }: { preheader: string; body: string }) {
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<title>${escapeHtml(site.name)}</title>
</head>
<body style="margin:0;padding:0;background:${C.black};-webkit-text-size-adjust:100%;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.black};">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.black};">
  <tr><td align="center" style="padding:32px 16px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">
      <tr><td style="padding:0 4px 24px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
          <td style="width:40px;height:40px;border:1px solid ${C.gold};border-radius:10px;text-align:center;vertical-align:middle;font-family:${SERIF};font-weight:700;font-size:13px;color:${C.gold};">M&amp;A</td>
          <td style="padding-left:12px;font-family:${SERIF};font-size:17px;font-weight:600;color:${C.text};">Molina <span style="color:${C.gold};">&amp;</span> Asociados</td>
        </tr></table>
      </td></tr>
      <tr><td style="background:${C.carbon};border:1px solid ${C.line};border-top:2px solid ${C.gold};border-radius:16px;padding:36px 32px;">
        ${body}
      </td></tr>
      <tr><td style="padding:24px 4px 0;font-family:${SANS};font-size:12px;line-height:18px;color:${C.muted};">
        ${escapeHtml(site.name)} · ${escapeHtml(site.tagline)}<br>
        ${escapeHtml(site.contact.address.street)}, ${escapeHtml(site.contact.address.district)}, ${escapeHtml(site.contact.address.city)}
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;
}

const eyebrow = (t: string) =>
  `<p style="margin:0 0 12px;font-family:${SANS};font-size:11px;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:${C.gold};">${escapeHtml(t)}</p>`;
const h1 = (t: string) =>
  `<h1 style="margin:0 0 16px;font-family:${SERIF};font-size:26px;line-height:32px;font-weight:600;color:${C.text};">${t}</h1>`;
const p = (t: string) =>
  `<p style="margin:0 0 16px;font-family:${SANS};font-size:15px;line-height:24px;color:${C.muted};">${t}</p>`;
const button = (href: string, label: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 4px;"><tr>
    <td style="background:${C.gold};border-radius:999px;">
      <a href="${escapeHtml(href)}" style="display:inline-block;padding:13px 26px;font-family:${SANS};font-size:14px;font-weight:600;color:${C.black};text-decoration:none;">${escapeHtml(label)}</a>
    </td></tr></table>`;
const row = (label: string, valueHtml: string) =>
  `<tr>
    <td style="padding:12px 0;border-bottom:1px solid ${C.line};font-family:${SANS};font-size:12px;letter-spacing:1px;text-transform:uppercase;color:${C.muted};width:120px;vertical-align:top;">${escapeHtml(label)}</td>
    <td style="padding:12px 0;border-bottom:1px solid ${C.line};font-family:${SANS};font-size:15px;line-height:22px;color:${C.text};vertical-align:top;">${valueHtml}</td>
  </tr>`;
const link = (href: string, text: string) =>
  `<a href="${escapeHtml(href)}" style="color:${C.champagne};text-decoration:underline;">${escapeHtml(text)}</a>`;

/* ───────────── Notificación interna al estudio ───────────── */
export function internalEmail(lead: LeadEmailData) {
  const wa = whatsappLink(lead.telefono);
  const tema = [lead.servicio, lead.plan && `Plan ${lead.plan}`].filter(Boolean).join(" · ") || "No indicado";

  const html = layout({
    preheader: `${lead.nombre}: ${lead.mensaje.slice(0, 90)}`,
    body: `
      ${eyebrow("Nueva consulta web")}
      ${h1(escapeHtml(lead.nombre))}
      ${p(escapeHtml(formatDate(lead.createdAt)))}
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px;border-top:1px solid ${C.line};">
        ${row("Correo", link(`mailto:${lead.correo}`, lead.correo))}
        ${row("Teléfono", lead.telefono ? (wa ? link(wa, `${lead.telefono} · WhatsApp`) : escapeHtml(lead.telefono)) : "No indicado")}
        ${row("Tema", escapeHtml(tema))}
      </table>
      <p style="margin:0 0 8px;font-family:${SANS};font-size:12px;letter-spacing:1px;text-transform:uppercase;color:${C.muted};">Mensaje</p>
      <div style="margin:0 0 28px;padding:16px 18px;border-left:2px solid ${C.gold};background:${C.black};border-radius:0 10px 10px 0;font-family:${SANS};font-size:15px;line-height:24px;color:${C.text};">${nl2br(lead.mensaje)}</div>
      ${wa ? button(wa, "Responder por WhatsApp") : button(`mailto:${lead.correo}`, "Responder por correo")}
    `,
  });

  const text = [
    `Nueva consulta web · ${formatDate(lead.createdAt)}`,
    "",
    `Nombre: ${lead.nombre}`,
    `Correo: ${lead.correo}`,
    `Teléfono: ${lead.telefono ?? "No indicado"}${wa ? ` (${wa})` : ""}`,
    `Tema: ${tema}`,
    "",
    lead.mensaje,
  ].join("\n");

  return { subject: `Nueva consulta web: ${oneLine(lead.nombre, 60)}`, html, text };
}

/* ───────────── Confirmación automática al cliente ───────────── */
export function confirmationEmail(lead: LeadEmailData) {
  const firstName = oneLine(lead.nombre.split(/\s+/)[0] ?? lead.nombre, 40);
  const wa = `https://wa.me/${site.contact.whatsappNumber}`;

  const html = layout({
    preheader: "Recibimos tu consulta. Te responderemos en menos de 24 horas hábiles.",
    body: `
      ${eyebrow("Consulta recibida")}
      ${h1(`Gracias, ${escapeHtml(firstName)}.`)}
      ${p(`Recibimos tu consulta y un contador de nuestro equipo la está revisando. <strong style="color:${C.text};font-weight:600;">Te responderemos en menos de 24 horas hábiles.</strong>`)}
      ${p("Este es un resumen de lo que nos enviaste:")}
      <div style="margin:0 0 28px;padding:16px 18px;border-left:2px solid ${C.gold};background:${C.black};border-radius:0 10px 10px 0;font-family:${SANS};font-size:14px;line-height:22px;color:${C.muted};">${nl2br(lead.mensaje)}</div>
      ${p("¿Es urgente? Escríbenos directamente por WhatsApp:")}
      ${button(wa, `WhatsApp ${site.contact.phoneDisplay}`)}
      <p style="margin:24px 0 0;font-family:${SANS};font-size:12px;line-height:18px;color:${C.muted};">Recibes este correo porque completaste el formulario de contacto en nuestra web. Si no fuiste tú, puedes ignorarlo.</p>
    `,
  });

  const text = [
    `Gracias, ${firstName}.`,
    "",
    "Recibimos tu consulta y te responderemos en menos de 24 horas hábiles.",
    "",
    "Tu mensaje:",
    lead.mensaje,
    "",
    `¿Es urgente? WhatsApp: ${site.contact.phoneDisplay} (${wa})`,
    "",
    `${site.name} · ${site.tagline}`,
  ].join("\n");

  return { subject: "Recibimos tu consulta · Molina & Asociados", html, text };
}

/* ───────────── Envío ───────────── */
let resend: Resend | null = null;

export function getResend(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  resend ??= new Resend(key);
  return resend;
}

/** Envía ambos correos en paralelo. Nunca lanza: devuelve qué falló para registrarlo. */
export async function sendLeadEmails(lead: LeadEmailData) {
  const client = getResend();
  const from = process.env.CONTACT_FROM_EMAIL;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!client || !from || !to) {
    return { internal: false, confirmation: false, errors: ["Resend no está configurado (RESEND_API_KEY / CONTACT_FROM_EMAIL / CONTACT_TO_EMAIL)."] };
  }

  const internal = internalEmail(lead);
  const confirmation = confirmationEmail(lead);

  const [a, b] = await Promise.allSettled([
    client.emails.send({ from, to, replyTo: lead.correo, ...internal }),
    client.emails.send({ from, to: lead.correo, replyTo: to, ...confirmation }),
  ]);

  const errors: string[] = [];
  const ok = (r: typeof a, label: string) => {
    if (r.status === "rejected") {
      errors.push(`${label}: ${String(r.reason)}`);
      return false;
    }
    if (r.value.error) {
      errors.push(`${label}: ${r.value.error.message}`);
      return false;
    }
    return true;
  };

  return { internal: ok(a, "interno"), confirmation: ok(b, "confirmación"), errors };
}
