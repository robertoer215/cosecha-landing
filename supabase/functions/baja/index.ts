// A-07a: da de baja a una persona de la lista (baja = true). Después de esto no se le vuelve a escribir.
// La llaman el botón "Cancelar suscripción" del correo (POST con ?id=, RFC 8058) y la página cosechamx.com/baja.html.
// Pública a propósito (verify_jwt = false): el id es un UUID que solo viaja en el correo de cada persona,
// y lo único que puede hacer es dar de baja ese registro.
const URL_DB = Deno.env.get('SUPABASE_URL')!;
const LLAVE_DB = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}').default ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ORIGENES = ['https://cosechamx.com', 'https://www.cosechamx.com', 'http://localhost:8766'];

Deno.serve(async (req) => {
  const origen = req.headers.get('origin') ?? '';
  const cors = {
    'Access-Control-Allow-Origin': ORIGENES.includes(origen) ? origen : ORIGENES[0],
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'content-type',
  };
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  if (req.method !== 'POST') return new Response('método no permitido', { status: 405, headers: cors });

  const id = new URL(req.url).searchParams.get('id') ?? (await req.json().catch(() => ({}))).id;
  if (typeof id !== 'string' || !UUID.test(id)) return new Response('id inválido', { status: 400, headers: cors });

  const r = await fetch(`${URL_DB}/rest/v1/early_access?id=eq.${id}`, {
    method: 'PATCH',
    headers: { apikey: LLAVE_DB, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify({ baja: true }),
  });
  if (!r.ok) console.error('db', r.status, await r.text());
  return new Response(r.ok ? 'listo' : 'error', { status: r.ok ? 200 : 500, headers: cors });
});
