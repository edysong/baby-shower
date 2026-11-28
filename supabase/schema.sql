-- =========================================================
-- Baby shower de Emmanuel — esquema Supabase
-- Ejecutar completo en: Supabase > SQL Editor > New query
-- =========================================================

-- Lista de regalos
create table if not exists public.gifts (
  id               uuid primary key default gen_random_uuid(),
  name             text not null,
  note             text,                -- ej: "talla 0-3 meses"
  category         text not null default 'Otros',
  sort             int  not null default 0,
  claimed_by_name  text,
  claimed_by_token uuid,                -- token anónimo del invitado (NUNCA se expone)
  claimed_at       timestamptz,
  created_at       timestamptz not null default now()
);

alter table public.gifts enable row level security;

-- Nadie lee ni escribe la tabla directo desde el cliente.
-- (Sin políticas = acceso denegado para anon/authenticated.)

-- Vista pública SIN el token
create or replace view public.gifts_public
with (security_invoker = false) as
  select id, name, note, category, sort, claimed_by_name, claimed_at
  from public.gifts;

grant select on public.gifts_public to anon, authenticated;

-- Reclamar un regalo (atómico: solo si está libre)
create or replace function public.claim_gift(p_gift uuid, p_name text, p_token uuid)
returns boolean
language plpgsql security definer set search_path = public as $$
declare v_name text := trim(coalesce(p_name, ''));
begin
  if length(v_name) < 2 or length(v_name) > 40 then
    raise exception 'Nombre inválido';
  end if;
  if p_token is null then
    raise exception 'Token inválido';
  end if;
  update gifts
     set claimed_by_name = v_name, claimed_by_token = p_token, claimed_at = now()
   where id = p_gift and claimed_by_token is null;
  return found;
end $$;

-- Liberar un regalo (solo quien lo reclamó)
create or replace function public.release_gift(p_gift uuid, p_token uuid)
returns boolean
language plpgsql security definer set search_path = public as $$
begin
  update gifts
     set claimed_by_name = null, claimed_by_token = null, claimed_at = null
   where id = p_gift and claimed_by_token = p_token;
  return found;
end $$;

-- Qué regalos reclamó este invitado (para mostrar "Ya no lo llevo")
create or replace function public.my_gifts(p_token uuid)
returns setof uuid
language sql security definer set search_path = public as $$
  select id from gifts where claimed_by_token = p_token;
$$;

revoke all on function public.claim_gift(uuid, text, uuid)  from public;
revoke all on function public.release_gift(uuid, uuid)      from public;
revoke all on function public.my_gifts(uuid)                from public;
grant execute on function public.claim_gift(uuid, text, uuid) to anon, authenticated;
grant execute on function public.release_gift(uuid, uuid)     to anon, authenticated;
grant execute on function public.my_gifts(uuid)               to anon, authenticated;

-- Realtime: emite cambios de la tabla. El cliente, al recibir un evento,
-- vuelve a pedir la vista gifts_public (así el token nunca viaja).
-- Como la tabla tiene RLS sin políticas, anon no recibe el payload de las filas;
-- usamos un canal "broadcast" desde un trigger para avisar que algo cambió.
create or replace function public.notify_gifts_changed()
returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform realtime.send(
    jsonb_build_object('id', coalesce(new.id, old.id)),
    'gifts_changed',
    'gifts',
    false   -- canal público
  );
  return null;
end $$;

drop trigger if exists gifts_changed on public.gifts;
create trigger gifts_changed
after insert or update or delete on public.gifts
for each row execute function public.notify_gifts_changed();

-- =========================================================
-- Lista de regalos de Emmanuel
-- =========================================================
-- Para REEMPLAZAR la lista: borrar los datos existentes y volver a insertar:
--   delete from public.gifts;
-- Luego ejecutar el insert a continuación.
insert into public.gifts (name, note, category, sort) values
  -- Aseo y cuidado
  ('Tina o bañera para bebé',              null,  'Aseo y cuidado',         1),
  ('Kit de aseo y cuidado',                null,  'Aseo y cuidado',         2),
  ('Aspirador nasal',                      null,  'Aseo y cuidado',         3),

  -- Ropa
  ('Body 0 a 3 meses',                     null,  'Ropa',                  10),
  ('Body 3 a 6 meses',                     null,  'Ropa',                  11),
  ('Body 6 a 9 meses',                     null,  'Ropa',                  12),
  ('Body 9 meses en adelante',             null,  'Ropa',                  13),
  ('Pijama 0 a 3 meses',                   null,  'Ropa',                  14),
  ('Pijama 3 a 6 meses',                   null,  'Ropa',                  15),
  ('Pijama 6 a 9 meses',                   null,  'Ropa',                  16),
  ('Pijama 9 meses en adelante',           null,  'Ropa',                  17),
  ('Conjunto de ropa 0 a 3 meses',         null,  'Ropa',                  18),
  ('Conjunto de ropa 3 a 6 meses',         null,  'Ropa',                  19),
  ('Conjunto de ropa 6 a 9 meses',         null,  'Ropa',                  20),
  ('Conjunto de ropa 9 meses en adelante', null,  'Ropa',                  21),
  ('Semanario',                            null,  'Ropa',                  22),
  ('Par de medias y gorrito',              null,  'Ropa',                  23),
  ('Toalla + limpia babitas',              null,  'Ropa',                  24),
  ('Manta o cobija',                       null,  'Ropa',                  25),
  ('Paño de muselina',                     null,  'Ropa',                  26),

  -- Alimentación y lactancia
  ('Set de teteros',                       null,  'Alimentación',          30),
  ('Set de alimentación',                  null,  'Alimentación',          31),
  ('Chupo para la fruta + porta chupo',    null,  'Alimentación',          32),
  ('Esterilizador de teteros',             null,  'Alimentación',          33),
  ('Extractor de leche',                   null,  'Alimentación',          34),
  ('Paquete de protectores de lactancia',  null,  'Alimentación',          35),
  ('Cepillo para lavar teteros',           null,  'Alimentación',          36),

  -- Habitación y descanso
  ('Juego de sábanas para cuna',           null,  'Habitación',            40),
  ('Protector de colchón impermeable',     null,  'Habitación',            41),
  ('Móvil para cuna',                      null,  'Habitación',            42),
  ('Monitor de bebé',                      null,  'Habitación',            43),
  ('Lámpara de noche',                     null,  'Habitación',            44),

  -- Paseo
  ('Pañalera',                             null,  'Paseo',                 50),
  ('Cambiador portátil',                   null,  'Paseo',                 51),
  ('Portabebé o fular',                    null,  'Paseo',                 52),

  -- Juguetes y estimulación
  ('Gimnasio o tapete de actividades',     null,  'Juguetes',              60),
  ('Sonajero y mordedor',                  null,  'Juguetes',              61),
  ('Libro de tela',                        null,  'Juguetes',              62),

  -- Regalos grandes
  ('Coche',                                null,  'Regalos grandes',       70),
  ('Silla para carro',                     null,  'Regalos grandes',       71),
  ('Cuna o corral',                        null,  'Regalos grandes',       72);
