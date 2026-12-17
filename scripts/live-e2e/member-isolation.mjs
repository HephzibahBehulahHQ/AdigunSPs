// Opt-in real backend test. Never included in the ordinary fixture suite.
import { chromium } from '@playwright/test';
const mode=process.env.SPS_E2E_MODE||'two-member';
if(!['single-member','two-member'].includes(mode))throw new Error('Unsupported live test mode');
const names=['SPS_E2E_MEMBER_A_EMAIL','SPS_E2E_MEMBER_A_PASSWORD',...(mode==='two-member'?['SPS_E2E_MEMBER_B_EMAIL','SPS_E2E_MEMBER_B_PASSWORD']:[])];
const missing=names.filter(name=>!process.env[name]);
if(process.env.SPS_E2E_LIVE_AUTHORIZED!=='dedicated-member-accounts-only'||missing.length){
 console.log(JSON.stringify({status:'blocked',mode,crossUserPrivacy:'unverified',reason:'Dedicated-account authorization and secure environment values for the explicit mode required',missingNames:missing}));process.exit(2);
}
const base=process.env.SPS_E2E_BASE_URL||'http://127.0.0.1:4300';
if(!['127.0.0.1','localhost'].includes(new URL(base).hostname))throw new Error('Locally served candidate required');
if(mode==='two-member'&&process.env[names[0]]===process.env[names[2]])throw new Error('Two different dedicated accounts required');
const browser=await chromium.launch({headless:true,...(process.env.ADIGUNSP_CHROME_PATH?{executablePath:process.env.ADIGUNSP_CHROME_PATH}:{})});
const context=await browser.newContext({serviceWorkers:'block'});
let outcome;
try{
 for(let attempt=0;attempt<30;attempt++){try{const ready=await fetch(base);if(ready.ok)break;}catch{}if(attempt===29)throw new Error('Candidate unavailable');await new Promise(resolve=>setTimeout(resolve,200));}
 const page=await context.newPage();await page.goto(base,{waitUntil:'domcontentloaded'});
 outcome=await page.evaluate(async({credentials,mode})=>{
  // No route interception, injected auth state, screenshots, traces, or account creation.
  const {supabaseClient:client}=await import('/src/supabase-client.js');
  const {createAccountService}=await import('/src/account.js');
  const {defaultProject}=await import('/src/engine.js');
  const service=createAccountService(client);let a=null,id=null,title=null,cleanup='not-needed',stage='configuration';const passed=[];
  const requireOk=(v)=>{if(!v)throw new Error('check-failed');};
  const signIn=async(index)=>{
   const result=await service.signInWithPassword(credentials[index],credentials[index+1]);
   requireOk(!result.error&&result.data?.user&&!result.data.user.is_anonymous);
   const u=result.data.user;requireOk(!['admin','administrator','service_role'].includes(String(u.app_metadata?.role||'').toLowerCase()));return u;
  };
  try{
   requireOk(globalThis.ADIGUN_RUNTIME_CONFIG?.productAccount!==true&&client&&service);
   stage='member-a-sign-in';a=await signIn(0);passed.push(stage);
   stage='native-project-save-reopen';const project=defaultProject();title='SPS-LIVE-E2E-'+crypto.randomUUID();project.name=title;
   const saved=await service.saveCloudProject(a,project);id=saved.id;requireOk(id);
   const reopened=await service.openCloudProject(a,id);requireOk(JSON.stringify(reopened.payload)===JSON.stringify(project));passed.push(stage);
   if(mode==='two-member'){
   await service.signOut();stage='member-b-sign-in';const b=await signIn(2);requireOk(b.id!==a.id);passed.push(stage);
   stage='known-a-project-rls-denial';
   // Exact known ID only: no project enumeration. Check RLS directly without client owner filtering.
   const rows=await client.from('adigun_cloud_projects').select('id').eq('id',id);requireOk(!rows.error&&rows.data.length===0);
   const versions=await client.from('adigun_cloud_project_versions').select('project_id').eq('project_id',id);requireOk(!versions.error&&versions.data.length===0);
   const changed=await client.from('adigun_cloud_projects').update({title}).eq('id',id).select('id');requireOk(!changed.error&&changed.data.length===0);passed.push(stage);
   }
   stage='signed-out-restriction';await service.signOut();const session=await client.auth.getSession();requireOk(!session.data.session);
   let denied=false;try{await service.openCloudProject(null,id);}catch(e){denied=e.code==='authentication-required';}requireOk(denied);
   const publicRows=await client.from('adigun_cloud_projects').select('id').eq('id',id);requireOk(publicRows.error||publicRows.data.length===0);passed.push(stage);
  }catch{ return {status:'failed',stage,passed,cleanup:'handled-in-finally'}; }
  finally{
   if(id&&a){try{
    const user=await signIn(0);requireOk(user.id===a.id);
    const check=await client.from('adigun_cloud_projects').select('id,title,user_id').eq('id',id).eq('user_id',a.id).single();requireOk(!check.error&&check.data.title===title);
    const removed=await client.from('adigun_cloud_projects').delete().eq('id',id).eq('user_id',a.id).eq('title',title).select('id');requireOk(!removed.error&&removed.data.length===1);
    const left=await client.from('adigun_cloud_project_versions').select('project_id').eq('project_id',id).eq('user_id',a.id);requireOk(!left.error&&left.data.length===0);cleanup='passed';
   }catch{cleanup='failed-exact-test-record-may-remain';}}
   try{await service?.signOut();}catch{};
   // Finally return includes cleanup outcome, never emails, tokens, record IDs or exception text.
   return {status:passed.length===(mode==='two-member'?5:3)&&cleanup==='passed'?'passed':'failed',mode,crossUserPrivacy:mode==='two-member'&&passed.includes('known-a-project-rls-denial')?'scoped-check-passed':'unverified',releasePrivacyGateCleared:false,stage,passed,cleanup,scope:'Native account-service save/reopen and exact-ID member RLS; not full Studio UI, guest expiry, storage or global privacy certification'};
  }
 },{credentials:names.map(name=>process.env[name]),mode});
}catch{outcome={status:'failed',reason:'Browser or candidate unavailable; diagnostic details suppressed to protect credentials'};}
finally{await context.close();await browser.close();}
console.log(JSON.stringify(outcome));process.exitCode=outcome.status==='passed'?0:1;
