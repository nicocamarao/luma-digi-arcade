-- Luma v1. Run as the project owner in the Supabase SQL editor.
-- Existing game tables and Realtime topics are left alone.
begin;

create table if not exists public.luma_profiles (
  owner_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (length(trim(name)) between 2 and 24)
);

create table if not exists public.luma_rewards (
  owner_id uuid default auth.uid() references auth.users(id) on delete cascade,
  game text check (game ~ '^[A-Za-z0-9_-]{1,80}$'),
  key text check (key in ('first','task','three')),
  points smallint generated always as (case key when 'first' then 10 when 'task' then 25 when 'three' then 50 end) stored,
  at bigint not null default (extract(epoch from now()) * 1000)::bigint,
  primary key(owner_id, game, key)
);

create table if not exists public.luma_posts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  board text not null check (board ~ '^[A-Za-z0-9_-]{1,80}$'),
  parent uuid references public.luma_posts(id) on delete cascade,
  name text not null check (length(trim(name)) between 2 and 24),
  title text not null default '',
  body text not null check (length(trim(body)) between 1 and 1600),
  at bigint not null default (extract(epoch from clock_timestamp()) * 1000)::bigint,
  check ((parent is null and length(trim(title)) between 1 and 100)
         or (parent is not null and title = ''))
);
create index if not exists luma_posts_recent on public.luma_posts (at desc);
create index if not exists luma_posts_thread on public.luma_posts (parent);
create index if not exists luma_posts_by_user on public.luma_posts (owner_id, at desc);

alter table public.luma_profiles enable row level security;
alter table public.luma_rewards enable row level security;
alter table public.luma_posts enable row level security;
revoke all on public.luma_profiles, public.luma_rewards, public.luma_posts from public, anon, authenticated;

grant select, insert, update(name) on public.luma_profiles to authenticated;
grant select, insert(owner_id, game, key, at) on public.luma_rewards to authenticated;
-- Public posts expose only the chosen nickname. Owner IDs remain private.
grant select(id, board, parent, name, title, body, at) on public.luma_posts to anon, authenticated;
grant insert(id, board, parent, name, title, body) on public.luma_posts to authenticated;
grant delete on public.luma_posts to authenticated;

drop policy if exists luma_profile_own on public.luma_profiles;
create policy luma_profile_own on public.luma_profiles for all to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
drop policy if exists luma_rewards_read on public.luma_rewards;
create policy luma_rewards_read on public.luma_rewards for select to authenticated
  using ((select auth.uid()) = owner_id);
drop policy if exists luma_rewards_add on public.luma_rewards;
create policy luma_rewards_add on public.luma_rewards for insert to authenticated
  with check ((select auth.uid()) = owner_id and at between 0 and (extract(epoch from now()) * 1000)::bigint + 86400000);
drop policy if exists luma_posts_read on public.luma_posts;
create policy luma_posts_read on public.luma_posts for select to anon, authenticated using (true);
drop policy if exists luma_posts_add on public.luma_posts;
create policy luma_posts_add on public.luma_posts for insert to authenticated
  with check ((select auth.uid()) = owner_id);
drop policy if exists luma_posts_remove on public.luma_posts;
create policy luma_posts_remove on public.luma_posts for delete to authenticated
  using ((select auth.uid()) = owner_id);

-- Check the author internally, without exposing their account ID in the public feed.
create or replace function public.luma_validate_post() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  if new.owner_id is distinct from auth.uid() then
    raise exception 'Posting requires your own account';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(new.owner_id::text, 511));
  if (select count(*) from public.luma_posts where owner_id = new.owner_id and at >= new.at - 60000) >= 6 then
    raise exception 'Please wait before posting again';
  end if;
  if new.parent is not null and not exists (
    select 1 from public.luma_posts where id = new.parent and board = new.board and parent is null
  ) then
    raise exception 'Replies must belong to a thread on this board';
  end if;
  return new;
end $$;
revoke execute on function public.luma_validate_post() from public, anon, authenticated;
drop trigger if exists luma_posts_validate on public.luma_posts;
create trigger luma_posts_validate before insert on public.luma_posts
  for each row execute function public.luma_validate_post();

notify pgrst, 'reload schema';
commit;
