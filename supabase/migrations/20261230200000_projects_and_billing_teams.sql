-- =============================================================================
-- Projects get their own name, and "teams" becomes billing teams.
--
-- 1. public.teams (which always held projects) is renamed to public.projects,
--    and its team_id column to project_id. Policies, indexes and the identity
--    sequence are renamed to match. Foreign keys follow the rename by
--    themselves.
-- 2. A new public.teams holds billing teams: a lead pays the plans of every
--    member in one Stripe invoice, with a 20% discount. Each member keeps
--    their own plan (pro, max or ultra); only the payer changes.
--    public.team_members links users to a team. A user is active in at most
--    one team, so nobody is billed twice.
-- 3. payments records who paid (paid_by) and for which team (team_id).
--
-- The Next.js server uses the service_role key, which bypasses RLS. The
-- policies below only protect direct Data API access, as in
-- 20261230145500_reset_rls.sql.
--
-- Apply it together with the deploy that reads public.projects: the old code
-- reads public.teams and the new code reads public.projects.
-- =============================================================================

begin;

-- -----------------------------------------------------------------------------
-- 1. teams -> projects
-- -----------------------------------------------------------------------------
alter table public.teams rename to projects;
alter table public.projects rename column team_id to project_id;

do $$
declare
  seq text := pg_get_serial_sequence('public.projects', 'project_id');
begin
  if seq is not null and seq <> 'public.projects_project_id_seq' then
    execute format('alter sequence %s rename to projects_project_id_seq', seq);
  end if;
end
$$;

alter policy teams_select_member  on public.projects rename to projects_select_member;
alter policy teams_insert_creator on public.projects rename to projects_insert_creator;
alter policy teams_update_member  on public.projects rename to projects_update_member;
alter policy teams_delete_admin   on public.projects rename to projects_delete_admin;

alter index if exists public.teams_integrants_id_gin rename to projects_integrants_id_gin;
alter index if exists public.teams_integrants_gin    rename to projects_integrants_gin;
alter index if exists public.teams_owner_id_idx      rename to projects_owner_id_idx;
alter index if exists public.teams_pkey              rename to projects_pkey;

-- -----------------------------------------------------------------------------
-- 2. Billing teams
-- -----------------------------------------------------------------------------
create table public.teams (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 80),
  -- The lead receives and pays the team's invoice. One team per lead.
  lead_id    uuid not null unique references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.team_members (
  team_id    uuid not null references public.teams (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  -- The plan the lead pays for this member.
  plan       text not null default 'pro' check (plan in ('pro', 'max', 'ultra')),
  -- invited: waiting for the user to accept. active: billed with the team.
  status     text not null default 'invited' check (status in ('invited', 'active')),
  created_at timestamptz not null default now(),
  primary key (team_id, user_id)
);

-- A user is active in one team at most.
create unique index team_members_one_active_team
  on public.team_members (user_id) where status = 'active';
create index team_members_user_id_idx on public.team_members (user_id);

-- -----------------------------------------------------------------------------
-- 3. Payments know who paid and for which team.
-- -----------------------------------------------------------------------------
alter table public.payments
  add column if not exists paid_by uuid references auth.users (id) on delete set null,
  add column if not exists team_id uuid references public.teams (id) on delete set null;

-- -----------------------------------------------------------------------------
-- 4. RLS for the new tables. Writes only go through the server.
-- -----------------------------------------------------------------------------
alter table public.teams        enable row level security;
alter table public.team_members enable row level security;

revoke all on public.teams, public.team_members from anon, authenticated;
grant select on public.teams, public.team_members to authenticated;

-- team_members must not query teams in its policy: teams' policy queries
-- team_members, and two policies reading each other recurse forever.
create policy team_members_select_own on public.team_members
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy teams_select_lead_or_member on public.teams
  for select to authenticated
  using (
    lead_id = (select auth.uid())
    or exists (
      select 1 from public.team_members m
      where m.team_id = teams.id and m.user_id = (select auth.uid())
    )
  );

commit;
