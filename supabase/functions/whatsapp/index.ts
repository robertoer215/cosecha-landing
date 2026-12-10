// A-07b: webhook del WhatsApp de Cosecha (Cloud API de Meta).
// GET: Meta comprueba la dirección con WHATSAPP_VERIFY_TOKEN. POST: llegan los mensajes, firmados con el secreto de la app.
// La persona escribe primero (botón de la página), así que las respuestas son de servicio: gratis hasta 1,000 al mes.
import { BAJA_LISTA, bienvenida, codigo, esBaja, type Interes, SIN_REGISTRO, telefonos } from './logica.ts';

const GRAPH = 'https://graph.facebook.com/v27.0';
const URL_DB = Deno.env.get('SUPABASE_URL')!;
const LLAVE_DB = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}').default ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

type Registro = { id: string; interes: Interes; baja: boolean; whatsapp_bienvenida: string | null };

const db = (ruta: string, init: RequestInit = {}) =>
  fetch(`${URL_DB}/rest/v1/${ruta}`, {
    ...init,
    headers: { apikey: LLAVE_DB, 'Content-Type': 'application/json', Prefer: 'return=representation', ...init.headers },
  });

async function firmaValida(cuerpo: string, firma: string | null, secreto: string) {
  if (!firma?.startsWith('sha256=')) return false;
  const llave = await crypto.subtle.importKey('raw', new TextEncoder().encode(secreto), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const hex = [...new Uint8Array(await crypto.subtle.sign('HMAC', llave, new TextEncoder().encode(cuerpo)))]
    .map((b) => b.toString(16).padStart(2, '0')).join('');
  const esperada = 'sha256=' + hex;
  let dif = esperada.length ^ firma.length;
  for (let i = 0; i < esperada.length; i++) dif |= esperada.charCodeAt(i) ^ (firma.charCodeAt(i) || 0);
  return dif === 0;
}

async function buscar(waId: string, cod: string | null): Promise<Registro | null> {
  const campos = 'select=id,interes,baja,whatsapp_bienvenida';
  const tels = telefonos(waId).map((t) => `"${t}"`).join(',');
  let r = await db(`early_access?whatsapp=in.(${encodeURIComponent(tels)})&${campos}&order=fecha.desc&limit=1`);
  let [reg] = r.ok ? await r.json() : [];
  if (!reg && cod) {
    r = await db(`early_access?id=gte.${cod}-0000-0000-0000-000000000000&id=lte.${cod}-ffff-ffff-ffff-ffffffffffff&${campos}&limit=1`);
    [reg] = r.ok ? await r.json() : [];
  }
  return reg ?? null;
}

async function contestar(telId: string, para: string, texto: string) {
  const r = await fetch(`${GRAPH}/${telId}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${Deno.env.get('WHATSAPP_TOKEN')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ messaging_product: 'whatsapp', to: para, type: 'text', text: { body: texto, preview_url: false } }),
  });
  if (!r.ok) console.error('whatsapp', r.status, await r.text());
  return r.ok;
}

Deno.serve(async (req) => {
  const url = new URL(req.url);
  if (req.method === 'GET') {
    const ok = url.searchParams.get('hub.mode') === 'subscribe' &&
      url.searchParams.get('hub.verify_token') === Deno.env.get('WHATSAPP_VERIFY_TOKEN');
    return ok ? new Response(url.searchParams.get('hub.challenge')) : new Response('no', { status: 403 });
  }
  if (req.method !== 'POST') return new Response('método no permitido', { status: 405 });

  const cuerpo = await req.text();
  const secreto = Deno.env.get('WHATSAPP_APP_SECRET');
  if (!secreto || !(await firmaValida(cuerpo, req.headers.get('x-hub-signature-256'), secreto))) {
    return new Response('firma inválida', { status: 401 });
  }

  const datos = JSON.parse(cuerpo);
  for (const entrada of datos.entry ?? []) {
    for (const cambio of entrada.changes ?? []) {
      const v = cambio.value ?? {};
      for (const m of v.messages ?? []) {
        const texto: string = m.text?.body ?? m.button?.text ?? '';
        const reg = await buscar(m.from, codigo(texto));
        await db('whatsapp_mensajes', {
          method: 'POST', headers: { Prefer: 'return=minimal' },
          body: JSON.stringify({ wa_id: m.from, registro_id: reg?.id ?? null, tipo: m.type, texto: texto || null }),
        });

        if (esBaja(texto)) {
          if (reg) await db(`early_access?id=eq.${reg.id}&select=id`, { method: 'PATCH', body: JSON.stringify({ baja: true }) });
          await contestar(v.metadata.phone_number_id, m.from, BAJA_LISTA);
        } else if (!reg) {
          await contestar(v.metadata.phone_number_id, m.from, SIN_REGISTRO);
        } else if (!reg.baja && !reg.whatsapp_bienvenida) {
          // Aparta antes de enviar para que dos mensajes seguidos no saquen dos bienvenidas.
          const r = await db(`early_access?id=eq.${reg.id}&whatsapp_bienvenida=is.null&select=id`,
            { method: 'PATCH', body: JSON.stringify({ whatsapp_bienvenida: new Date().toISOString() }) });
          const [apartado] = r.ok ? await r.json() : [];
          if (apartado && !(await contestar(v.metadata.phone_number_id, m.from, bienvenida(reg.interes)))) {
            await db(`early_access?id=eq.${reg.id}&select=id`, { method: 'PATCH', body: JSON.stringify({ whatsapp_bienvenida: null }) });
          }
        }
        // Ya recibió su bienvenida: el mensaje queda guardado en whatsapp_mensajes para que Roberto lo lea.
      }
    }
  }
  return new Response('ok'); // Meta reintenta si no recibe 200
});
