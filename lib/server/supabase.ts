import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export type ContactLeadInsert = {
  nombre: string;
  correo: string;
  telefono: string | null;
  servicio: string | null;
  plan: string | null;
  mensaje: string;
  ip_hash: string | null;
};

let client: SupabaseClient | null = null;

/**
 * Cliente con service_role: omite RLS. Solo existe en el servidor
 * (`server-only` hace fallar el build si se importa desde el navegador).
 */
export function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  client ??= createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  return client;
}

export async function saveLead(lead: ContactLeadInsert): Promise<void> {
  const supabase = getSupabaseAdmin();
  if (!supabase) throw new Error("Supabase no está configurado (NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY).");
  const { error } = await supabase.from("contact_leads").insert(lead);
  if (error) throw new Error(`Supabase insert: ${error.message}`);
}
