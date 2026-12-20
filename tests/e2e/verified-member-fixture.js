// Controlled HTTP fixture for native/offline engine tests, never production identity evidence.
export const fixtureMember={id:'00000000-0000-4000-8000-000000000001',email:'verified-fixture@example.test',aud:'authenticated',role:'authenticated',is_anonymous:false,app_metadata:{},user_metadata:{}};
export async function installVerifiedMemberTransport(context,user=fixtureMember){
 await context.addInitScript(()=>{window.showSaveFilePicker=undefined});
 await context.route("**/__live",r=>r.fulfill({contentType:"text/event-stream",body:""}));
 await context.route(/https:\/\/[^/]+\.supabase\.co\//,async route=>{const path=new URL(route.request().url()).pathname,requestHeaders=route.request().headers(),headers={'access-control-allow-origin':requestHeaders.origin||'*','access-control-allow-methods':'GET, POST, PUT, DELETE, OPTIONS','access-control-allow-headers':requestHeaders['access-control-request-headers']||'*'};if(route.request().method()==='OPTIONS')return route.fulfill({status:204,headers});
  if(path==='/auth/v1/user')return route.fulfill({json:user,headers});
  if(path==='/auth/v1/logout')return route.fulfill({json:{}});
  if(path==='/rest/v1/rpc/adigun_session_info')return route.fulfill({json:{userId:user.id,sessionEpoch:'00000000-0000-4000-8000-000000000003',serverNow:Date.now(),expiresAt:Date.now()+3600000},headers});
  if(path==='/rest/v1/rpc/adigun_revoke_product_session')return route.fulfill({json:true,headers});
  if(path==='/rest/v1/rpc/adigun_has_verified_product_session')return route.fulfill({json:true,headers});
  if(path==='/rest/v1/adigun_profiles')return route.fulfill({json:{user_id:user.id,display_name:'',avatar_path:null},headers});
  return route.fulfill({status:503,json:{error:'No external provider in this controlled native/offline fixture'}});
 });
}
