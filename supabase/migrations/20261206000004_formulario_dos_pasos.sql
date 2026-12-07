-- Formulario en dos pasos (decisión de Roberto, 2026-12-06).
-- Paso 1 (early_access): lo mínimo para estar en la lista. Se guarda al instante.
-- Paso 2 (early_access_respuestas): preguntas de validación, opcionales, ligadas al registro.
-- La página genera el id del registro (uuid aleatorio) para poder ligar el paso 2 sin leer la lista.
-- La tabla estaba vacía al aplicar este cambio.

alter table public.early_access
  drop constraint whatsapp_solo_probadores,
  drop column whatsapp,
  drop column momento_dificil,
  drop column ultima_vez,
  drop column precio_plato,
  drop column como_se_entero;

revoke insert on public.early_access from anon;
grant insert (id, correo, nombre, ciudad, ciudad_otra, interes, probar_app, consentimiento)
  on public.early_access to anon;

create table public.early_access_respuestas (
  id              uuid primary key default gen_random_uuid(),
  registro_id     uuid not null unique references public.early_access (id) on delete cascade,
  momento_dificil text check (momento_dificil in ('trabajo_escuela', 'cena', 'fines_semana')),
  ultima_vez      text check (ultima_vez in ('cocine', 'domicilio', 'lo_primero', 'me_la_salte')),
  precio_plato    integer check (precio_plato between 0 and 5000),
  como_se_entero  text check (como_se_entero in ('tiktok', 'instagram', 'amigo', 'otro')),
  whatsapp        text check (whatsapp ~ '^[0-9 +()-]{8,20}$'),
  fecha           timestamptz not null default now()
);

alter table public.early_access_respuestas enable row level security;

revoke all on public.early_access_respuestas from anon, authenticated;
grant insert (registro_id, momento_dificil, ultima_vez, precio_plato, como_se_entero, whatsapp)
  on public.early_access_respuestas to anon;

create policy "publico_responde_paso_2"
  on public.early_access_respuestas for insert to anon
  with check (true);
