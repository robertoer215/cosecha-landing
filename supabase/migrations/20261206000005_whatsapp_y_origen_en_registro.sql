-- Paso 1 final (decisión de Roberto, 2026-12-06): correo y WhatsApp obligatorios, origen en el registro.
-- "¿Qué quieres primero?" llena interes; probar_app sale de ahí (app o las_dos).
-- La tabla estaba vacía al aplicar este cambio.

alter table public.early_access
  add column whatsapp       text not null check (whatsapp ~ '^\+[0-9]{8,15}$'),
  add column como_se_entero text check (como_se_entero in ('tiktok', 'instagram', 'amigo', 'otro'));

revoke insert on public.early_access from anon;
grant insert (id, correo, whatsapp, ciudad, ciudad_otra, interes, probar_app, como_se_entero, consentimiento)
  on public.early_access to anon;

-- Paso 2: nueva salida neutral en "¿cuándo se te complica más comer bien?".
alter table public.early_access_respuestas
  drop constraint early_access_respuestas_momento_dificil_check,
  add constraint early_access_respuestas_momento_dificil_check
    check (momento_dificil in ('trabajo_escuela', 'cena', 'fines_semana', 'casi_nunca'));
