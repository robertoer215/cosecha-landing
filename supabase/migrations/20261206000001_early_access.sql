-- Lista de early access de Cosecha.
-- El público (llave publicable, rol anon) solo puede ANOTARSE; nadie de fuera puede leer la lista.
-- Sin datos de salud: solo correo, ciudad y respuestas de validación.

create table public.early_access (
  id               uuid primary key default gen_random_uuid(),
  correo           text not null
                   check (length(correo) <= 254 and correo ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  ciudad           text not null
                   check (ciudad in ('puebla', 'cdmx', 'otra', 'fuera_mexico')),
  ciudad_otra      text check (length(ciudad_otra) <= 100),
  como_comes_fuera text check (length(como_comes_fuera) <= 500),
  funcion_semanal  text check (length(funcion_semanal) <= 500),
  cuanto_pagarias  text check (length(cuanto_pagarias) <= 100),
  consentimiento   boolean not null check (consentimiento),
  fecha            timestamptz not null default now(),
  baja             boolean not null default false,
  check (ciudad <> 'otra' or coalesce(length(trim(ciudad_otra)), 0) > 0)
);

-- Un correo se anota una sola vez (sin importar mayúsculas).
create unique index early_access_correo_unico on public.early_access (lower(correo));

alter table public.early_access enable row level security;

-- El público solo puede insertar estas columnas (no puede tocar fecha, baja ni id) y nada más.
revoke all on public.early_access from anon, authenticated;
grant insert (correo, ciudad, ciudad_otra, como_comes_fuera, funcion_semanal, cuanto_pagarias, consentimiento)
  on public.early_access to anon;

create policy "publico_se_anota_con_consentimiento"
  on public.early_access for insert to anon
  with check (consentimiento and baja = false);
