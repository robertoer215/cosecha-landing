// Texto del correo de bienvenida aprobado por Roberto el 2026-12-10 (A-07a).
// Usa las mismas frases que la landing; cambia según "¿Qué quieres primero?".

export type Registro = { id: string; correo: string; interes: 'restaurante' | 'app' | 'las_dos' };

export const ASUNTO = '¡Estás dentro del acceso anticipado de Cosecha!';
const SITIO = 'https://cosechamx.com';

export function armarCorreo(r: Registro) {
  const baja = `${SITIO}/baja.html?id=${r.id}`;
  const quiereApp = r.interes === 'app' || r.interes === 'las_dos';
  const quiereComer = r.interes === 'restaurante' || r.interes === 'las_dos';

  const cuerpo = [
    'En Cosecha armamos tu plato con las porciones que tu cuerpo necesita: comida rica y balanceada, para que salgas a comer sin salirte de tu plan. Y con la app gratis tienes en un solo lugar tu diario de comida, tu entrenamiento y cómo vas avanzando.',
    ...(quiereApp ? ['Vas a probar la app antes que nadie. Te mandamos tu acceso por WhatsApp y, cuando la pruebes, te vamos a pedir tu opinión.'] : []),
    ...(quiereComer ? ['Te avisamos por WhatsApp antes que a nadie cuándo y en qué ciudad abrimos.'] : []),
    'Cosecha es lo que me hubiera gustado tener cuando empecé a entrenar. Si hay algo que siempre te ha faltado al comer fuera, contéstame este correo; lo leo yo.',
  ];
  const pd = 'P. D. Seguir tu plan es más fácil cuando no lo haces solo. Si alguien cercano también lo intenta, compártele cosechamx.com.';

  const text = [
    '¡Estás dentro!', ...cuerpo, 'Roberto Espejel\nFundador de Cosecha', pd,
    '—\nSal a comer sin salirte de tu plan.\nRecibes este correo porque te uniste a la lista en cosechamx.com.',
    `Si ya no quieres recibir nada, date de baja aquí: ${baja}`,
    `Aviso de privacidad: ${SITIO}/aviso-privacidad.html`,
  ].join('\n\n');

  const p = (t: string) => `<p style="margin:0 0 16px">${t}</p>`;
  const html = `<!DOCTYPE html><html lang="es-MX"><body style="margin:0;background:#FCFAF5">
<div style="max-width:560px;margin:0 auto;padding:32px 24px;font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.6;color:#5F2D0E">
<p style="margin:0 0 16px;font-size:22px;font-weight:700">¡Estás dentro!</p>
${cuerpo.map(p).join('\n')}
<p style="margin:24px 0 16px">Roberto Espejel<br>Fundador de Cosecha</p>
${p(pd.replace('cosechamx.com.', `<a href="${SITIO}" style="color:#AE511C">cosechamx.com</a>.`))}
<hr style="border:0;border-top:1px solid #F0EBE2;margin:32px 0 16px">
<p style="margin:0;font-size:13px;line-height:1.5;opacity:.8">Sal a comer sin salirte de tu plan. · Recibes este correo porque te uniste a la lista en cosechamx.com. Si ya no quieres recibir nada, <a href="${baja}" style="color:#5F2D0E">date de baja aquí</a>. · <a href="${SITIO}/aviso-privacidad.html" style="color:#5F2D0E">Aviso de privacidad</a></p>
</div></body></html>`;

  return { asunto: ASUNTO, text, html, baja };
}
