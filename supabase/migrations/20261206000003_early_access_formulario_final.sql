-- Formulario final de early access (aprobado por Roberto el 2026-12-06).
-- Gancho: acceso anticipado a la app. Sin datos de salud.
-- La tabla estaba vacía al aplicar este cambio.

alter table public.early_access
  drop column como_comes_fuera,
  drop column funcion_semanal,
  drop column cuanto_pagarias,
  add column nombre          text check (length(nombre) <= 60),
  add column interes         text not null check (interes in ('restaurante', 'app', 'las_dos')),
  add column probar_app      boolean not null default false,
  add column whatsapp        text check (whatsapp ~ '^[0-9 +()-]{8,20}$'),
  add column momento_dificil text check (momento_dificil in ('trabajo_escuela', 'cena', 'fines_semana')),
  add column ultima_vez      text check (ultima_vez in ('cocine', 'domicilio', 'lo_primero', 'me_la_salte')),
  add column precio_plato    integer check (precio_plato between 0 and 5000),
  add column como_se_entero  text check (como_se_entero in ('tiktok', 'instagram', 'amigo', 'otro')),
  -- El WhatsApp solo se pide a quien quiere probar la app.
  add constraint whatsapp_solo_probadores check (whatsapp is null or probar_app);

-- El público solo puede insertar estas columnas (no fecha, baja ni id).
revoke insert on public.early_access from anon;
grant insert (correo, nombre, ciudad, ciudad_otra, interes, probar_app, whatsapp,
              momento_dificil, ultima_vez, precio_plato, como_se_entero, consentimiento)
  on public.early_access to anon;
