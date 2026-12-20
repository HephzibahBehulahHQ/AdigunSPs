import {defaultProject} from '../../src/engine.js';
import console from 'node:console';
const {Request,fetch}=globalThis;
import {randomUUID,randomBytes,createHash} from 'node:crypto';
import {setTimeout as delay} from 'node:timers/promises';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import worker from '../../cloudflare/adigun-account-worker.js';

const origin='https://sps-preview.example.test';
const project='sps-mailpit-ci';
assert.equal(JSON.parse(readFileSync('supabase/config.json')).project_id,project);
const info=execFileSync('supabase',['status','-o','env'],{encoding:'utf8'});
const key=info.match(/^(?:PUBLISHABLE_KEY|ANON_KEY)="?([^"\s]+)"?$/m)?.[1];
assert.ok(key,'Local public client key unavailable');
const proof=randomBytes(36).toString('hex');
const digest=createHash('sha256').update(proof).digest('hex');
execFileSync('docker',['exec','-i','supabase_db_'+project,'psql','-U','postgres','-d','postgres','-v','ON_ERROR_STOP=1'],{
  input:"insert into adigunsps_private.account_worker_key(proof_hash) values(decode('"+digest+"','hex')); notify pgrst,'reload schema';"
});
const env={
  SUPABASE_URL:'http://127.0.0.1:54321',SUPABASE_PUBLISHABLE_KEY:key,
  ACCOUNT_SECRET:randomBytes(32).toString('hex'), ACCOUNT_RPC_PROOF:proof,
  ACCOUNT_LIMITER:{limit:async()=>({success:true})},PRIVATE_WORKSPACE_ENABLED:'true'
};
const jar=new Map();
async function request(body){
  const cookie=[...jar].map(([k,v])=>k+'='+v).join('; ');
  const response=await worker.fetch(new Request(origin+'/api/account',{
    method:'POST',headers:{Origin:origin,Cookie:cookie,'Content-Type':'application/json'},body:JSON.stringify(body)
  }),env);
  assert.equal(response.status,200,'Unexpected status during '+body.step);
  for(const header of response.headers.getSetCookie()){
    const pair=header.split(';',1)[0],i=pair.indexOf('=');
    const name=pair.slice(0,i),value=pair.slice(i+1);
    if(value)jar.set(name,value);else jar.delete(name);
  }
  return response.json();
}
const seen=new Set();
async function mail(path){
  const response=await fetch('http://127.0.0.1:54324/api/v1/'+path,{redirect:'error'});
  assert.ok(response.ok);
  return response.json();
}
async function authenticate(person,mode){
  await delay(1100);
  const challenge=await request({step:'begin',mode,...person});
  assert.equal(challenge.step,'verify');
  for(let i=0;i<50;i++){
    const message=(await mail('messages')).messages.find(m=>!seen.has(m.ID)&&m.To.some(t=>t.Address===person.email));
    if(!message){await delay(200);continue;}
    seen.add(message.ID);
    const detail=await mail('message/'+encodeURIComponent(message.ID));
    if(!detail.HTML?.includes('<strong>')) {
      const format = (detail.HTML||'').includes('href=') ? 'link-only' : detail.HTML ? 'other-html' : 'no-html';
      throw Error('Disposable mail format: '+format);
    }
    const code=detail.HTML?.match(/<strong>\s*(\d{6,10})\s*<\/strong>/i)?.[1];
    assert.ok(code,'Expected numeric test code');
    const result=await request({step:'verify',code,challengeId:challenge.challengeId});
    assert.equal(result.step,{'sign-in':'signed-in',register:'registered','reset-password':'password-reset'}[mode]);
    if(mode!=='sign-in')assert.ok(!result.session&&!result.user);
    return result;
  }
  throw Error('No matching message in disposable inbox');
}
const person=()=>({email:'sps-'+randomUUID()+'@example.com',password:randomUUID()});
const a=person(),b=person();
async function rest(session,path,body,method=body?'POST':'GET'){
  const response=await fetch(env.SUPABASE_URL+'/rest/v1/'+path,{
    method,redirect:'error',headers:{
      apikey:key,Authorization:'Bearer '+session.access_token,
      'Accept-Profile':'adigunsps','Content-Profile':'adigunsps',
      'Content-Type':'application/json',Prefer:'return=representation'
    },body:body?JSON.stringify(body):undefined
  });
  assert.ok(response.ok,'Local product request failed: '+response.status);
  return response.json();
}
const infoFor=session=>rest(session,'rpc/adigun_session_info',{});
async function logout(session){
  assert.equal(await rest(session,'rpc/adigun_revoke_product_session',{}),true);
  assert.equal(await infoFor(session),null);
}
await authenticate(a,'register');
const first=(await authenticate(a,'sign-in')).session;
const owner=(await infoFor(first)).userId;
assert.ok(owner);
const profilePath='adigun_profiles?user_id=eq.'+owner;
await rest(first,'adigun_profiles',{user_id:owner,display_name:'PLC author'});
const nativeProject=JSON.parse(JSON.stringify(defaultProject()));
assert.ok(nativeProject.id && nativeProject.rungs.length);
const [row]=await rest(first,'adigun_cloud_projects',{user_id:owner,title:nativeProject.name});
assert.ok(row.id);
const projectPath='adigun_cloud_projects?id=eq.'+row.id;
const versionsPath='adigun_cloud_project_versions?project_id=eq.'+row.id+'&order=version.asc';
const versionBody={project_id:row.id,user_id:owner};
await rest(first,'adigun_cloud_project_versions',{...versionBody,version:1,payload:nativeProject});
const renamed={...nativeProject,name:'Renamed PLC test'};
await rest(first,'adigun_cloud_project_versions',{...versionBody,version:2,payload:renamed});
await rest(first,projectPath,{title:renamed.name},'PATCH');
await logout(first);
await authenticate(b,'register');
const second=(await authenticate(b,'sign-in')).session;
const other=(await infoFor(second)).userId;
assert.ok(other&&owner!==other);
assert.deepEqual(await rest(second,projectPath),[]);
assert.deepEqual(await rest(second,versionsPath),[]);
assert.deepEqual(await rest(second,profilePath),[]);
await logout(second);
a.password=randomUUID();
await authenticate(a,'reset-password');
const recovered=(await authenticate(a,'sign-in')).session;
assert.equal((await infoFor(recovered)).userId,owner);
assert.equal((await rest(recovered,projectPath))[0].title,renamed.name);
const versions=await rest(recovered,versionsPath);
assert.deepEqual(versions.map(v=>v.payload),[nativeProject,renamed]);
assert.equal((await rest(recovered,profilePath))[0].display_name,'PLC author');
await logout(recovered);
assert.equal(seen.size,6);
console.log('PASS local SPs mail, recovery, A/B/A and native PLC versions and profile isolation');
