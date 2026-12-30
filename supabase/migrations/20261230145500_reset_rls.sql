-- =============================================================================
-- Reset Row Level Security for the Ravexzero public tables.
--
-- What this does
--   1. Drops EVERY existing policy on the app tables (whatever its name).
--   2. Enables RLS on every app table (profiles had it OFF before this).
--   3. Tightens table grants: anon gets nothing, authenticated gets only the
--      verbs (and, on profiles, the columns) the app needs.
--   4. Creates least-privilege policies that match how the app models access.
--   5. Adds indexes the policies and the app queries rely on.
--
-- Important: the Next.js server (src/lib/server/db.ts) must use the secret /
-- service_role key. service_role bypasses RLS, so these policies never block
-- the API routes. They protect the tables from anyone calling the Data API
-- directly with the publishable key (anon) or with a user's JWT
-- (authenticated). A server running with the publishable key sends no user
-- JWT, so it is "anon" and is denied everything below, by design.
--
-- Access model (from src/app/api/** and src/lib/server/**)
--   profiles      one row per auth user, id = auth.users.id
--   teams         "projects". Members are the uuid strings in integrants_id
--                 (jsonb array). Roles live in integrants[] as {id, type},
--                 type in ('admin','owner',<member>). owner_id is optional.
--   payments      written only by the Stripe webhook (service_role).
--   reports       bug reports, no user_id column, linked by email.
--   suggestions   suggestions, no user_id column, linked by email.
--   mcp_sessions  OAuth/MCP tokens, server only.
--
-- Storage: the project has no storage buckets and avatars are served from
-- /uploads, so storage.objects is not touched.
--
-- Idempotent: safe to run more than once.
-- =============================================================================

begin;

-- -----------------------------------------------------------------------------
-- 1. Drop every existing policy on the app tables.
-- -----------------------------------------------------------------------------
do $$
declare
  pol record;
begin
  for pol in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in ('profiles', 'teams', 'payments', 'reports', 'suggestions', 'mcp_sessions')
  loop
    execute format('drop policy if exists %I on %I.%I', pol.policyname, pol.schemaname, pol.tablename);
  end loop;
end
$$;

-- -----------------------------------------------------------------------------
-- 2. Enable RLS everywhere.
-- -----------------------------------------------------------------------------
alter table public.profiles     enable row level security;
alter table public.teams        enable row level security;
alter table public.payments     enable row level security;
alter table public.reports      enable row level security;
alter table public.suggestions  enable row level security;
alter table public.mcp_sessions enable row level security;

-- -----------------------------------------------------------------------------
-- 3. Grants. RLS filters rows; grants decide which verbs/columns are reachable.
--    TRUNCATE is not covered by RLS at all, so it must not be granted.
--    service_role keeps its full grants (it is the server).
-- -----------------------------------------------------------------------------
revoke all on public.profiles, public.teams, public.payments,
              public.reports, public.suggestions, public.mcp_sessions
  from anon, authenticated;

-- profiles: a user may read their row and edit only self-service columns.
-- plan, email, created_at and request (invites written by other users'
-- actions on the server) are not writable by the user, otherwise anyone
-- could set plan = 'Pro' through the Data API.
grant select on public.profiles to authenticated;
grant insert (id, email, display_name, avatar_url) on public.profiles to authenticated;
grant update (display_name, avatar_url, to_do_list, ai, ai_sessions) on public.profiles to authenticated;

grant select, insert, update, delete on public.teams to authenticated;
grant select on public.payments to authenticated;
grant select, insert on public.reports to authenticated;
grant select, insert on public.suggestions to authenticated;
-- mcp_sessions: no grants for anon/authenticated. Server only.

-- Identity columns: inserts need the sequences.
do $$
declare
  seq text;
begin
  foreach seq in array array[
    pg_get_serial_sequence('public.teams', 'team_id'),
    pg_get_serial_sequence('public.reports', 'id'),
    pg_get_serial_sequence('public.suggestions', 'id')
  ] loop
    if seq is not null then
      execute format('grant usage on sequence %s to authenticated', seq);
    end if;
  end loop;
end
$$;

-- -----------------------------------------------------------------------------
-- 4. Policies. All use (select auth.uid()) so the value is computed once per
--    statement, and "to authenticated" so anon never matches.
-- -----------------------------------------------------------------------------

-- profiles ---------------------------------------------------------------
-- Public profile pages (/users/[id]) go through the API, which picks safe
-- columns. A row policy cannot hide columns (ai holds encrypted API keys), so
-- there is deliberately no "anyone can read profiles" policy.
create policy profiles_select_own on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

create policy profiles_insert_own on public.profiles
  for insert to authenticated
  with check ((select auth.uid()) = id);

create policy profiles_update_own on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);
-- No delete policy: account deletion runs on the server (/api/users/delete).

-- teams ------------------------------------------------------------------
-- Members: their uuid (as text) is in integrants_id.
-- Admins: integrants contains {id: <uid>, type: 'admin' | 'owner'}, or owner_id.
-- Private/public projects: public listings go through the API with a column
-- whitelist, because teams also stores github/slack connection data. No
-- public read policy for the same reason as profiles.
create policy teams_select_member on public.teams
  for select to authenticated
  using (integrants_id @> jsonb_build_array((select auth.uid())::text));

-- Create a project: the creator must be a member and an admin of the new row,
-- and cannot name someone else as owner.
create policy teams_insert_creator on public.teams
  for insert to authenticated
  with check (
    integrants_id @> jsonb_build_array((select auth.uid())::text)
    and integrants @> jsonb_build_array(jsonb_build_object('id', (select auth.uid())::text, 'type', 'admin'))
    and (owner_id is null or owner_id = (select auth.uid()))
  );

-- Any member edits board content (kanban, tickets, calendar, ERD...), as the
-- app allows today. The row must still include the user after the change.
create policy teams_update_member on public.teams
  for update to authenticated
  using (integrants_id @> jsonb_build_array((select auth.uid())::text))
  with check (integrants_id @> jsonb_build_array((select auth.uid())::text));

-- Only admins / the owner can delete a project.
create policy teams_delete_admin on public.teams
  for delete to authenticated
  using (
    owner_id = (select auth.uid())
    or integrants @> jsonb_build_array(jsonb_build_object('id', (select auth.uid())::text, 'type', 'admin'))
    or integrants @> jsonb_build_array(jsonb_build_object('id', (select auth.uid())::text, 'type', 'owner'))
  );

-- payments ---------------------------------------------------------------
-- Read own payments only. Inserts/updates come from the Stripe webhook with
-- service_role; no write policy exists for users.
create policy payments_select_own on public.payments
  for select to authenticated
  using ((select auth.uid()) = user_id);

-- reports ----------------------------------------------------------------
-- No user_id column: rows are tied to the verified email in the JWT
-- (auth.jwt()->>'email' comes from auth.users.email, not user_metadata).
-- A user can file a report as themselves (or anonymously with null email),
-- always with status 'New', and read reports filed with their email.
create policy reports_insert_own on public.reports
  for insert to authenticated
  with check (
    (email is null or email = (select auth.jwt() ->> 'email'))
    and coalesce(status, 'New') = 'New'
  );

create policy reports_select_own on public.reports
  for select to authenticated
  using (email = (select auth.jwt() ->> 'email'));

-- suggestions ------------------------------------------------------------
create policy suggestions_insert_own on public.suggestions
  for insert to authenticated
  with check (
    (email is null or email = (select auth.jwt() ->> 'email'))
    and coalesce(status, 'New') = 'New'
  );

create policy suggestions_select_own on public.suggestions
  for select to authenticated
  using (email = (select auth.jwt() ->> 'email'));

-- mcp_sessions -----------------------------------------------------------
-- RLS on, no policies, no grants: only service_role can touch it.

-- -----------------------------------------------------------------------------
-- 5. Indexes used by the policies and by the app's own filters.
-- -----------------------------------------------------------------------------
-- .contains("integrants_id", [uid]) in the app and the @> checks above.
create index if not exists teams_integrants_id_gin
  on public.teams using gin (integrants_id jsonb_path_ops);
-- Admin checks on delete.
create index if not exists teams_integrants_gin
  on public.teams using gin (integrants jsonb_path_ops);
create index if not exists teams_owner_id_idx on public.teams (owner_id);
create index if not exists payments_user_id_idx on public.payments (user_id);
create index if not exists reports_email_idx on public.reports (email);
create index if not exists suggestions_email_idx on public.suggestions (email);

-- -----------------------------------------------------------------------------
-- 6. The sign-up trigger function is SECURITY DEFINER in public. It is a
--    trigger function, but nobody needs to execute it directly.
-- -----------------------------------------------------------------------------
revoke execute on function public.handle_new_user() from public, anon, authenticated;
grant execute on function public.handle_new_user() to supabase_auth_admin, service_role;

commit;
