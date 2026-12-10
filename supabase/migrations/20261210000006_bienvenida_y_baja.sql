-- A-07a (2026-12-10): correo de bienvenida al unirse y baja de un toque.
-- La tabla estaba vacía al aplicar este cambio.

create extension if not exists pg_net with schema extensions;

-- Cuándo salió la bienvenida (vacío = todavía no). La función "bienvenida" la llena y evita correos dobles.
alter table public.early_access add column bienvenida_enviada timestamptz;

-- Al insertar un registro, avisa a la función "bienvenida". Solo viaja el id: el correo lo busca la función.
create or replace function public.pedir_bienvenida() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform net.http_post(
    url := 'https://gxqlvgsxpqbukbhempar.supabase.co/functions/v1/bienvenida',
    body := jsonb_build_object('id', new.id)
  );
  return new;
end $$;
revoke execute on function public.pedir_bienvenida() from public, anon, authenticated;

create trigger pedir_bienvenida after insert on public.early_access
  for each row execute function public.pedir_bienvenida();
