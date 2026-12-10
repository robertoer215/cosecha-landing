import { bienvenida, codigo, esBaja, telefonos } from './logica.ts';
const ok = (c: boolean, m: string) => { if (!c) throw new Error(m); };

Deno.test('teléfonos de México con y sin el 1', () => {
  ok(telefonos('5212221234567')[0] === '+522221234567', '521 → +52');
  ok(telefonos('522221234567').includes('+5212221234567'), '52 también busca 521');
  ok(telefonos('15551234567')[0] === '+15551234567', 'otro país igual');
});
Deno.test('código del botón', () => {
  ok(codigo('Hola, soy de la lista de Cosecha. Mi código: 1A2B3C4D') === '1a2b3c4d', 'con acento');
  ok(codigo('mi codigo 1a2b3c4d') === '1a2b3c4d', 'sin acento');
  ok(codigo('hola') === null, 'sin código');
});
Deno.test('BAJA solo como mensaje completo', () => {
  ok(esBaja('BAJA') && esBaja(' baja ') && esBaja('Baja.'), 'baja');
  ok(!esBaja('no me des de baja todavía'), 'frase no cuenta');
});
Deno.test('bienvenida según interés', () => {
  ok(bienvenida('app').includes('tu acceso') && !bienvenida('app').includes('ciudad'), 'app');
  ok(bienvenida('restaurante').includes('ciudad') && !bienvenida('restaurante').includes('tu acceso'), 'restaurante');
  ok(bienvenida('las_dos').includes('tu acceso') && bienvenida('las_dos').includes('ciudad'), 'las dos');
  for (const i of ['app', 'restaurante', 'las_dos'] as const) ok(bienvenida(i).includes('BAJA'), 'aviso de baja');
});
