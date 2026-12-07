// Conexión pública de la landing con Supabase.
// La llave PUBLICABLE (empieza con sb_publishable_) es pública por diseño: va en la página.
// Lo único que puede hacer es anotar registros en early_access; leer la lista está bloqueado por las reglas de acceso.
// NUNCA pongas aquí la llave secreta (sb_secret_ / service_role).
window.COSECHA_CONFIG = {
  supabaseUrl: 'https://gxqlvgsxpqbukbhempar.supabase.co',
  supabaseKey: 'sb_publishable_T4uD2EgnGo2qgFJC9TiULQ_QW9XHe-z' // llave publicable (solo puede anotar en la lista)
};
