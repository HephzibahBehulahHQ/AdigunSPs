-- Minimal product-table delta for fqcbfnktdvqojyezxeis. No baseline replay or hardware/storage changes.
begin;
do $$
declare relation text; policy_definition text;
begin
  if to_regprocedure('adigunsps_private.has_verified_session()') is null
     or not has_schema_privilege('authenticated','adigunsps_private','USAGE')
     or not has_function_privilege('authenticated','adigunsps_private.has_verified_session()','EXECUTE') then
    raise exception 'Expected existing authenticated verified-session helper';
  end if;
  foreach relation in array array['adigunsps.adigun_profiles','adigunsps.adigun_cloud_projects','adigunsps.adigun_cloud_project_versions'] loop
    if not exists(select 1 from pg_class where oid=to_regclass(relation) and relkind='r' and relrowsecurity) then raise exception 'Expected RLS-enabled table: %',relation;end if;
    select pg_get_expr(polqual,polrelid) into policy_definition from pg_policy where polrelid=to_regclass(relation) and polname='verified_product_session';
    if found then
      if not exists(select 1 from pg_policy where polrelid=to_regclass(relation) and polname='verified_product_session' and not polpermissive and polcmd='*' and polroles=array[(select oid from pg_roles where rolname='authenticated')] and coalesce(pg_get_expr(polqual,polrelid),'') like '%adigunsps_private.has_verified_session()%' and coalesce(pg_get_expr(polwithcheck,polrelid),'') like '%adigunsps_private.has_verified_session()%') then raise exception 'Unexpected existing verified policy on %',relation;end if;
    else
      execute format('create policy verified_product_session on %s as restrictive for all to authenticated using ((select adigunsps_private.has_verified_session())) with check ((select adigunsps_private.has_verified_session()))',relation);
    end if;
  end loop;
end $$;
commit;
