import { z } from "zod";
import { contactTopics } from "@/lib/site";

const TOPIC_VALUES = new Set(contactTopics.map((t) => t.value));

/**
 * Esquema compartido entre el formulario (validación en vivo) y /api/contact.
 * Una sola fuente de verdad para las reglas.
 */
export const contactSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(3, "Escribe tu nombre completo (mínimo 3 caracteres).")
    .max(120, "El nombre es demasiado largo."),
  correo: z.string().trim().email("Ingresa un correo válido, por ejemplo nombre@empresa.pe."),
  telefono: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || /^\+?[\d\s()-]{7,20}$/.test(v),
      "Usa solo números, por ejemplo 967 731 927.",
    ),
  servicio: z
    .string()
    .trim()
    .refine((v) => v === "" || TOPIC_VALUES.has(v), "Selecciona una opción de la lista."),
  mensaje: z
    .string()
    .trim()
    .min(10, "Cuéntanos un poco más (mínimo 10 caracteres).")
    .max(2000, "El mensaje no puede superar los 2000 caracteres."),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type ContactField = keyof ContactInput;

/** Campos anti-spam que viajan junto al formulario */
export const antiSpamSchema = z.object({
  /** Honeypot: las personas no lo ven; si llega con texto, es un bot. */
  empresa_web: z.string().optional(),
  /** Momento en que se mostró el formulario (ms). */
  startedAt: z.number().optional(),
});

/** Tiempo mínimo para completar el formulario: los bots lo llenan al instante. */
export const MIN_FILL_MS = 2500;

export function validateField(field: ContactField, value: string): string | undefined {
  const result = contactSchema.shape[field].safeParse(value);
  return result.success ? undefined : result.error.issues[0]?.message;
}
