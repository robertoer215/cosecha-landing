-- A-07b (2026-12-10): WhatsApp de Cosecha. La persona escribe primero y la función "whatsapp" contesta.
-- La tabla early_access estaba vacía al aplicar este cambio.

-- Cuándo salió la bienvenida por WhatsApp (vacío = todavía no). Evita mandarla dos veces.
alter table public.early_access add column whatsapp_bienvenida timestamptz;

-- Todo lo que la gente escribe al WhatsApp de Cosecha, para leerlo (y para A-08, "lo que pide la gente").
-- Sin políticas: nadie con la llave pública puede leer ni escribir aquí; solo la función.
create table public.whatsapp_mensajes (
  id          bigint generated always as identity primary key,
  recibido    timestamptz not null default now(),
  wa_id       text not null,
  registro_id uuid references public.early_access(id) on delete set null,
  tipo        text,
  texto       text
);
alter table public.whatsapp_mensajes enable row level security;

-- La función entra con la llave secreta (service_role): solo lo que necesita.
grant select (id, whatsapp, interes, baja, whatsapp_bienvenida, fecha) on public.early_access to service_role;
grant update (whatsapp_bienvenida) on public.early_access to service_role;
grant insert (wa_id, registro_id, tipo, texto) on public.whatsapp_mensajes to service_role;
grant usage on sequence public.whatsapp_mensajes_id_seq to service_role;
