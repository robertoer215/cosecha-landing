import { armarCorreo } from './correo.ts';
const id = '00000000-0000-4000-8000-000000000000';
const app = armarCorreo({ id, correo: 'prueba@example.com', interes: 'app' });
const comer = armarCorreo({ id, correo: 'prueba@example.com', interes: 'restaurante' });
const dos = armarCorreo({ id, correo: 'prueba@example.com', interes: 'las_dos' });
const ok = (c: boolean, m: string) => { if (!c) throw new Error(m); };
Deno.test('cada interés ve su párrafo', () => {
  ok(app.text.includes('probar la app') && !app.text.includes('qué ciudad'), 'app');
  ok(comer.text.includes('qué ciudad') && !comer.text.includes('probar la app'), 'restaurante');
  ok(dos.text.includes('probar la app') && dos.text.includes('qué ciudad'), 'las dos');
});
Deno.test('siempre lleva baja y aviso', () => {
  for (const c of [app, comer, dos]) {
    ok(c.html.includes(`baja.html?id=${id}`) && c.text.includes(`baja.html?id=${id}`), 'baja');
    ok(c.html.includes('aviso-privacidad.html'), 'aviso');
    ok(!/gym/i.test(c.text), 'sin gym');
  }
});
