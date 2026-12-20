// Read-only controlled browser diagnostic. No production credentials, mail, or provider writes.
import {webkit} from '@playwright/test';
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {writeFileSync} from 'node:fs';
import {installVerifiedMemberTransport,fixtureMember} from '../tests/e2e/verified-member-fixture.js';
const result={diagnosticOnly:true,realPrivacyCertified:false,cases:[]};
const listen=server=>new Promise(resolve=>server.listen(0,'127.0.0.1',()=>resolve(server.address().port)));
const close=server=>new Promise(resolve=>server.close(resolve));
function fixtureResponse(request,response){
 const path=new URL(request.url,'http://127.0.0.1').pathname;
 const headers={'Content-Type':'application/json','Access-Control-Allow-Origin':request.headers.origin||'*','Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':request.headers['access-control-request-headers']||'*'};
 if(request.method==='OPTIONS'){response.writeHead(204,headers);response.end();return;}
 const body=path==='/auth/v1/user'?fixtureMember:path==='/rest/v1/rpc/adigun_session_info'?{userId:fixtureMember.id,sessionEpoch:'00000000-0000-4000-8000-000000000003',serverNow:Date.now(),expiresAt:Date.now()+3600000}:path==='/rest/v1/rpc/adigun_revoke_product_session'?true:path==='/rest/v1/rpc/adigun_has_verified_product_session'?true:path==='/rest/v1/adigun_profiles'?{user_id:fixtureMember.id,display_name:'',avatar_path:null}:null;
 response.writeHead(body===null?503:200,headers);response.end(JSON.stringify(body??{error:'Controlled fixture endpoint unavailable'}));
}
async function runCase(mode){
 let browser,child,fixture;const requests=[],interceptions=[];let blockedExternalConnections=0,corsConsoleErrors=0;
 // A rejecting proxy makes it impossible for an escaped WebKit/SW request to reach production.
 const blocker=createServer((_request,response)=>{blockedExternalConnections++;response.writeHead(403);response.end();});
 blocker.on('connect',(_request,socket)=>{blockedExternalConnections++;socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');});
 const proxyPort=await listen(blocker),port=mode==='playwright-routes'?8117:8118;
 try{
  const env={...process.env,ADIGUN_DEV_PORT:String(port)};
  if(mode==='local-http-provider'){
   fixture=createServer(fixtureResponse);await new Promise(resolve=>fixture.listen(54321,'127.0.0.1',resolve));
   env.ADIGUN_PRODUCT_ACCOUNT='true';env.ADIGUN_SUPABASE_URL='http://127.0.0.1:54321';env.ADIGUN_SUPABASE_PUBLISHABLE_KEY='sb_publishable_controlled_fixture';
  }
  child=spawn(process.execPath,['scripts/dev-server.js'],{env,stdio:'ignore'});
  for(let tries=0;tries<50;tries++){try{const response=await fetch(`http://127.0.0.1:${port}/`);if(response.ok)break;}catch{}await new Promise(resolve=>setTimeout(resolve,100));}
  browser=await webkit.launch({headless:true,proxy:{server:`http://127.0.0.1:${proxyPort}`,bypass:'localhost,127.0.0.1'}});
  const context=await browser.newContext();
  await installVerifiedMemberTransport(context);
  await context.route('https://*.supabase.co/**',async route=>{interceptions.push({path:new URL(route.request().url()).pathname,method:route.request().method()});await route.fallback();});
  context.on('request',request=>{const url=new URL(request.url());if(url.hostname.endsWith('.supabase.co')||url.port==='54321')requests.push({path:url.pathname,method:request.method()});});
  const page=await context.newPage();
  page.on('console',message=>{if(message.type()==='error'&&/access.control|cors/i.test(message.text()))corsConsoleErrors++;});
  await page.goto(`http://127.0.0.1:${port}/?account=sign-in`);
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  const seeded=await page.evaluate(()=>{
   const projectRef=new URL(globalThis.ADIGUN_RUNTIME_CONFIG.supabase.url).hostname.split('.')[0];
   const user={id:'00000000-0000-4000-8000-000000000001',aud:'authenticated',role:'authenticated',is_anonymous:false,app_metadata:{},user_metadata:{},created_at:new Date().toISOString()};
   localStorage.setItem(`sb-${projectRef}-auth-token`,JSON.stringify({access_token:'local-offline-test-token',refresh_token:'local-offline-test-refresh',token_type:'bearer',expires_at:Math.floor(Date.now()/1000)+3600,user}));
   localStorage.setItem('adigun-safety-seen','true');return{cacheSeedPresent:Boolean(localStorage.getItem(`sb-${projectRef}-auth-token`)),workerControlled:Boolean(navigator.serviceWorker.controller),localProvider:globalThis.ADIGUN_RUNTIME_CONFIG.supabase.url.startsWith('http://127.0.0.1:')};
  });
  await page.goto(`http://127.0.0.1:${port}/?account-diagnostic=reload#studio`);
  try{await page.waitForFunction(()=>document.querySelector('#accountButton')?.dataset.accountState==='member',{},{timeout:10000});}catch{}
  return{mode,seeded,accountState:await page.locator('#accountButton').getAttribute('data-account-state'),interceptions,requests,blockedExternalConnections,corsConsoleErrors};
 }catch(error){return{mode,errorClass:error.name,blockedExternalConnections,interceptions,requests,corsConsoleErrors};}
 finally{await browser?.close();child?.kill();if(fixture)await close(fixture);await close(blocker);}
}
for(const mode of ['playwright-routes','local-http-provider'])result.cases.push(await runCase(mode));
const path=process.env.HB_ACCOUNT_DIAGNOSTIC_OUTPUT||'/tmp/account-webkit-diagnostic.json';
writeFileSync(path,JSON.stringify(result,null,2));console.log(JSON.stringify(result));
