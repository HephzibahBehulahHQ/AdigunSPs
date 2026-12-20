import {createOwnedSdkStorage} from './sdk-session-storage.js';
export const ADIGUN_SUPABASE_PROJECT_REF = "fqcbfnktdvqojyezxeis";
export const ADIGUN_SUPABASE_URL = `https://${ADIGUN_SUPABASE_PROJECT_REF}.supabase.co`;

function isPrivilegedKey(key) {
  if (/^(sb_secret_|service_role)/i.test(key)) return true;
  const parts = key.split(".");
  if (parts.length !== 3 || typeof globalThis.atob !== "function") return false;
  try {
    const payload = JSON.parse(globalThis.atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
    return payload.role === "service_role";
  } catch {
    return false;
  }
}

export function createAdigunSupabaseClient(runtimeConfig = globalThis.ADIGUN_RUNTIME_CONFIG, sdk = globalThis.supabase) {
  const configured = runtimeConfig?.supabase || {};
  const url = typeof configured.url === "string" ? configured.url.trim() : "";
  const publishableKey = typeof configured.publishableKey === "string" ? configured.publishableKey.trim() : "";
  let status = { ready:false, projectRef:ADIGUN_SUPABASE_PROJECT_REF, reason:"missing-publishable-key" };

  const localAccountPreview = runtimeConfig?.productAccount === true &&
    url === "http://127.0.0.1:54321" &&
    ["127.0.0.1", "localhost"].includes(globalThis.location?.hostname);
  if (url !== ADIGUN_SUPABASE_URL && !localAccountPreview) {
    status = { ...status, reason:"unexpected-project-url" };
    return { client:null, status };
  }
  if (!publishableKey) return { client:null, status };
  if (isPrivilegedKey(publishableKey)) {
    status = { ...status, reason:"server-secret-rejected" };
    return { client:null, status };
  }
  if (typeof sdk?.createClient !== "function") {
    status = { ...status, reason:"sdk-unavailable" };
    return { client:null, status };
  }

  const storageKey=`sb-${new URL(url).hostname.split(".")[0]}-auth-token`;
  const authStorage=createOwnedSdkStorage({key:storageKey});
  const client = sdk.createClient(url, publishableKey, {
    db: { schema:"adigunsps" },
    auth: { autoRefreshToken:true, persistSession:true, detectSessionInUrl:true,storage:authStorage.adapter,storageKey },
  });
  // Captured-token database/storage client: no Auth object, persistence or refresh.
  const scopedClient = accessToken => {
    if(typeof accessToken!=="string"||!accessToken)throw Error("verified-session-required");
    return sdk.createClient(url,publishableKey,{db:{schema:"adigunsps"},accessToken:async()=>accessToken,
      auth:{autoRefreshToken:false,persistSession:false,detectSessionInUrl:false}});
  };
  let verificationClient;
  const verifyCapturedUser=async accessToken=>{
    const isolated=verificationClient??=sdk.createClient(url,publishableKey,{db:{schema:"adigunsps"},
      auth:{storageKey:"adigunsps-verification-memory-v1",autoRefreshToken:false,persistSession:false,detectSessionInUrl:false}});
    try{return await isolated.auth.getUser(accessToken)}finally{await isolated.auth.stopAutoRefresh?.();}
  };
  return { client, scopedClient, authStorage, verifyCapturedUser, status:{ ready:true, projectRef:ADIGUN_SUPABASE_PROJECT_REF, reason:"ready" } };
}

const initialized = createAdigunSupabaseClient();
export const supabaseClient = initialized.client;
export const supabaseStatus = initialized.status;

export const scopedSupabaseClient = initialized.scopedClient;

export const ownedAuthStorage = initialized.authStorage;

export const verifyCapturedSupabaseUser = initialized.verifyCapturedUser;
