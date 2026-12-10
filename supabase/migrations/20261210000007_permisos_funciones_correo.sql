-- A-07a (2026-12-10): las funciones bienvenida y baja entran con la llave secreta (rol service_role),
-- que en este proyecto no tiene permisos por defecto sobre la tabla. Solo lo que necesitan:
-- leer a quién escribir y marcar la bienvenida enviada o la baja.
grant select (id, correo, interes, baja, bienvenida_enviada) on public.early_access to service_role;
grant update (baja, bienvenida_enviada) on public.early_access to service_role;
