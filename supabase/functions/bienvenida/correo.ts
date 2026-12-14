// Texto del correo de bienvenida aprobado por Roberto el 2026-12-10 (A-07a); diseño con logo y botón de WhatsApp (2026-12-14).
// Usa las mismas frases que la landing; cambia según "¿Qué quieres primero?".
// Todos los enlaces van a cosechamx.com (Resend marca los enlaces a otros dominios como riesgo de spam):
// el botón pasa por whatsapp.html, que abre WhatsApp con el código del registro.

export type Registro = { id: string; correo: string; interes: 'restaurante' | 'app' | 'las_dos' };

export const ASUNTO = '¡Estás dentro del acceso anticipado de Cosecha!';
const SITIO = 'https://cosechamx.com';
const TINTA = '#5F2D0E', BOTON = '#AE511C', CREMA = '#FCFAF5', LINEA = '#F0EBE2';
const LETRA = "-apple-system,'Segoe UI',Helvetica,Arial,sans-serif";

export function armarCorreo(r: Registro) {
  const baja = `${SITIO}/baja.html?id=${r.id}`;
  const whatsapp = `${SITIO}/whatsapp.html?c=${r.id.slice(0, 8)}`;
  const quiereApp = r.interes === 'app' || r.interes === 'las_dos';
  const quiereComer = r.interes === 'restaurante' || r.interes === 'las_dos';
  const boton = quiereApp ? 'Recibe tu acceso por WhatsApp' : 'Recibe los avisos por WhatsApp';

  const intro = [
    'En Cosecha armamos tu plato con las porciones que tu cuerpo necesita: comida rica y balanceada, para que salgas a comer sin salirte de tu plan. Y con la app gratis tienes en un solo lugar tu diario de comida, tu entrenamiento y cómo vas avanzando.',
    ...(quiereApp ? ['Vas a probar la app antes que nadie. Te mandamos tu acceso por WhatsApp y, cuando la pruebes, te vamos a pedir tu opinión.'] : []),
    ...(quiereComer ? ['Te avisamos por WhatsApp antes que a nadie cuándo y en qué ciudad abrimos.'] : []),
  ];
  const activar = 'Para que te llegue, toca el botón y manda el mensaje que ya va escrito.';
  const cierre = 'Cosecha es lo que me hubiera gustado tener cuando empecé a entrenar.';
  const pregunta = 'Si hay algo que siempre te ha faltado al comer fuera, contéstame este correo; lo leo yo.';
  const pd = 'P. D. Seguir tu plan es más fácil cuando no lo haces solo. Si alguien cercano también lo intenta, compártele cosechamx.com.';

  const text = [
    '¡Estás dentro!', ...intro,
    `Para que te llegue, abre este enlace y manda el mensaje que ya va escrito: ${whatsapp}`,
    cierre, pregunta, 'Roberto Espejel\nFundador de Cosecha', pd,
    '—\nSal a comer sin salirte de tu plan.\nRecibes este correo porque te uniste a la lista en cosechamx.com.',
    `Si ya no quieres recibir nada, date de baja aquí: ${baja}`,
    `Aviso de privacidad: ${SITIO}/aviso-privacidad.html`,
  ].join('\n\n');

  const p = (t: string) => `<p style="margin:0 0 16px">${t}</p>`;
  const html = `<!DOCTYPE html><html lang="es-MX"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${ASUNTO}</title></head>
<body style="margin:0;padding:0;background:${CREMA}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${CREMA}"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px">
<tr><td style="padding:0 4px 24px"><a href="${SITIO}"><img src="${SITIO}/assets/correo/logo-cosecha.png" width="160" height="29" alt="COSECHA" style="display:block;border:0;width:160px;height:auto"></a></td></tr>
<tr><td style="background:#FFFFFF;border:1px solid ${LINEA};border-radius:16px;padding:32px 28px;font-family:${LETRA};font-size:16px;line-height:1.6;color:${TINTA}">
<p style="margin:0 0 20px;font-size:28px;line-height:1.2;font-weight:700">¡Estás dentro!</p>
${p(intro[0])}
<div style="margin:4px 0 20px"><img src="${SITIO}/assets/correo/plato-app.jpg" width="502" alt="Plato de Cosecha sobre una báscula junto a la app con los macros del día" style="display:block;border:0;width:100%;max-width:502px;height:auto;border-radius:12px"></div>
${intro.slice(1).map(p).join('\n')}
${p(activar)}
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 24px"><tr><td align="center" bgcolor="${BOTON}" style="border-radius:999px">
<a href="${whatsapp}" style="display:inline-block;padding:14px 26px;font-family:${LETRA};font-size:16px;font-weight:600;line-height:1.2;color:${CREMA};text-decoration:none;border-radius:999px">${boton}</a>
</td></tr></table>
${p(cierre)}
${p(`<strong>${pregunta}</strong>`)}
<p style="margin:24px 0 16px">Roberto Espejel<br><span style="opacity:.75">Fundador de Cosecha</span></p>
<p style="margin:24px 0 0;padding-top:16px;border-top:1px solid ${LINEA}">${pd.replace('cosechamx.com.', `<a href="${SITIO}" style="color:${BOTON}">cosechamx.com</a>.`)}</p>
</td></tr>
<tr><td style="padding:20px 4px 0;font-family:${LETRA};font-size:13px;line-height:1.5;color:${TINTA};opacity:.8">Sal a comer sin salirte de tu plan.<br>Recibes este correo porque te uniste a la lista en cosechamx.com. Si ya no quieres recibir nada, <a href="${baja}" style="color:${TINTA}">date de baja aquí</a>. · <a href="${SITIO}/aviso-privacidad.html" style="color:${TINTA}">Aviso de privacidad</a></td></tr>
</table>
</td></tr></table>
</body></html>`;

  return { asunto: ASUNTO, text, html, baja };
}
