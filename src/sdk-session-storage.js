// Official Supabase SDK storage interface. Payloads stay opaque on reads: only
// this adapter unwraps its own envelope. No application API returns credentials.
const format='adigunsps-sdk-session-v1';
const uuid=value=>typeof value==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
function envelope(raw){try{const value=JSON.parse(raw);return value?.format===format&&typeof value.payload==='string'&&typeof value.version==='string'?value:null}catch{return null}}
// Identity hints come from a value passed TO storage by the SDK, never by
// inspecting a persisted token. They can refuse cleanup, never grant access.
function sdkWriteIdentity(value){try{const session=JSON.parse(value),uid=session?.user?.id;let epoch=null;try{epoch=JSON.parse(globalThis.atob(session.access_token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).session_id}catch{}return{userId:uuid(uid)?uid:null,sessionEpoch:uuid(epoch)?epoch:null}}catch{return{userId:null,sessionEpoch:null}}}
export function createOwnedSdkStorage({storage,key,denialPrefix='adigunsps.verified-denial.v1.'}={}){
 if(storage===undefined)try{storage=globalThis.localStorage}catch{storage=null;}
 if(typeof key!=='string'||!key)throw Error('sdk-storage-key-required');
 let lastRead,retirement=null,installPermit=null;const retired=new Set(),handles=new WeakMap();
 const readRaw=()=>storage?.getItem(key)??null;
 const denied=value=>Boolean(value?.userId&&value?.sessionEpoch)&&(retired.has(value.userId+':'+value.sessionEpoch)||['0','3'].includes(storage?.getItem(denialPrefix+value.sessionEpoch)));
 const same=(value,owner)=>value?.userId===owner?.userId&&value?.sessionEpoch===owner?.sessionEpoch;
 function removeMatching(raw){if(readRaw()!==raw)return false;storage.removeItem(key);if(readRaw()!==null)throw Error('sdk-storage-unavailable');lastRead=null;return true;}
 function put(payload,identity){const record={format,version:globalThis.crypto.randomUUID(),userId:identity.userId??null,sessionEpoch:identity.sessionEpoch??null,payload};const raw=JSON.stringify(record);storage.setItem(key,raw);if(readRaw()!==raw)throw Error('sdk-storage-unavailable');lastRead=raw;return raw;}
 const adapter={
  getItem(requestKey){
   if(requestKey!==key)return storage?.getItem(requestKey)??null;
   const raw=readRaw(),record=envelope(raw);lastRead=raw;
   // A cleanup SDK may never load a newly installed B token to sign it out.
   if(retirement&&record&&!same(record,retirement))return null;
   if(record&&denied(record)){try{removeMatching(raw)}catch{}return null;}
   return record?record.payload:raw;
  },
  setItem(requestKey,value){
   if(requestKey!==key){storage.setItem(requestKey,value);return;}
   const identity=sdkWriteIdentity(value);if(denied(identity))throw Error('sdk-session-retired');
   const current=readRaw(),record=envelope(current),installing=installPermit!==null&&current===installPermit.raw;
   if(lastRead!==undefined&&current!==lastRead&&!installing)throw Error('sdk-account-changed');
   if(record&&!installing&&((record.userId&&identity.userId&&record.userId!==identity.userId)||(record.sessionEpoch&&identity.sessionEpoch&&record.sessionEpoch!==identity.sessionEpoch)))throw Error('sdk-account-changed');
   // Unknown legacy/recovery SDK writes remain unverified. Only actual server
   // metadata can bind them before native/private authority becomes available.
   put(value,identity);retirement=null;installPermit=null;
  },
  removeItem(requestKey){
   if(requestKey!==key){storage?.removeItem(requestKey);return;}
   const raw=readRaw();if(raw===null){lastRead=null;return;}
   const record=envelope(raw);
   if(retirement&&!same(record,retirement))return;
   if(!retirement&&lastRead!==undefined&&raw!==lastRead)return;
   removeMatching(raw);
  }
 };
 return Object.freeze({adapter,key,
  capture(){const handle=Object.freeze({});handles.set(handle,lastRead);return handle;},
  bindVerified(handle,userId,sessionEpoch){
   if(!uuid(userId)||!uuid(sessionEpoch)||!handles.has(handle))throw Error('sdk-session-unverified');
   const expected=handles.get(handle),raw=readRaw(),record=envelope(raw),owner={userId,sessionEpoch};
   if(raw===null)throw Error('sdk-account-changed');
   if(raw!==expected){const previous=envelope(expected);if(!same(record,owner)||record.payload!==(previous?previous.payload:expected))throw Error('sdk-account-changed');}
   if(record?.userId&&record.userId!==userId||record?.sessionEpoch&&record.sessionEpoch!==sessionEpoch)throw Error('sdk-account-changed');
   lastRead=raw;if(denied(owner))throw Error('sdk-session-retired');
   if(!record||!same(record,owner))put(record?record.payload:raw,owner);retirement=null;return true;
  },
  prepareInstall(handle){if(!handles.has(handle)||readRaw()!==handles.get(handle))throw Error('sdk-account-changed');lastRead=readRaw();retirement=null;installPermit={raw:lastRead};},
  finishInstall(){installPermit=null;},
  finishRetire(userId,sessionEpoch){if(same(retirement,{userId,sessionEpoch}))retirement=null;},
  retire(userId,sessionEpoch){
   const owner={userId,sessionEpoch};if(!uuid(userId)||!uuid(sessionEpoch))throw Error('sdk-session-unverified');retired.add(userId+':'+sessionEpoch);retirement=owner;lastRead=undefined;
   let raw;try{raw=readRaw()}catch{return{matched:false,durable:false,stopLocal:true}}const record=envelope(raw),matched=raw===null||same(record,owner);if(!matched)return{matched:false,durable:true};
   try{if(raw!==null)removeMatching(raw);lastRead=null;return{matched:true,durable:true};}catch{return{matched:true,durable:false};}
  }
 });
}
