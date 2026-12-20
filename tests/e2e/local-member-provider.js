// Real loopback HTTP transport for native persistence/offline tests. No production service.
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {fixtureMember} from './verified-member-fixture.js';
export const CONTROLLED_APP_URL='http://127.0.0.1:33171';
export async function startLocalMemberServices(){
 const provider=createServer((request,response)=>{
  const path=new URL(request.url,'http://127.0.0.1').pathname;
  const headers={'Content-Type':'application/json','Access-Control-Allow-Origin':request.headers.origin||'*','Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':request.headers['access-control-request-headers']||'*','Cache-Control':'no-store'};
  if(request.method==='OPTIONS'){response.writeHead(204,headers);response.end();return;}
  const body=path==='/auth/v1/user'?fixtureMember:path==='/auth/v1/logout'?{}:path==='/rest/v1/rpc/adigun_session_info'?{userId:fixtureMember.id,sessionEpoch:'00000000-0000-4000-8000-000000000003',serverNow:Date.now(),expiresAt:Date.now()+3600000}:path==='/rest/v1/rpc/adigun_revoke_product_session'?true:path==='/rest/v1/rpc/adigun_has_verified_product_session'?true:path==='/rest/v1/adigun_profiles'?{user_id:fixtureMember.id,display_name:'',avatar_path:null}:null;
  response.writeHead(body===null?503:200,headers);response.end(JSON.stringify(body??{error:'Controlled fixture endpoint unavailable'}));
 });
 await new Promise((resolve,reject)=>{provider.once('error',reject);provider.listen(54321,'127.0.0.1',resolve);});
 const child=spawn(process.execPath,['scripts/dev-server.js'],{env:{...process.env,ADIGUN_DEV_PORT:'33171',ADIGUN_PRODUCT_ACCOUNT:'true',ADIGUN_SUPABASE_URL:'http://127.0.0.1:54321',ADIGUN_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_controlled_fixture'},stdio:'ignore'});
 let stopped=false;
 async function disconnectProvider(){if(stopped)return;stopped=true;provider.closeAllConnections();await new Promise(resolve=>provider.close(resolve));}
 try{
  let ready=false;for(let attempt=0;attempt<50;attempt++){if(child.exitCode!==null)throw Error('Controlled app server exited before readiness');try{const response=await fetch(CONTROLLED_APP_URL);await response.arrayBuffer();if(response.ok){ready=true;break;}}catch{}await new Promise(resolve=>setTimeout(resolve,100));}
  if(!ready)throw Error('Controlled app server did not start');
  return{disconnectProvider,async close(){await disconnectProvider();if(child.exitCode===null){const exited=new Promise(resolve=>child.once('exit',resolve));child.kill();await exited;}}};
 }catch(error){await disconnectProvider();child.kill();throw error;}
}
