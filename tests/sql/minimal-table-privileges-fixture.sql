create role anon nologin;
create role authenticated nologin;
create role service_role nologin;
create schema adigunsps;
create schema auth;
create table auth.users(id uuid primary key);
create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id));
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('fixture.uid',true),'')::uuid$$;
create function auth.jwt() returns jsonb language sql stable as $$select current_setting('fixture.jwt',true)::jsonb$$;
grant usage on schema auth to anon,authenticated;
insert into auth.users values('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'),('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb');
insert into auth.sessions values('aaaaaaaa-1111-4111-8111-111111111111','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'),('bbbbbbbb-1111-4111-8111-111111111111','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb');
grant usage on schema adigunsps to anon,authenticated,service_role;
create table adigunsps.adigun_profiles(user_id uuid primary key,display_name text);
create table adigunsps.adigun_cloud_projects(id uuid primary key,user_id uuid,title text);
create table adigunsps.adigun_cloud_project_versions(id uuid primary key,user_id uuid,project_id uuid references adigunsps.adigun_cloud_projects(id),version integer,payload jsonb);
insert into adigunsps.adigun_profiles values('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','A'),('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','B');
insert into adigunsps.adigun_cloud_projects values('11111111-1111-4111-8111-111111111111','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','A private project');
insert into adigunsps.adigun_cloud_project_versions values('22222222-2222-4222-8222-222222222222','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','11111111-1111-4111-8111-111111111111',1,'{"id":"native-A"}');
alter table adigunsps.adigun_profiles enable row level security;
alter table adigunsps.adigun_cloud_projects enable row level security;
alter table adigunsps.adigun_cloud_project_versions enable row level security;
create policy owner_only on adigunsps.adigun_profiles to authenticated using(user_id=current_setting('fixture.uid')::uuid) with check(user_id=current_setting('fixture.uid')::uuid);
create policy owner_only on adigunsps.adigun_cloud_projects to authenticated using(user_id=current_setting('fixture.uid')::uuid) with check(user_id=current_setting('fixture.uid')::uuid);
create policy owner_only on adigunsps.adigun_cloud_project_versions to authenticated using(user_id=current_setting('fixture.uid')::uuid) with check(user_id=current_setting('fixture.uid')::uuid);
-- Reproduce the broad default ACL, including the RLS-bypassing TRUNCATE privilege.
grant all privileges on all tables in schema adigunsps to public,anon,authenticated,service_role;

grant select(user_id),insert(payload),update(payload),references(user_id) on adigunsps.adigun_cloud_project_versions to anon;
grant references(user_id) on adigunsps.adigun_cloud_project_versions to authenticated;
-- The reviewed policy migration expects these existing hardware tables as well.
create table adigunsps.hardware_devices(user_id uuid);
create table adigunsps.hardware_client_heartbeats(user_id uuid);
create table adigunsps.hardware_device_state(user_id uuid);
create table adigunsps.hardware_commands(user_id uuid);
create table adigunsps.hardware_device_events(user_id uuid);
