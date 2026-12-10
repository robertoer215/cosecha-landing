// A-07b: reglas del WhatsApp de Cosecha, sin red ni base (se prueban en logica_test.ts).

export type Interes = 'restaurante' | 'app' | 'las_dos';

// Meta manda los celulares de México a veces como 521 + 10 dígitos; la lista los guarda como +52 + 10.
// Devuelve las dos formas para buscar a la persona sin importar cuál quedó guardada.
export function telefonos(waId: string): string[] {
  const d = waId.replace(/\D/g, '');
  if (d.startsWith('521') && d.length === 13) return ['+52' + d.slice(3), '+' + d];
  if (d.startsWith('52') && d.length === 12) return ['+' + d, '+521' + d.slice(2)];
  return ['+' + d];
}

// El botón de la página manda "… Mi código: 1a2b3c4d" (los primeros 8 caracteres del id del registro).
export function codigo(texto: string): string | null {
  return texto.match(/c[óo]digo:?\s*([0-9a-f]{8})\b/i)?.[1].toLowerCase() ?? null;
}

export const esBaja = (texto: string) => /^\s*baja\s*[.!]?\s*$/i.test(texto);

const AVISO_BAJA = 'Si ya no quieres mensajes, escribe BAJA.';

export function bienvenida(interes: Interes): string {
  const app = interes === 'app' || interes === 'las_dos';
  const comer = interes === 'restaurante' || interes === 'las_dos';
  return [
    '¡Estás dentro! Soy Roberto, de Cosecha.',
    ...(app ? ['Vas a probar la app antes que nadie: en cuanto esté lista, te mando por aquí tu acceso. Cuando la pruebes, te voy a pedir tu opinión.'] : []),
    ...(comer ? ['Te aviso por aquí antes que a nadie cuándo y en qué ciudad abrimos.'] : []),
    'Gracias por sumarte. Seguir tu plan es más fácil cuando no lo haces solo.',
    AVISO_BAJA,
  ].join('\n\n');
}

export const SIN_REGISTRO =
  '¡Hola! Para unirte al acceso anticipado de Cosecha, regístrate en https://cosechamx.com. Toma un minuto.';

export const BAJA_LISTA =
  'Listo, te diste de baja y ya no te vamos a escribir. Si cambias de opinión, puedes volver a unirte en https://cosechamx.com.';
