// A-07a: manda el correo de bienvenida cuando alguien se une a la lista.
// La llama el disparador pedir_bienvenida (pg_net) con solo el id del registro.
// Es pública a propósito (verify_jwt = false): solo actúa sobre un registro que existe, que no se dio de baja
// y que todavía no recibió su bienvenida, así que nadie puede usarla para mandar correos a otras direcciones.
import { armarCorreo, type Registro } from './correo.ts';

const URL_DB = Deno.env.get('SUPABASE_URL')!;
const LLAVE_DB = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}').default ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const db = (ruta: string, cuerpo: unknown) =>
  fetch(`${URL_DB}/rest/v1/${ruta}`, {
    method: 'PATCH',
    headers: { apikey: LLAVE_DB, 'Content-Type': 'application/json', Prefer: 'return=representation' },
    body: JSON.stringify(cuerpo),
  });

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('método no permitido', { status: 405 });
  const llaveResend = Deno.env.get('RESEND_API_KEY');
  if (!llaveResend) return new Response('falta RESEND_API_KEY', { status: 503 });

  const { id } = await req.json().catch(() => ({}));
  if (typeof id !== 'string' || !UUID.test(id)) return new Response('id inválido', { status: 400 });

  // Aparta el registro en un solo paso: así nunca salen dos bienvenidas para la misma persona.
  const r = await db(`early_access?id=eq.${id}&bienvenida_enviada=is.null&baja=is.false&select=id,correo,interes`,
    { bienvenida_enviada: new Date().toISOString() });
  if (!r.ok) { console.error('db', r.status, await r.text()); return new Response('error de base', { status: 500 }); }
  const [reg] = (await r.json()) as Registro[];
  if (!reg) return new Response('nada que enviar');

  const c = armarCorreo(reg);
  const envio = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${llaveResend}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: 'Roberto de Cosecha <hola@cosechamx.com>',
      to: [reg.correo], // sin reply_to: las respuestas van a hola@, que ImprovMX reenvía a Gmail (mismo dominio que envía)
      subject: c.asunto,
      html: c.html,
      text: c.text,
      // Botón "Cancelar suscripción" de Gmail y Apple Mail: un toque y queda dado de baja (RFC 8058).
      headers: {
        'List-Unsubscribe': `<${URL_DB}/functions/v1/baja?id=${reg.id}>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      },
    }),
  });
  if (!envio.ok) {
    console.error('resend', envio.status, await envio.text());
    await db(`early_access?id=eq.${id}&select=id`, { bienvenida_enviada: null }); // libera el registro para reintentar
    return new Response('no se pudo enviar', { status: 502 });
  }
  return new Response('enviado');
});
