set role authenticated;
select set_config('fixture.uid','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',false),set_config('fixture.jwt','{"session_id":"aaaaaaaa-1111-4111-8111-111111111111","is_anonymous":false}',false);
do $$declare relation text;begin
 if(select count(*) from adigunsps.adigun_cloud_projects)<>1 then raise exception 'Own project not readable';end if;
 update adigunsps.adigun_profiles set display_name='A updated' where user_id=current_setting('fixture.uid')::uuid;
 insert into adigunsps.adigun_cloud_projects values('33333333-3333-4333-8333-333333333333',current_setting('fixture.uid')::uuid,'A new');
 insert into adigunsps.adigun_cloud_project_versions values('44444444-4444-4444-8444-444444444444',current_setting('fixture.uid')::uuid,'33333333-3333-4333-8333-333333333333',1,'{}');
 foreach relation in array array['adigunsps.adigun_profiles','adigunsps.adigun_cloud_projects','adigunsps.adigun_cloud_project_versions'] loop
  begin execute 'truncate table '||relation||' cascade';raise exception 'TRUNCATE unexpectedly permitted';exception when insufficient_privilege then null;end;
 end loop;
 update adigunsps.adigun_cloud_project_versions set payload=payload||'{"own_revision_edit":true}';if not found then raise exception 'Existing own revision update right lost';end if;
 delete from adigunsps.adigun_profiles where user_id=current_setting('fixture.uid')::uuid;if not found then raise exception 'Existing own profile DELETE right lost';end if;
 insert into adigunsps.adigun_profiles values(current_setting('fixture.uid')::uuid,'A restored');
 delete from adigunsps.adigun_cloud_project_versions where id='44444444-4444-4444-8444-444444444444';if not found then raise exception 'Existing own revision DELETE right lost';end if;
 insert into adigunsps.adigun_cloud_project_versions values('44444444-4444-4444-8444-444444444444',current_setting('fixture.uid')::uuid,'33333333-3333-4333-8333-333333333333',1,'{}');
end $$;
select set_config('fixture.uid','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',false),set_config('fixture.jwt','{"session_id":"bbbbbbbb-1111-4111-8111-111111111111","is_anonymous":false}',false);
do $$begin
 if(select count(*) from adigunsps.adigun_cloud_projects)<>0 then raise exception 'B read A data';end if;
 update adigunsps.adigun_cloud_projects set title='B cannot overwrite' where id='11111111-1111-4111-8111-111111111111';if found then raise exception 'B updated A';end if;
 delete from adigunsps.adigun_cloud_projects where id='11111111-1111-4111-8111-111111111111';if found then raise exception 'B deleted A';end if;
end $$;
-- An authenticated owner without the matching verified product session is still denied.
select set_config('fixture.uid','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',false),set_config('fixture.jwt','{"session_id":"bbbbbbbb-1111-4111-8111-111111111111","is_anonymous":false}',false);
do $$begin
 if(select count(*) from adigunsps.adigun_cloud_projects)<>0 then raise exception 'Unverified product session read own rows';end if;
 begin insert into adigunsps.adigun_cloud_projects values('55555555-5555-4555-8555-555555555555',current_setting('fixture.uid')::uuid,'Unverified');raise exception 'Unverified product write permitted';exception when insufficient_privilege then null;end;
end $$;
select set_config('fixture.jwt','{"session_id":"aaaaaaaa-1111-4111-8111-111111111111","is_anonymous":true}',false);
do $$begin if(select count(*) from adigunsps.adigun_cloud_projects)<>0 then raise exception 'Anonymous provider identity read member data';end if;end $$;
reset role;
update adigunsps_private.verified_sessions set verified_at=now()-interval '2 hours',expires_at=now()-interval '1 second' where user_id='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
set role authenticated;
select set_config('fixture.jwt','{"session_id":"aaaaaaaa-1111-4111-8111-111111111111","is_anonymous":false}',false);
do $$begin if(select count(*) from adigunsps.adigun_cloud_projects)<>0 then raise exception 'Expired product session read member data';end if;end $$;
reset role;
set role anon;
do $$declare relation text;begin foreach relation in array array['adigunsps.adigun_profiles','adigunsps.adigun_cloud_projects','adigunsps.adigun_cloud_project_versions'] loop begin execute 'select 1 from '||relation||' limit 0';raise exception 'Anonymous direct read unexpectedly permitted';exception when insufficient_privilege then null;end;end loop;end $$;
reset role;
do $$begin
 if not has_table_privilege('service_role','adigunsps.adigun_cloud_projects','TRUNCATE') then raise exception 'Unrelated service ACL changed';end if;
 if(select count(*) from adigunsps.adigun_cloud_project_versions)<>2 then raise exception 'Preserved versions changed';end if;
end $$;
select 'PASS: minimal ACL, owner DML, preserved owner profile/history DML, verified-session gating, actual TRUNCATE denial, anonymous denial and cross-owner RLS';
