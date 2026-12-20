// Product-local session metadata and denial only. No credential is stored here.
export const sessionDenialPrefix='adigunsps.verified-denial.v1.',activeSessionKey='adigunsps.verified-active.v1';
const uuid=value=>typeof value==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
// SDK-supplied JWT metadata is used only for refusal/comparison, never authority.
export function sdkSessionEpoch(session){try{const claims=JSON.parse(globalThis.atob(session.access_token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));return uuid(claims.session_id)?claims.session_id:null}catch{return null}}
export function createVerifiedSessionAuthority({storage,now=()=>performance.now(),schedule=(fn,ms)=>setTimeout(fn,ms),cancel=id=>clearTimeout(id),onExpire=()=>{}}={}){
 if(storage===undefined)try{storage=globalThis.localStorage}catch{storage=null;}
 let current=null,generation=0,timer=null;
 const activeRecord=()=>{try{return storage?.getItem(activeSessionKey)??null}catch{return null}};
 const writeActive=value=>{try{storage.setItem(activeSessionKey,value);return activeRecord()===value}catch{return false}};const denied=new Set();
 const read=epoch=>{try{return storage?.getItem(sessionDenialPrefix+epoch)??null}catch{return null}};
 const write=(epoch,value)=>{try{storage.setItem(sessionDenialPrefix+epoch,value);return read(epoch)===value}catch{return false}};
 function lock(){generation++;cancel(timer);timer=null;current=null;}
 return Object.freeze({
  get state(){return current},get generation(){return generation},
  lock,activeRecord,
  beginTransition(){const value='transition:'+globalThis.crypto.randomUUID();if(!writeActive(value))throw Error('session-storage-unavailable');lock();return value;},
  bind(info,started,{expectedOwner,expectedEpoch,expectedActive=activeRecord()}={}){
   if(!info||!uuid(info.userId)||!uuid(info.sessionEpoch)||info.userId!==expectedOwner||expectedEpoch&&info.sessionEpoch!==expectedEpoch||!Number.isSafeInteger(info.serverNow)||!Number.isSafeInteger(info.expiresAt)||info.expiresAt<=info.serverNow)throw Error('verified-session-required');
   const target=JSON.stringify({userId:info.userId,sessionEpoch:info.sessionEpoch});
   if(activeRecord()!==expectedActive&&activeRecord()!==target)throw Error('account-changed');
   const marker=read(info.sessionEpoch);if(denied.has(info.sessionEpoch)||marker!==null&&marker!=='1')throw Error('signed-out-session');
   // A probe never emits the permanent logout marker to an observing peer.
   if(!write(info.sessionEpoch,'2')||!write(info.sessionEpoch,'1'))throw Error('session-storage-unavailable');
   const deadline=started+info.expiresAt-info.serverNow;if(now()>=deadline)throw Error('expired-session');
   const active=target;if(!writeActive(active))throw Error('session-storage-unavailable');
   lock();current=Object.freeze({...info,deadline,active});const version=generation;timer=schedule(()=>{if(generation===version){lock();onExpire(info)}},deadline-now());return current;
  },
  capture(){const version=generation,session=current;return()=>Boolean(session)&&version===generation&&current===session&&now()<session.deadline&&!denied.has(session.sessionEpoch)&&read(session.sessionEpoch)==='1'&&activeRecord()===session.active},
  deny(epoch=current?.sessionEpoch){if(!uuid(epoch))return false;denied.add(epoch);const durable=write(epoch,'0')||write(epoch,'3');if(current?.sessionEpoch===epoch)lock();return durable;},
  isDenied:epoch=>denied.has(epoch)||['0','3'].includes(read(epoch))
 });
}
export function withAccountTransitionLock(task){
 if(globalThis.navigator?.locks?.request)return globalThis.navigator.locks.request('adigunsps.verified-transition.v1',task);
 return new Promise((resolve,reject)=>{
  let open;try{open=indexedDB.open('adigunsps-account-transition-v1',1)}catch{reject(Error('session-storage-unavailable'));return}
  open.onupgradeneeded=()=>open.result.createObjectStore('lock');open.onerror=()=>reject(Error('session-storage-unavailable'));
  open.onsuccess=()=>{const db=open.result;let tx,value,complete=false,failure=null,timeout;
   try{tx=db.transaction('lock','readwrite');const store=tx.objectStore('lock');
    // Keep this exclusive transaction alive until the supported SDK operation
    // finishes. Nothing in the lock store contains account/project data.
    const pump=()=>{const request=store.get('version');request.onsuccess=()=>{if(!complete)pump()};};
    const first=store.get('version');first.onsuccess=()=>{pump();Promise.resolve().then(task).then(result=>{value=result;complete=true;},error=>{failure=error;complete=true;try{tx.abort()}catch{}});};
    timeout=setTimeout(()=>{failure=Error('account-transition-timeout');try{tx.abort()}catch{}},30000);
    tx.oncomplete=()=>{clearTimeout(timeout);db.close();resolve(value)};tx.onerror=tx.onabort=()=>{clearTimeout(timeout);db.close();reject(failure||Error('session-storage-unavailable'))};
   }catch(error){clearTimeout(timeout);db.close();reject(error)}
  };
 });
}
