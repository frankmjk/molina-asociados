"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { validateField, type ContactField, type ContactInput } from "@/lib/contact-schema";
import { SELECT_TOPIC_EVENT } from "@/lib/events";
import { ease } from "@/lib/motion";
import { contactTopics } from "@/lib/site";
import { cn } from "@/lib/utils";

type Status = "idle" | "submitting" | "success" | "error";
type Errors = Partial<Record<ContactField, string>>;

const empty: ContactInput = { nombre: "", correo: "", telefono: "", servicio: "", mensaje: "" };
const FIELDS: ContactField[] = ["nombre", "correo", "telefono", "servicio", "mensaje"];

/**
 * Formulario de contacto.
 * - Validación en vivo con el mismo esquema Zod que usa /api/contact.
 * - Valida al salir del campo; una vez tocado, corrige mientras escribes (premia pronto, castiga tarde).
 * - Anti-spam: honeypot + tiempo mínimo de llenado (verificados también en el servidor).
 */
export function ContactForm() {
  const uid = useId();
  const reduce = useReducedMotion();
  const [values, setValues] = useState<ContactInput>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<ContactField, boolean>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState("");
  const startedAt = useRef<number>(0);
  const honeypot = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  // Los botones de los planes preseleccionan el tema de la consulta
  useEffect(() => {
    function onSelect(e: Event) {
      const value = (e as CustomEvent<string>).detail;
      if (!contactTopics.some((t) => t.value === value)) return;
      setStatus((s) => (s === "success" ? "idle" : s));
      setValues((v) => ({ ...v, servicio: value }));
    }
    window.addEventListener(SELECT_TOPIC_EVENT, onSelect);
    return () => window.removeEventListener(SELECT_TOPIC_EVENT, onSelect);
  }, []);

  useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);

  const set = (field: ContactField) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const value = e.target.value;
    setValues((v) => ({ ...v, [field]: value }));
    if (touched[field]) setErrors((er) => ({ ...er, [field]: validateField(field, value) }));
  };

  const blur = (field: ContactField) => () => {
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors((er) => ({ ...er, [field]: validateField(field, values[field]) }));
  };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;

    const nextErrors: Errors = {};
    for (const f of FIELDS) nextErrors[f] = validateField(f, values[f]);
    setErrors(nextErrors);
    setTouched(Object.fromEntries(FIELDS.map((f) => [f, true])));
    const firstInvalid = FIELDS.find((f) => nextErrors[f]);
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    setStatus("submitting");
    setServerError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          empresa_web: honeypot.current?.value ?? "",
          startedAt: startedAt.current,
        }),
      });
      const data: { ok?: boolean; error?: string; fieldErrors?: Errors } = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        if (data.fieldErrors) setErrors(data.fieldErrors);
        throw new Error(data.error ?? "No pudimos enviar tu mensaje.");
      }
      setStatus("success");
      setValues(empty);
      setTouched({});
      setErrors({});
    } catch (err) {
      setStatus("error");
      setServerError(err instanceof Error ? err.message : "No pudimos enviar tu mensaje.");
    }
  }

  const fieldProps = (field: ContactField) => {
    const err = touched[field] ? errors[field] : undefined;
    const ok = touched[field] && !errors[field] && values[field].trim() !== "";
    return {
      id: `${uid}-${field}`,
      name: field,
      value: values[field],
      onChange: set(field),
      onBlur: blur(field),
      "aria-invalid": err ? true : undefined,
      "aria-describedby": err ? `${uid}-${field}-err` : undefined,
      "data-state": err ? "error" : ok ? "ok" : undefined,
    } as const;
  };

  return (
    <div className="relative">
      <AnimatePresence mode="wait" initial={false}>
        {status === "success" ? (
          <motion.div
            key="ok"
            ref={successRef}
            tabIndex={-1}
            role="status"
            initial={{ opacity: 0, scale: reduce ? 1 : 0.97, filter: "blur(4px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            transition={{ duration: 0.45, ease: ease.out }}
            className="flex min-h-[28rem] flex-col items-center justify-center px-2 text-center outline-none"
          >
            <span className="grid size-16 place-items-center rounded-full border border-accent bg-[rgb(202_154_86/0.1)] text-accent-text shadow-[0_0_0_8px_rgb(202_154_86/0.06)]">
              <Check className="size-7" strokeWidth={2} aria-hidden />
            </span>
            <h3 className="type-h3 mt-6 font-semibold text-fg">¡Mensaje recibido!</h3>
            <p className="mt-3 max-w-sm leading-relaxed text-muted">
              Gracias por escribirnos. Un contador del equipo te responderá en menos de 24 horas hábiles.
            </p>
            <Button variant="outline" className="mt-8" onClick={() => setStatus("idle")}>
              Enviar otro mensaje
            </Button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            ref={formRef}
            noValidate
            onSubmit={onSubmit}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, filter: "blur(4px)", transition: { duration: 0.2 } }}
            className="grid gap-5"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Nombre completo" htmlFor={`${uid}-nombre`} error={touched.nombre ? errors.nombre : undefined} errId={`${uid}-nombre-err`}>
                <input {...fieldProps("nombre")} autoComplete="name" className={inputCls} placeholder="Ej. Ana Quispe" />
              </Field>
              <Field label="Correo electrónico" htmlFor={`${uid}-correo`} error={touched.correo ? errors.correo : undefined} errId={`${uid}-correo-err`}>
                <input {...fieldProps("correo")} type="email" inputMode="email" autoComplete="email" className={inputCls} placeholder="nombre@empresa.pe" />
              </Field>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Teléfono / WhatsApp" hint="Opcional" htmlFor={`${uid}-telefono`} error={touched.telefono ? errors.telefono : undefined} errId={`${uid}-telefono-err`}>
                <input {...fieldProps("telefono")} type="tel" inputMode="tel" autoComplete="tel" className={inputCls} placeholder="967 731 927" />
              </Field>
              <Field check={false} label="¿En qué te ayudamos?" hint="Opcional" htmlFor={`${uid}-servicio`} errId={`${uid}-servicio-err`}>
                <select {...fieldProps("servicio")} className={cn(inputCls, "appearance-none pr-10", !values.servicio && "text-subtle")}>
                  <option value="">Selecciona una opción</option>
                  {contactTopics.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
                <svg aria-hidden viewBox="0 0 24 24" className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-subtle" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </Field>
            </div>

            <Field label="Mensaje" htmlFor={`${uid}-mensaje`} error={touched.mensaje ? errors.mensaje : undefined} errId={`${uid}-mensaje-err`} counter={`${values.mensaje.length}/2000`}>
              <textarea
                {...fieldProps("mensaje")}
                rows={5}
                maxLength={2000}
                className={cn(inputCls, "h-auto resize-y py-3.5 leading-relaxed")}
                placeholder="Cuéntanos sobre tu empresa, tu régimen tributario y lo que necesitas."
              />
            </Field>

            {/* Honeypot: invisible para personas y lectores de pantalla; los bots lo completan */}
            <div aria-hidden className="absolute -left-[9999px] top-auto size-px overflow-hidden">
              <label>
                No completar este campo
                <input ref={honeypot} type="text" name="empresa_web" tabIndex={-1} autoComplete="off" defaultValue="" />
              </label>
            </div>

            <AnimatePresence>
              {status === "error" && serverError && (
                <motion.p
                  role="alert"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300"
                >
                  <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
                  {serverError} Inténtalo de nuevo o escríbenos por WhatsApp.
                </motion.p>
              )}
            </AnimatePresence>

            <div className="flex flex-col-reverse gap-4 pt-1 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-relaxed text-subtle sm:max-w-[16rem]">
                Usamos tus datos solo para responder tu consulta.
              </p>
              <Button type="submit" size="lg" disabled={status === "submitting"} className="w-full sm:w-auto sm:min-w-52" aria-live="polite">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={status === "submitting" ? "sending" : "send"}
                    initial={{ opacity: 0, y: 8, filter: "blur(2px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -8, filter: "blur(2px)" }}
                    transition={{ duration: 0.2, ease: ease.out }}
                    className="flex items-center gap-2"
                  >
                    {status === "submitting" ? (
                      <>
                        <LoaderCircle className="size-4 animate-spin" aria-hidden />
                        Enviando…
                      </>
                    ) : (
                      <>
                        Enviar mensaje
                        <ArrowRight className="size-4" strokeWidth={2} aria-hidden />
                      </>
                    )}
                  </motion.span>
                </AnimatePresence>
              </Button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

const inputCls =
  "peer h-12 w-full rounded-xl border border-line bg-bg/60 px-4 text-[1rem] text-fg placeholder:text-subtle/80 transition-[border-color,box-shadow,background-color] duration-200 hover:border-line-gold focus:border-accent focus:bg-bg focus:outline-none focus:ring-4 focus:ring-[rgb(202_154_86/0.15)] data-[state=error]:border-red-500/60 data-[state=error]:focus:ring-red-500/15 data-[state=ok]:border-line-gold";

function Field({
  label,
  hint,
  htmlFor,
  error,
  errId,
  counter,
  check = true,
  children,
}: {
  check?: boolean;
  label: string;
  hint?: string;
  htmlFor: string;
  error?: string;
  errId: string;
  counter?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={htmlFor} className="text-sm font-medium text-fg">
          {label}
          {hint && <span className="ml-2 text-xs font-normal text-subtle">{hint}</span>}
        </label>
        {counter && <span className="tabular text-xs text-subtle">{counter}</span>}
      </div>
      <div className="relative">
        {children}
        {check && (
          <CircleCheck
            aria-hidden
            className="pointer-events-none absolute right-3.5 top-3.5 size-[18px] text-accent-text opacity-0 transition-opacity duration-200 peer-data-[state=ok]:opacity-100"
            strokeWidth={1.75}
          />
        )}
      </div>
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            id={errId}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0, transition: { duration: 0.15 } }}
            transition={{ duration: 0.22, ease: ease.out }}
            className="flex items-start gap-1.5 overflow-hidden text-sm text-red-600 dark:text-red-400"
          >
            <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
