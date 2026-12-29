-- Optional columns for a real Supabase project.
-- The local JSON store does not need this file.
-- teams already stores kanban, tickets, calendar and ERD as JSON.

alter table teams add column if not exists is_private boolean default false;
alter table teams add column if not exists flowchart jsonb default '{"nodes":[],"edges":[]}'::jsonb;
alter table teams add column if not exists github jsonb;
alter table teams add column if not exists slack jsonb;
