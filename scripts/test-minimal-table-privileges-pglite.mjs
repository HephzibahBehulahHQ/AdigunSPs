// Optional low-disk alternative: node this-file [installed @electric-sql/pglite module URL].
// A new in-memory PostgreSQL engine only; no provider connection, ports, mounts or hosted rows.
import {readFileSync} from 'node:fs';
const {PGlite}=await import(process.argv[2]||'@electric-sql/pglite');
const db=new PGlite();
try{
 const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
 await db.exec(read('tests/sql/minimal-table-privileges-fixture.sql'));
 await db.exec(read('supabase/migrations/20261122151124_adigunsps_verified_product_sessions.sql'));
 await db.exec(read('tests/sql/verified-session-fixture.sql'));
 for(const path of ['supabase/migrations/20261220000350_adigunsps_member_verified_session.sql','supabase/migrations/20261220000400_adigunsps_minimal_table_privileges.sql','tests/sql/minimal-table-privileges-acceptance.sql'])await db.exec(read(path));
 console.log(JSON.stringify({status:'PASS',engine:'isolated PGlite/PostgreSQL',checks:'table/column ACL; own DML; preserved owner profile/history DML; actual verified-product-session predicate; real TRUNCATE denial; anon denial; cross-owner RLS; retained rows/service ACL',providerQueries:0,providerChanges:0,limits:'Controlled local owner predicate and fixture rows, not hosted authentication or two-account privacy certification.'}));
}catch(error){console.error(JSON.stringify({status:"FAIL",code:error.code,message:error.message}));process.exitCode=1;}finally{await db.close()}
