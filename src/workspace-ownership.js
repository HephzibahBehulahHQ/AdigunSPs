// UI/device ownership is not encryption against OS/browser-profile access.
const prefix = 'adigunsps';
export const LEGACY_DEVICE_PROJECT_KEY = 'adigunsps-unassigned-legacy';
export function deviceProjectNamespace(owner='guest') {
  if(typeof owner!=='string'||!owner||owner.length>200)throw new TypeError('A stable account ID is required.');
  return owner==='guest'?'guest':`user:${encodeURIComponent(owner)}`;
}
export function createAccountProjectScope({storage,sessionStorage,newGuestId=()=>globalThis.crypto.randomUUID()}={}) {
  if(storage===undefined)try{storage=globalThis.localStorage}catch{storage=null;}
  if(sessionStorage===undefined)try{sessionStorage=globalThis.sessionStorage}catch{sessionStorage=null;}
  let owner='guest',generation=0,locked=false,consent=null,staged=null;
  const memory=new Map(),sessionKey=prefix+'.guest-continuity.v2';
  const read=key=>{try{return storage?.getItem(key)??null}catch{return null}};
  const write=(key,value)=>{memory.set(key,value);try{storage.setItem(key,value);return true}catch{return false}};
  function freshGuest(){const id=newGuestId();try{sessionStorage?.setItem(sessionKey,id)}catch{}return id;}
  // sessionStorage is copied when a tab is duplicated; its nonce is not proof
  // of ownership. Every new document starts a fresh guest scope. Previous guest
  // bytes remain quarantined, while verified member namespaces stay stable.
  let guest=freshGuest();
  const namespace=(who=owner)=>who==='guest'?'guest:'+encodeURIComponent(guest):deviceProjectNamespace(who);
  const key=(kind,who=owner)=>`${prefix}.${kind}.${namespace(who)}.v2`;
  const priorUserKey=(kind,who=owner)=>`${prefix}.${kind}.${deviceProjectNamespace(who)}.v1`;
  const value=key=>memory.get(key)??read(key);
  return Object.freeze({
    get owner(){return owner},get generation(){return generation},
    get savedKey(){return owner==='guest'?key('project'):priorUserKey('project')},
    get recentDatabase(){return `${prefix}-recent-projects.${namespace()}`},
    capture(){const ticket=generation;return ()=>ticket===generation},
    beginGuestImportConsent(){consent=owner==='guest'?Object.freeze({guest}):null;staged=null;return consent;},
    cancelGuestImportConsent(){consent=null;staged=null;},
    confirmGuestImport(){
      if(!staged)return owner==='guest'?null:value(key('confirmed-guest'));
      if(staged.owner!==owner||staged.generation!==generation)return null;
      const draft=staged.draft;staged=null;
      return write(key('confirmed-guest'),draft)?draft:null;
    },
    transition(state,serializedDraft=null){
      const suspend=state.status==='loading'&&['ACCOUNT_SWITCH_CHECK','BFCACHE_REVALIDATE'].includes(state.event);
      if(state.status==='loading'&&!suspend)return {changed:false,persisted:true};
      const next=state.status==='signed-in'&&typeof state.user?.id==='string'&&state.user.id?state.user.id:'guest';
      const lock=suspend||['guest-expired','unavailable','account-required'].includes(state.status);
      if(next===owner&&(!lock||locked)){if(!lock)locked=false;return {changed:false,persisted:true};}
      let persisted=true;
      if(typeof serializedDraft==='string')persisted=write(key('draft'),serializedDraft);
      if(owner==='guest'&&next!=='guest'){
        // Only this document's explicit, single-attempt consent may offer bytes.
        // A peer-tab sign-in cannot bind guest work to its account.
        const allowed=consent&&state.guestConsent===consent&&consent.guest===guest;
        const claimed=read(prefix+'.guest-claimed.'+guest);
        const draft=allowed&&!claimed?(typeof serializedDraft==='string'?serializedDraft:value(key('draft'))??value(key('project'))):null;
        staged=draft?{owner:next,draft,generation:generation+1}:null;
        consent=null;
        if(!claimed)write(prefix+'.guest-claimed.'+guest,next);guest=freshGuest();
      }else if(owner!=='guest'&&next==='guest'){guest=freshGuest();consent=null;staged=null;}
      owner=next;locked=lock;generation++;return {changed:true,persisted};
    },
    checkpoint(serialized){return typeof serialized==='string'?write(key('draft'),serialized):false;},
    readDraft({guestImport=false}={}){
      if(guestImport)return owner==='guest'?null:(staged?.owner===owner&&staged.generation===generation?staged.draft:value(key('confirmed-guest')));
      // Earlier member-scoped drafts stay readable only by that same verified ID.
      // Unassigned legacy/global guest saves are quarantined: never read or preview them.
      return value(key('draft'))??(owner!=='guest'?read(priorUserKey('draft')):null);
    }
  });
}
