-- MirrorGraph migration 0003
-- Production hardening & full backend schema:
-- 1) Non-recursive SECURITY DEFINER helpers fixing circle_members self-recursion (42P17)
-- 2) updated_at trigger + entries.updated_at
-- 3) public.profiles (auto-created on auth.users insert)
-- 4) public.circle_groups + join_circle_by_code() RPC (private friend-group invites)
-- 5) public.coach_logs (timestamp-only quota tracking for /api/coach — zero raw text)
-- 6) Extra composite indexes for filtered queries & pagination

-- 1) Updated-at trigger helper (locked search_path)
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Add updated_at to public.entries if missing
alter table public.entries
  add column if not exists updated_at timestamptz not null default now();

drop trigger if exists entries_set_updated_at on public.entries;
create trigger entries_set_updated_at
  before update on public.entries
  for each row execute function public.handle_updated_at();

-- 2) Non-recursive circle membership helpers (locked search_path)
create or replace function public.is_circle_member(p_group_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.circle_members as cm
    where cm.group_id = p_group_id
      and cm.user_id = (select auth.uid())
  );
$$;

create or replace function public.shares_circle_with(p_other_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.circle_members as viewer
    join public.circle_members as author
      on author.group_id = viewer.group_id
    where viewer.user_id = (select auth.uid())
      and author.user_id = p_other_user_id
  );
$$;

revoke all on function public.is_circle_member(uuid) from public;
grant execute on function public.is_circle_member(uuid) to authenticated;

revoke all on function public.shares_circle_with(uuid) from public;
grant execute on function public.shares_circle_with(uuid) to authenticated;

-- Replace recursive policy on public.circle_members and cross-table join on circle_posts
drop policy if exists "circle_members: view same group" on public.circle_members;
create policy "circle_members: view same group" on public.circle_members
  for select to authenticated
  using (public.is_circle_member(group_id));

drop policy if exists "circle_members: insert self" on public.circle_members;
create policy "circle_members: insert self" on public.circle_members
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "circle_members: delete self" on public.circle_members;
create policy "circle_members: delete self" on public.circle_members
  for delete to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "circle: own or shared group read" on public.circle_posts;
create policy "circle: own or shared group read" on public.circle_posts
  for select to authenticated
  using (
    (select auth.uid()) = user_id
    or public.shares_circle_with(user_id)
  );

-- 3) public.profiles (owner-only private preferences + optional display name)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) <= 40),
  daily_focus_stage integer not null default 1 check (daily_focus_stage between 1 and 6),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

create policy "profiles: owner select" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

create policy "profiles: owner insert" on public.profiles
  for insert to authenticated
  with check ((select auth.uid()) = id);

create policy "profiles: owner update" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Auto-create profile row when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_display_name text;
begin
  v_display_name := nullif(trim(left(coalesce(new.raw_user_meta_data ->> 'display_name', ''), 40)), '');
  insert into public.profiles (id, display_name)
  values (new.id, v_display_name)
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4) public.circle_groups + invite-code RPC
create table if not exists public.circle_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  invite_code text not null unique check (char_length(invite_code) between 8 and 16),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.circle_groups enable row level security;

create policy "circle_groups: members select" on public.circle_groups
  for select to authenticated
  using (public.is_circle_member(id));

create policy "circle_groups: creator insert" on public.circle_groups
  for insert to authenticated
  with check ((select auth.uid()) = created_by);

create policy "circle_groups: creator delete" on public.circle_groups
  for delete to authenticated
  using ((select auth.uid()) = created_by);

-- Add FK from circle_members.group_id to circle_groups.id (safe when table is fresh)
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'circle_members_group_id_fkey'
      and conrelid = 'public.circle_members'::regclass
  ) then
    alter table public.circle_members
      add constraint circle_members_group_id_fkey
      foreign key (group_id) references public.circle_groups(id) on delete cascade;
  end if;
end;
$$;

-- Safe invite-code join RPC (caps private circle size at 12 members)
create or replace function public.join_circle_by_code(p_invite_code text)
returns table (group_id uuid, group_name text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_group_id uuid;
  v_group_name text;
  v_member_count integer;
  v_display_name text;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select cg.id, cg.name
    into v_group_id, v_group_name
  from public.circle_groups as cg
  where upper(cg.invite_code) = upper(trim(coalesce(p_invite_code, '')))
  limit 1;

  if v_group_id is null then
    raise exception 'Invalid invite code';
  end if;

  if exists (
    select 1 from public.circle_members as cm
    where cm.group_id = v_group_id and cm.user_id = v_user_id
  ) then
    return query select v_group_id, v_group_name;
    return;
  end if;

  select count(*) into v_member_count
  from public.circle_members as cm
  where cm.group_id = v_group_id;

  if v_member_count >= 12 then
    raise exception 'Circle group is full';
  end if;

  select p.display_name into v_display_name
  from public.profiles as p
  where p.id = v_user_id;

  insert into public.circle_members (group_id, user_id, display_name)
  values (v_group_id, v_user_id, v_display_name)
  on conflict (group_id, user_id) do nothing;

  return query select v_group_id, v_group_name;
end;
$$;

revoke all on function public.join_circle_by_code(text) from public;
grant execute on function public.join_circle_by_code(text) to authenticated;

-- 5) public.coach_logs (metadata/quota tracking ONLY — never stores raw reflection text)
create table if not exists public.coach_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  lesson_id text not null check (lesson_id ~ '^s[1-6]-(0[1-9]|1[0-2])$'),
  created_at timestamptz not null default now()
);

alter table public.coach_logs enable row level security;

create policy "coach_logs: owner select" on public.coach_logs
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "coach_logs: owner insert" on public.coach_logs
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "coach_logs: owner delete" on public.coach_logs
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- 6) Composite indexes for filtered queries and quota checks
create index if not exists entries_user_skill_created_idx
  on public.entries (user_id, skill_id, created_at desc);

create index if not exists drills_user_lesson_created_idx
  on public.drills (user_id, lesson_id, created_at desc);

create index if not exists coach_logs_user_created_idx
  on public.coach_logs (user_id, created_at desc);
