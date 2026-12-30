-- =============================================================================
-- Project image and dashboard layout.
--
-- 1. projects.image_url: optional https URL shown on the project card.
-- 2. profiles.dashboard: the user's dashboard widgets, in display order.
--    null means the default layout. Shape: src/types/dashboard.types.ts.
--
-- Both columns are additive. Until this runs, saving a project image fails and
-- the dashboard layout is only kept in the browser.
-- =============================================================================

begin;

alter table public.projects add column if not exists image_url text;
alter table public.profiles add column if not exists dashboard jsonb;

-- Self-service column, like to_do_list (see 20261230145500_reset_rls.sql).
grant update (dashboard) on public.profiles to authenticated;

commit;
