begin;

-- Confirm existing integrations before applying. Service-role maintenance is unaffected.
alter table public.products enable row level security;
alter table public.projects enable row level security;

revoke insert, update, delete, truncate on public.products, public.projects from anon;
revoke truncate on public.products, public.projects from authenticated;
grant select, insert on public.products, public.projects to authenticated;
grant update (name, price, img, description) on public.products to authenticated;

-- Keep the existing public product catalog available with RLS enabled.
grant select on public.products to anon;
drop policy if exists mecknown_catalog_read on public.products;
create policy mecknown_catalog_read on public.products for select to anon, authenticated using (true);

drop policy if exists mecknown_admin_project_read on public.projects;
create policy mecknown_admin_project_read on public.projects for select to authenticated
using ((select auth.jwt() -> 'app_metadata' -> 'mecknown_admin') = 'true'::jsonb);

do $$
declare
  target text;
  admin_check text := $check$(select auth.jwt() -> 'app_metadata' -> 'mecknown_admin') = 'true'::jsonb$check$;
begin
  foreach target in array array['products', 'projects'] loop
    -- Restrictive policies also apply when a pre-existing permissive policy grants access.
    execute format('drop policy if exists mecknown_require_admin_insert on public.%I', target);
    execute format('drop policy if exists mecknown_require_admin_update on public.%I', target);
    execute format('drop policy if exists mecknown_require_admin_delete on public.%I', target);
    execute format('drop policy if exists mecknown_allow_admin_insert on public.%I', target);
    execute format('create policy mecknown_require_admin_insert on public.%I as restrictive for insert to anon, authenticated with check (%s)', target, admin_check);
    execute format('create policy mecknown_require_admin_update on public.%I as restrictive for update to anon, authenticated using (%s) with check (%s)', target, admin_check, admin_check);
    execute format('create policy mecknown_require_admin_delete on public.%I as restrictive for delete to anon, authenticated using (%s)', target, admin_check);
    execute format('create policy mecknown_allow_admin_insert on public.%I for insert to authenticated with check (%s)', target, admin_check);
  end loop;
  execute 'drop policy if exists mecknown_allow_admin_update on public.products';
  execute format('create policy mecknown_allow_admin_update on public.products for update to authenticated using (%s) with check (%s)', admin_check, admin_check);
end $$;

commit;
