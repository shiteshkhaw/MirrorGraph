-- MirrorGraph migration 0004
-- Ensure the authenticated role has explicit table-level privileges on public tables.
-- Row Level Security (RLS) policies defined in migrations 0001-0003 continue to enforce
-- strict owner-only and circle-member row access.

grant usage on schema public to authenticated;

grant select, insert, update on table public.profiles to authenticated;
grant select, insert, update, delete on table public.entries to authenticated;
grant select, insert, update, delete on table public.drills to authenticated;
grant select, insert, delete on table public.circle_groups to authenticated;
grant select, insert, update, delete on table public.circle_members to authenticated;
grant select, insert, update, delete on table public.circle_posts to authenticated;
grant select, insert, delete on table public.coach_logs to authenticated;

-- Defense-in-depth: make sure anonymous callers have no direct access to user tables
revoke all on table public.profiles from anon;
revoke all on table public.entries from anon;
revoke all on table public.drills from anon;
revoke all on table public.circle_groups from anon;
revoke all on table public.circle_members from anon;
revoke all on table public.circle_posts from anon;
revoke all on table public.coach_logs from anon;
