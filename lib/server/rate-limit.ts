import "server-only";

/**
 * Rate limit en memoria por clave (IP hasheada), con ventana deslizante.
 *
 * Límite conocido: vive en la memoria de cada instancia del servidor. En un
 * servidor Node único (o `next start`) es exacto; en serverless (Vercel) cada
 * instancia lleva su propia cuenta, así que frena ráfagas pero no es global.
 * Si algún día hace falta un límite global, cambia este módulo por Upstash/Redis
 * sin tocar la ruta.
 */

type Options = { limit: number; windowMs: number };
type Result = { ok: boolean; remaining: number; retryAfterSec: number };

const buckets = new Map<string, number[]>();
let lastSweep = Date.now();

export function rateLimit(key: string, { limit, windowMs }: Options): Result {
  const now = Date.now();

  // Limpieza ocasional para que el Map no crezca sin control
  if (now - lastSweep > windowMs) {
    for (const [k, hits] of buckets) {
      if (!hits.length || now - hits[hits.length - 1] > windowMs) buckets.delete(k);
    }
    lastSweep = now;
  }

  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return { ok: false, remaining: 0, retryAfterSec: Math.ceil((windowMs - (now - hits[0])) / 1000) };
  }
  hits.push(now);
  buckets.set(key, hits);
  return { ok: true, remaining: limit - hits.length, retryAfterSec: 0 };
}
