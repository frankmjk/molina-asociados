# Configuración del backend (Fase 2)

El formulario guarda cada consulta en **Supabase** y envía dos correos con **Resend**: un aviso al estudio y una confirmación al cliente.

## 1. Crear la tabla en Supabase

1. Entra a [supabase.com](https://supabase.com) y crea un proyecto (o abre el que ya tienes).
2. En el menú lateral abre **SQL Editor** y haz clic en **New query**.
3. Pega todo el contenido de `supabase/schema.sql` y presiona **Run**.
4. Verifica en **Table Editor** que aparezca la tabla `contact_leads` con el candado de **RLS enabled**.

El script se puede ejecutar más de una vez sin problema. La tabla queda cerrada al público: solo el servidor, con la `service_role` key, puede leerla y escribir en ella.

## 2. Configurar Resend

1. Crea una cuenta en [resend.com](https://resend.com) y genera una **API Key** en *API Keys*.
2. **Para pruebas** usa como remitente `onboarding@resend.dev`. Con ese remitente, Resend **solo entrega correos al email con el que te registraste**, así que la confirmación al cliente solo te llegará si pruebas con tu propio correo.
3. **Para producción** verifica tu dominio en *Domains*: Resend te dará unos registros DNS para agregar. Luego usa un remitente como `web@tudominio.pe`.

## 3. Variables de entorno

Copia `.env.example` como `.env.local` en la raíz del proyecto y complétalo:

| Variable | Dónde se obtiene |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API → **Project URL** |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API → **service_role** (secreta) |
| `RESEND_API_KEY` | Resend → API Keys |
| `CONTACT_FROM_EMAIL` | Remitente, por ejemplo `Molina & Asociados <onboarding@resend.dev>` |
| `CONTACT_TO_EMAIL` | Bandeja del estudio que recibe las consultas |
| `IP_HASH_SALT` | Opcional: cualquier texto largo y aleatorio |

> ⚠️ La `service_role` key salta todas las reglas de seguridad. Nunca la pongas en una variable `NEXT_PUBLIC_…` ni la compartas. Solo la usa `lib/server/supabase.ts`, y el paquete `server-only` impide que llegue al navegador.

## 4. Probar en local

```bash
npm install
npm run dev
```

1. Abre http://localhost:3000/#contacto.
2. Completa el formulario **tomándote al menos 3 segundos**; si lo envías más rápido, el filtro anti-bot lo descarta en silencio. Envíalo.
3. Comprueba que:
   - en Supabase → Table Editor → `contact_leads` aparece la fila con `estado = nuevo`;
   - el aviso llega a `CONTACT_TO_EMAIL`, con el botón "Responder por WhatsApp" si dejaste teléfono;
   - la confirmación llega al correo que escribiste en el formulario.
4. Si algo falla, la terminal de `npm run dev` muestra mensajes que empiezan con `[contact]`.

## Cómo se comporta

- **Anti-spam:** honeypot, tiempo mínimo de llenado y un límite de **5 envíos cada 10 minutos por IP**. La IP nunca se guarda en claro, solo su hash.
- **No se pierde ningún lead:**
  - si falla el correo pero se guardó en Supabase, el cliente ve el mensaje de éxito y el error queda en el log;
  - si falla Supabase pero el aviso por correo salió, también responde éxito;
  - solo si fallan las dos cosas el cliente ve un error y se le ofrece escribir por WhatsApp.
- **Rate limit en memoria:** es exacto en un servidor Node único (`npm start`). En hosting serverless como Vercel cada instancia lleva su propia cuenta, así que frena las ráfagas pero no es un límite global.
- **Seguimiento:** cambia la columna `estado` a `contactado` o `cerrado` desde el Table Editor de Supabase.
