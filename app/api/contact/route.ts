import { NextResponse } from "next/server";
import { antiSpamSchema, contactSchema, MIN_FILL_MS, type ContactInput } from "@/lib/contact-schema";
import { sendLeadEmails, type LeadEmailData } from "@/lib/server/emails";
import { rateLimit } from "@/lib/server/rate-limit";
import { getClientIp, hashIp } from "@/lib/server/request";
import { getSupabaseAdmin, saveLead } from "@/lib/server/supabase";
import { plans, services } from "@/lib/site";

export const runtime = "nodejs"; // node:crypto + SDKs de Supabase/Resend
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 16 * 1024;
const RATE_LIMIT = { limit: 5, windowMs: 10 * 60 * 1000 }; // 5 envíos cada 10 min por IP

const json = (body: Record<string, unknown>, status = 200, headers?: HeadersInit) =>
  NextResponse.json(body, { status, headers });

/** "servicio:fiscal" | "plan:pyme" | "otro" → columnas legibles servicio / plan */
function splitTopic(value: string): { servicio: string | null; plan: string | null } {
  if (!value) return { servicio: null, plan: null };
  const [kind, id] = value.split(":");
  if (kind === "servicio") return { servicio: services.find((s) => s.id === id)?.title ?? null, plan: null };
  if (kind === "plan") {
    const plan = plans.find((p) => p.id === id);
    return { servicio: null, plan: plan ? `${plan.name} (${plan.regime})` : null };
  }
  return { servicio: "Otro", plan: null };
}

export async function POST(request: Request) {
  // ── 0. Tamaño máximo ─────────────────────────────────────────
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_BODY_BYTES) return json({ ok: false, error: "El mensaje es demasiado grande." }, 413);

  // ── 1. Rate limit por IP (hasheada) ──────────────────────────
  const ipHash = hashIp(getClientIp(request));
  const rl = rateLimit(ipHash, RATE_LIMIT);
  if (!rl.ok) {
    return json(
      { ok: false, error: "Recibimos varios envíos desde tu conexión. Espera unos minutos." },
      429,
      { "Retry-After": String(rl.retryAfterSec) },
    );
  }

  // ── 2. Cuerpo ────────────────────────────────────────────────
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "Solicitud inválida." }, 400);
  }

  // ── 3. Anti-spam: honeypot + tiempo mínimo de llenado ────────
  const spam = antiSpamSchema.safeParse(body);
  if (spam.success) {
    const filledHoneypot = !!spam.data.empresa_web?.trim();
    const tooFast = typeof spam.data.startedAt === "number" && Date.now() - spam.data.startedAt < MIN_FILL_MS;
    // Respondemos "ok" para no darle pistas al bot, pero no guardamos ni enviamos nada
    if (filledHoneypot || tooFast) return json({ ok: true });
  }

  // ── 4. Validación (mismo esquema Zod que el formulario) ──────
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "");
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return json({ ok: false, error: "Revisa los campos marcados.", fieldErrors }, 422);
  }

  const input: ContactInput = parsed.data;
  const { servicio, plan } = splitTopic(input.servicio);
  const lead: LeadEmailData = {
    nombre: input.nombre,
    correo: input.correo.toLowerCase(),
    telefono: input.telefono || null,
    servicio,
    plan,
    mensaje: input.mensaje,
    createdAt: new Date(),
  };

  const supabaseReady = !!getSupabaseAdmin();
  const resendReady = !!(process.env.RESEND_API_KEY && process.env.CONTACT_FROM_EMAIL && process.env.CONTACT_TO_EMAIL);

  // Sin ninguna integración: en local seguimos funcionando; en producción es un error de configuración
  if (!supabaseReady && !resendReady) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("[contact] Supabase y Resend sin configurar: el lead NO se guardó (solo modo desarrollo).", {
        nombre: lead.nombre,
        correo: lead.correo,
      });
      return json({ ok: true });
    }
    console.error("[contact] Faltan las variables de Supabase y Resend en producción.");
    return json({ ok: false, error: "El formulario no está disponible en este momento." }, 503);
  }

  // ── 5. Guardar en Supabase (prioridad: no perder el lead) ────
  let saved = false;
  if (supabaseReady) {
    try {
      await saveLead({
        nombre: lead.nombre,
        correo: lead.correo,
        telefono: lead.telefono,
        servicio: lead.servicio,
        plan: lead.plan,
        mensaje: lead.mensaje,
        ip_hash: ipHash,
      });
      saved = true;
    } catch (error) {
      console.error("[contact] No se pudo guardar el lead en Supabase:", error);
    }
  } else {
    console.warn("[contact] Supabase sin configurar: el lead solo se enviará por correo.");
  }

  // ── 6. Correos (interno + confirmación) ──────────────────────
  let internalSent = false;
  if (resendReady) {
    const result = await sendLeadEmails(lead);
    internalSent = result.internal;
    if (result.errors.length) console.error("[contact] Error al enviar correos:", result.errors);
  } else {
    console.warn("[contact] Resend sin configurar: no se enviaron correos.");
  }

  // ── 7. Respuesta ─────────────────────────────────────────────
  // Éxito si el lead quedó a salvo en algún lado: guardado en la base O avisado al estudio por correo.
  if (saved || internalSent) return json({ ok: true });

  return json({ ok: false, error: "No pudimos enviar tu mensaje." }, 500);
}

export function GET() {
  return json({ ok: false, error: "Método no permitido." }, 405, { Allow: "POST" });
}
