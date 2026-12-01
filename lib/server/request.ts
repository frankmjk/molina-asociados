import "server-only";
import { createHash } from "node:crypto";

/** IP del cliente detrás de proxies (Vercel, Nginx, Cloudflare). */
export function getClientIp(request: Request): string {
  const h = request.headers;
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || h.get("x-real-ip") || h.get("cf-connecting-ip") || "unknown";
}

/**
 * Nunca guardamos la IP en claro: SHA-256 con una sal secreta.
 * Sin sal configurada se usa una por defecto (sirve para pruebas, no para producción).
 */
export function hashIp(ip: string): string {
  const salt = process.env.IP_HASH_SALT || "molina-dev-salt";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}
