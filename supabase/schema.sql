-- Схема общих лайков для сайта «Полка · Новый год со вкусом».
-- Выполните этот файл в Supabase Dashboard → SQL Editor → New query.
--
-- Модель доступа:
--   * читать агрегированные лайки может любой посетитель (select using true);
--   * добавлять, менять и удалять лайк может только его автор — строки
--     привязаны к auth.uid() анонимной сессии Supabase;
--   * имена и списки лайков публичны, поэтому не используйте здесь личные
--     данные, кроме отображаемого имени.

create table if not exists public.likes (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  display_name text not null default 'Гость'
    check (char_length(display_name) between 1 and 40),
  kind text not null check (kind in ('recipe', 'spirit')),
  item_id text not null check (char_length(item_id) between 1 and 80),
  created_at timestamptz not null default now(),
  primary key (user_id, kind, item_id)
);

create index if not exists likes_kind_item_idx on public.likes (kind, item_id);

alter table public.likes enable row level security;

drop policy if exists "Likes are public" on public.likes;
create policy "Likes are public"
  on public.likes for select
  using (true);

drop policy if exists "Users add own likes" on public.likes;
create policy "Users add own likes"
  on public.likes for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users update own likes" on public.likes;
create policy "Users update own likes"
  on public.likes for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users delete own likes" on public.likes;
create policy "Users delete own likes"
  on public.likes for delete
  to authenticated
  using (auth.uid() = user_id);

grant usage on schema public to anon, authenticated;
grant select on table public.likes to anon, authenticated;
grant insert, update, delete on table public.likes to authenticated;

alter table public.likes replica identity full;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'likes'
  ) then
    alter publication supabase_realtime add table public.likes;
  end if;
end $$;

-- Общий план вечеринки: расчёт гостей, запас алкоголя, добавленные бутылки
-- и чек-лист приборов. Одна публичная строка id = 'default'; читать может
-- каждый, изменять — любой посетитель с анонимной сессией Supabase.
create table if not exists public.party_state (
  id text primary key check (id = 'default'),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid() references auth.users(id) on delete set null
);

alter table public.party_state enable row level security;

drop policy if exists "Party plan is public" on public.party_state;
create policy "Party plan is public"
  on public.party_state for select
  using (true);

drop policy if exists "Authenticated can create party plan" on public.party_state;
create policy "Authenticated can create party plan"
  on public.party_state for insert
  to authenticated
  with check (id = 'default' and updated_by = auth.uid());

drop policy if exists "Authenticated can update party plan" on public.party_state;
create policy "Authenticated can update party plan"
  on public.party_state for update
  to authenticated
  using (id = 'default')
  with check (id = 'default' and updated_by = auth.uid());

grant select on table public.party_state to anon, authenticated;
grant insert, update on table public.party_state to authenticated;

insert into public.party_state (id, data)
values ('default', '{}'::jsonb)
on conflict (id) do nothing;

alter table public.party_state replica identity full;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'party_state'
  ) then
    alter publication supabase_realtime add table public.party_state;
  end if;
end $$;
