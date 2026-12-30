-- Run in Supabase SQL Editor after setup.sql for existing installations.
-- The planners SELECT policy determines which changes each subscriber receives.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'planners'
  ) then
    alter publication supabase_realtime add table public.planners;
  end if;
end $$;
