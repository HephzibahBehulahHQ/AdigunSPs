#!/usr/bin/env python3
"""Disposable PostgreSQL fixture only; no provider connection, ports or host mounts."""
import pathlib,subprocess,time,uuid
root=pathlib.Path(__file__).resolve().parents[1]
name='hb-sps-acl-'+uuid.uuid4().hex[:12]
docker=['docker','--host=unix:///var/run/docker.sock']
image='postgres:16-alpine@sha256:e7642ac3e515e24afb33f63eb6a21f3326e4c0ae6110129f5ef206ee48502c93'
def run(args,**kw):return subprocess.run(docker+args,check=True,text=True,capture_output=True,**kw)
try:
 run(['run','-d','--name',name,'--network','none','--tmpfs','/var/lib/postgresql/data:rw,size=128m','-e','POSTGRES_PASSWORD=fixture-only',image])
 for _ in range(60):
  probe=subprocess.run(docker+['exec',name,'pg_isready','-U','postgres'],capture_output=True)
  if probe.returncode==0:break
  time.sleep(.2)
 else:raise RuntimeError('Disposable PostgreSQL did not start')
 sql='\n'.join((root/p).read_text() for p in ['tests/sql/minimal-table-privileges-fixture.sql','supabase/migrations/20261122151124_adigunsps_verified_product_sessions.sql','tests/sql/verified-session-fixture.sql','supabase/migrations/20261220000350_adigunsps_member_verified_session.sql','supabase/migrations/20261220000400_adigunsps_minimal_table_privileges.sql','tests/sql/minimal-table-privileges-acceptance.sql'])
 result=run(['exec','-i',name,'psql','-X','-v','ON_ERROR_STOP=1','-U','postgres','-d','postgres'],input=sql)
 print(result.stdout.strip().splitlines()[-3:])
 print('PASS: actual disposable PostgreSQL table/column grants and RLS acceptance; no hosted data touched')
except subprocess.CalledProcessError as error:
 print(error.stderr);raise
finally:
 subprocess.run(docker+['rm','-f',name],capture_output=True)
