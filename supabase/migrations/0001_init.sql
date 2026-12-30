-- MirrorGraph initial schema
-- Private by default: owner-only tables, plus a shared circle table.

-- Private reflections ("Caught Myself" entries)
create table public.entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  skill_id text not null check (skill_id ~ '^s[1-6]-(0[1-9]|1[0-2])$'),
  situation text check (char_length(situation) <= 280),
  default_reaction text check (char_length(default_reaction) <= 280),
  upgrade_move text check (char_length(upgrade_move) <= 280),
  created_at timestamptz not null default now()
);

-- Micro-rep completions ("I'll try this rep")
create table public.drills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  lesson_id text not null check (lesson_id ~ '^s[1-6]-(0[1-9]|1[0-2])$'),
  attempted boolean not null default true,
  was_insightful boolean,
  created_at timestamptz not null default now()
);

-- Optional shared takeaways ("Share 1 Lesson")
create table public.circle_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  lesson_id text check (lesson_id ~ '^s[1-6]-(0[1-9]|1[0-2])$'),
  takeaway text not null check (char_length(takeaway) between 1 and 280),
  created_at timestamptz not null default now()
);

-- Indexes for the queries each screen will run
create index entries_user_created_idx on public.entries (user_id, created_at desc);
create index drills_user_created_idx on public.drills (user_id, created_at desc);
create index circle_posts_created_idx on public.circle_posts (created_at desc);

-- Row Level Security: deny by default, then grant explicitly
alter table public.entries enable row level security;
alter table public.drills enable row level security;
alter table public.circle_posts enable row level security;

-- Owner-only: entries
create policy "entries: owner select" on public.entries
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "entries: owner insert" on public.entries
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "entries: owner update" on public.entries
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "entries: owner delete" on public.entries
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Owner-only: drills
create policy "drills: owner select" on public.drills
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "drills: owner insert" on public.drills
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "drills: owner delete" on public.drills
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Circle: any signed-in member can read; only the author can write or delete
create policy "circle: members read" on public.circle_posts
  for select to authenticated using (true);
create policy "circle: author insert" on public.circle_posts
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "circle: author delete" on public.circle_posts
  for delete to authenticated using ((select auth.uid()) = user_id);