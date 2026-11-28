# Baby shower de Emmanuel

Invitación web con lista de regalos en tiempo real.

## Correr en local

```bash
npm install
# Copia .env.local y completa las variables de Supabase
npm run dev
```

## Variables de entorno

Crea `.env.local` con:

```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

## Cargar/editar regalos

Desde el dashboard de Supabase → Table Editor → tabla `gifts`.

## Liberar un regalo a mano

```sql
update gifts
set claimed_by_name=null, claimed_by_token=null, claimed_at=null
where id='<uuid-del-regalo>';
```

## Schema de Supabase

Ejecutar `supabase/schema.sql` completo en Supabase → SQL Editor.

## Deploy en Vercel

1. Importar repositorio en Vercel
2. Agregar variables de entorno: `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`
3. Framework preset: **Vite**
4. Deploy
