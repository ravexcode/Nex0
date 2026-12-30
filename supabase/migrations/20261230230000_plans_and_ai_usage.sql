-- =============================================================================
-- New plan lineup and metered AI usage.
--
-- 1. Plans are now Free, Plus ($5), Pro ($20) and Ultra ($35). The retired
--    Max plan counts as Pro in the app (src/utils/plans.ts toPlanId), so old
--    payments rows keep working without a rewrite.
-- 2. public.ai_usage records the OpenRouter cost of every built-in AI call.
--    Each paid plan includes a budget per 30-day period (Plus $3, Pro $15,
--    Ultra $30); the server sums this table since the latest payment and
--    refuses built-in AI calls once the budget is spent. Users with their own
--    provider key are not metered.
--
-- The Next.js server uses the service_role key, which bypasses RLS. The
-- policy below only protects direct Data API access.
-- =============================================================================

begin;

create table if not exists public.ai_usage (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references auth.users (id) on delete cascade,
  model      text not null,
  -- USD as reported by OpenRouter (usage.cost).
  cost       numeric(12, 6) not null default 0 check (cost >= 0),
  created_at timestamptz not null default now()
);

create index if not exists ai_usage_user_created_idx on public.ai_usage (user_id, created_at);

alter table public.ai_usage enable row level security;

revoke all on public.ai_usage from anon, authenticated;
grant select on public.ai_usage to authenticated;

create policy ai_usage_select_own on public.ai_usage
  for select to authenticated
  using (user_id = (select auth.uid()));

commit;
