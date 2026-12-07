-- La función que Supabase crea para activar RLS automático en tablas nuevas no debe poder llamarla el público.
-- El disparador interno sigue funcionando (probado: tabla nueva nace con RLS activo).
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
