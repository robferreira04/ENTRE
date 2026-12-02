-- ENTRE · pareamento privado entre duas contas com código de convite
create table if not exists public.connections (
  id uuid primary key default gen_random_uuid(),
  invite_code text not null unique,
  user1_id uuid not null references auth.users (id) on delete cascade,
  user2_id uuid references auth.users (id) on delete set null,
  status text not null default 'waiting',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint connections_invite_code_format check (invite_code ~ '^[A-Z0-9]{6}$'),
  constraint connections_no_self_connection check (user2_id is null or user1_id <> user2_id),
  constraint connections_status_matches_users check (
    (status = 'waiting' and user2_id is null)
    or (status = 'connected' and user2_id is not null)
  )
);

create unique index if not exists connections_invite_code_lower_idx
  on public.connections (lower(invite_code));

alter table public.connections enable row level security;
alter table public.connections replica identity full;

drop policy if exists "conexão: ler participante" on public.connections;
create policy "conexão: ler participante"
  on public.connections for select to authenticated
  using ((select auth.uid()) = user1_id or (select auth.uid()) = user2_id);

drop policy if exists "conexão: criar convite" on public.connections;
create policy "conexão: criar convite"
  on public.connections for insert to authenticated
  with check (
    (select auth.uid()) = user1_id
    and user2_id is null
    and status = 'waiting'
  );

-- Quem recebe o código pode ocupar uma sala waiting apenas uma vez.
-- O código funciona como o segredo compartilhado do convite.
drop policy if exists "conexão: entrar com convite" on public.connections;
create policy "conexão: entrar com convite"
  on public.connections for update to authenticated
  using (
    user2_id is null
    and status = 'waiting'
    and user1_id <> (select auth.uid())
  )
  with check (
    user2_id = (select auth.uid())
    and status = 'connected'
    and user1_id <> (select auth.uid())
  );

create or replace function public.touch_connections_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke execute on function public.touch_connections_updated_at() from public, anon, authenticated;

drop trigger if exists connections_touch on public.connections;
create trigger connections_touch
  before update on public.connections
  for each row execute function public.touch_connections_updated_at();

-- Faz o UPDATE do user2 chegar aos dois celulares pelo Supabase Realtime.
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'connections'
  ) then
    alter publication supabase_realtime add table public.connections;
  end if;
exception
  when undefined_object then
    null;
end;
$$;
