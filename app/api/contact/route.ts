import { NextResponse } from "next/server";
import { antiSpamSchema, contactSchema, MIN_FILL_MS } from "@/lib/contact-schema";

/**
 * POST /api/contact
 *
 * FASE 1: valida y responde. El formulario del sitio ya funciona de punta a punta.
 * FASE 2: conectar aquí Supabase (guardar el lead) y Resend (notificar al estudio
 *         y enviar confirmación al cliente). Los puntos de integración están marcados.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Solicitud inválida." }, { status: 400 });
  }

  // ── Anti-spam ───────────────────────────────────────────────
  const spam = antiSpamSchema.safeParse(body);
  if (spam.success) {
    const filledHoneypot = !!spam.data.empresa_web?.trim();
    const tooFast = typeof spam.data.startedAt === "number" && Date.now() - spam.data.startedAt < MIN_FILL_MS;
    // Respondemos "ok" para no darle pistas al bot, pero no procesamos nada
    if (filledHoneypot || tooFast) return NextResponse.json({ ok: true });
  }

  // ── Validación (mismo esquema que el cliente) ───────────────
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "");
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json(
      { ok: false, error: "Revisa los campos marcados.", fieldErrors },
      { status: 422 },
    );
  }

  const lead = parsed.data;

  try {
    // ── FASE 2 · Supabase ─────────────────────────────────────
    // const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
    // await supabase.from("leads").insert({ ...lead, source: "web" });

    // ── FASE 2 · Resend ───────────────────────────────────────
    // const resend = new Resend(process.env.RESEND_API_KEY);
    // await resend.emails.send({
    //   from: "Molina & Asociados <web@tudominio.pe>",
    //   to: process.env.CONTACT_TO_EMAIL!,
    //   replyTo: lead.correo,
    //   subject: `Nueva consulta web: ${lead.nombre}`,
    //   text: `${lead.mensaje}\n\nTel: ${lead.telefono || "—"}\nTema: ${lead.servicio || "—"}`,
    // });

    if (process.env.NODE_ENV !== "production") {
      console.info("[contact] nuevo lead (Fase 1, sin persistir):", { ...lead, mensaje: `${lead.mensaje.slice(0, 60)}…` });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[contact] error al procesar", error);
    return NextResponse.json({ ok: false, error: "No pudimos enviar tu mensaje." }, { status: 500 });
  }
}
