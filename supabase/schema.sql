-- ════════════════════════════════════════════════════════════════════
--  Molina & Asociados · Tabla de leads del formulario de contacto
--  Pegar completo en Supabase → SQL Editor → Run.
--  Es idempotente: puedes ejecutarlo más de una vez sin romper nada.
-- ════════════════════════════════════════════════════════════════════

create extension if not exists pgcrypto;  -- gen_random_uuid()

create table if not exists public.contact_leads (
  id          uuid        primary key default gen_random_uuid(),
  created_at  timestamptz not null    default now(),
  nombre      text        not null check (char_length(nombre)  between 3 and 120),
  correo      text        not null check (char_length(correo)  between 3 and 254),
  telefono    text                 check (telefono is null or char_length(telefono) <= 20),
  servicio    text                 check (servicio is null or char_length(servicio) <= 80),
  plan        text                 check (plan     is null or char_length(plan)     <= 80),
  mensaje     text        not null check (char_length(mensaje) between 10 and 2000),
  estado      text        not null default 'nuevo'
                                   check (estado in ('nuevo', 'contactado', 'cerrado')),
  ip_hash     text
);

comment on table  public.contact_leads         is 'Consultas recibidas desde el formulario web.';
comment on column public.contact_leads.estado  is 'Seguimiento comercial: nuevo → contactado → cerrado.';
comment on column public.contact_leads.ip_hash is 'SHA-256 de la IP con sal (nunca la IP en claro). Solo para control de spam.';

-- Índices para el seguimiento diario
create index if not exists contact_leads_created_at_idx on public.contact_leads (created_at desc);
create index if not exists contact_leads_estado_idx     on public.contact_leads (estado, created_at desc);

-- ── Seguridad ────────────────────────────────────────────────────────
-- RLS activado y SIN políticas: anon y authenticated no pueden leer ni
-- escribir nada. Solo el servidor, con la service_role key (que omite RLS),
-- puede insertar y consultar.
alter table public.contact_leads enable row level security;
alter table public.contact_leads force row level security;

-- Defensa en profundidad: quitamos también los privilegios de tabla a los
-- roles públicos de la API, por si alguien agrega una política por error.
revoke all on table public.contact_leads from anon, authenticated;
grant  all on table public.contact_leads to service_role;
