-- MirrorGraph follow-up migration
-- 1) Adds owner-only UPDATE policy on public.drills (for was_insightful feedback)
-- 2) Adds public.circle_members allowlist and tightens public.circle_posts read policy
--    so arbitrary public sign-ups cannot read other users' circle posts.

create policy "drills: owner update" on public.drills
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Explicit circle membership table (group_id lets small friend groups stay isolated)
create table if not exists public.circle_members (
  group_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) <= 40),
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

create index if not exists circle_members_user_idx on public.circle_members (user_id);

alter table public.circle_members enable row level security;

-- Members can view fellow members within their own group(s)
create policy "circle_members: view same group" on public.circle_members
  for select to authenticated
  using (
    exists (
      select 1
      from public.circle_members as mine
      where mine.group_id = circle_members.group_id
        and mine.user_id = (select auth.uid())
    )
  );

-- Members can update their own display_name inside their group
create policy "circle_members: update self" on public.circle_members
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Replace open "using (true)" policy on public.circle_posts
drop policy if exists "circle: members read" on public.circle_posts;

create policy "circle: own or shared group read" on public.circle_posts
  for select to authenticated
  using (
    (select auth.uid()) = user_id
    or exists (
      select 1
      from public.circle_members as viewer
      join public.circle_members as author
        on author.group_id = viewer.group_id
      where viewer.user_id = (select auth.uid())
        and author.user_id = circle_posts.user_id
    )
  );
