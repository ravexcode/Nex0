-- Fill owner_id for projects created before the API started setting it.
-- The owner becomes the first integrant with type 'owner' or 'admin'.
update public.teams t
set owner_id = (
  select (i->>'id')::uuid
  from jsonb_array_elements(t.integrants::jsonb) with ordinality as e(i, n)
  where i->>'type' in ('owner', 'admin')
  order by n
  limit 1
)
where t.owner_id is null;
