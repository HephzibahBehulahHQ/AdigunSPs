import {createVerifiedSessionAuthority,withAccountTransitionLock} from './verified-session.js';
export class AccountError extends Error {
  constructor(code, message) { super(message); this.name = "AccountError"; this.code = code; }
}

export function accountAccessTitle(state, labels) {
  if (state === "member") return labels.member;
  if (state === "guest") return labels.guest;
  if (state === "guest-expired") return labels.expired;
  return labels.unavailable;
}

function requireResult(result) {
  if (result?.error) throw result.error;
  return result?.data;
}

async function signedAvatarUrl(client, userId, path) {
  if (!path || !path.startsWith(`${userId}/`) || !client.storage?.from) return null;
  try {
    const result = await client.storage.from("adigun-avatars").createSignedUrl(path, 3600);
    return result?.error ? null : result?.data?.signedUrl || null;
  } catch { return null; }
}

function requirePermanentUser(user) {
  if (!user?.id || user.is_anonymous) throw new AccountError("authentication-required", "Sign in with a verified account to use this feature.");
  return user;
}

export function createAccountService(client,{scopedClient,authStorage,verifyCapturedUser,withLock=withAccountTransitionLock,storage,now=()=>performance.now(),schedule,cancel}={}) {
  if (!client?.auth || typeof client.from !== "function") return null;

  let authorityRevision=0,verified=null,challengeIdentity=null,authorityListener=()=>{};
  const authority=createVerifiedSessionAuthority({storage,now,schedule,cancel,onExpire:()=>{authorityRevision++;verified=null;authorityListener("expired");}});
  const fail=()=>new AccountError("verified-session-required","Sign in again to verify this product session.");
  function privateScope(user){const member=requirePermanentUser(user),isCurrent=authority.capture(),captured=verified,revision=authorityRevision;if(!captured||captured.userId!==member.id||!isCurrent()||typeof scopedClient!=="function")throw fail();const ensure=()=>{if(revision!==authorityRevision||verified!==captured||!isCurrent())throw new AccountError("account-changed","The account changed during this request.");};ensure();return{member,client:scopedClient(captured.accessToken),ensure,sessionEpoch:captured.sessionEpoch};}
  const jwtEpoch=token=>{try{const claims=JSON.parse(globalThis.atob(token.split(".")[1].replace(/-/g,"+").replace(/_/g,"/")));return claims.session_id??null}catch{return null}};
  async function capturedRpc(name,accessToken){if(typeof scopedClient!=="function")throw fail();const request=scopedClient(accessToken).rpc(name);if(typeof request?.setHeader!=="function")throw fail();return requireResult(await request.setHeader("Authorization","Bearer "+accessToken));}
  async function verifySession(user,{expectedEpoch}={}){const member=requirePermanentUser(user),revision=authorityRevision,started=now(),expectedActive=authority.activeRecord();const current=requireResult(await client.auth.getSession())?.session,sdkHandle=authStorage?.capture();if(!sdkHandle)throw fail();if(revision!==authorityRevision||current?.user?.id!==member.id||!current.access_token)throw fail();if(typeof verifyCapturedUser!=="function")throw fail();const actual=requireResult(await verifyCapturedUser(current.access_token))?.user;if(revision!==authorityRevision||actual?.id!==member.id||actual.is_anonymous===true)throw fail();const info=await capturedRpc("adigun_session_info",current.access_token);if(revision!==authorityRevision)throw fail();return withLock(()=>{if(revision!==authorityRevision)throw fail();authStorage.bindVerified(sdkHandle,actual.id,info?.sessionEpoch);const metadata=authority.bind(info,started,{expectedOwner:actual.id,expectedEpoch,expectedActive});verified={...metadata,accessToken:current.access_token};return {...metadata,user:actual};});}

  async function requestProductAccount(body) {
    const response = await fetch("/api/account", {
      method:"POST", headers:{ "Content-Type":"application/json" },
      body:JSON.stringify(body), credentials:"same-origin", cache:"no-store"
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || !result) throw new AccountError(result?.error || "account-unavailable", "The account request could not be completed.");
    return result;
  }

  return {
    invalidateAuthority(){authorityRevision++;authority.lock();verified=null;challengeIdentity=null;},
    setAuthorityListener(listener){authorityListener=typeof listener==="function"?listener:()=>{};},
    get verifiedSession(){return authority.state;},
    captureVerifiedSession(){return authority.capture();},
    verifySession,
    acceptActiveChange(){if(!authority.state||authority.capture()())return false;authority.lock();verified=null;authorityRevision++;challengeIdentity=null;authorityListener("account-changed");return true;},
    acceptSessionDenial(epoch){if(authority.state?.sessionEpoch!==epoch)return false;authority.deny(epoch);authorityRevision++;verified=null;try{Promise.resolve(client.auth.stopAutoRefresh?.()).catch(()=>{});}catch{}authorityListener("signed-out");return true;},
    async beginProductAccount(mode,email,password) {
      const revision=++authorityRevision;challengeIdentity=null;
      const before=requireResult(await client.auth.getSession())?.session;
      if(revision!==authorityRevision)throw fail();
      const expected={owner:before?.user?.id??null,epoch:jwtEpoch(before?.access_token??""),accessToken:before?.access_token??null};
      const result=await requestProductAccount({step:"begin",mode,email,password});
      if(revision!==authorityRevision)throw fail();challengeIdentity=expected;return result;
    },
    async verifyProductAccount(code) {
      const revision=authorityRevision,expected=challengeIdentity;
      const result = await requestProductAccount({ step:"verify", code });
      if(revision!==authorityRevision)throw new AccountError("account-changed","The account changed during verification.");
      if (["registered", "password-reset"].includes(result.step)){challengeIdentity=null;return result;}
      if (result.step !== "signed-in" || !result.session?.access_token || !result.session?.refresh_token) {
        throw new AccountError("account-unavailable", "The account service did not return a verified session.");
      }
      return withLock(async()=>{if(revision!==authorityRevision||!expected)throw new AccountError("account-changed","The account changed during verification.");const current=requireResult(await client.auth.getSession())?.session;const same=(current?.user?.id??null)===expected.owner&&((expected.epoch&&jwtEpoch(current?.access_token??"")===expected.epoch)||(current?.access_token??null)===expected.accessToken);if(!same||revision!==authorityRevision)throw new AccountError("account-changed","A newer account session replaced this verification.");if(!authStorage)throw fail();const install=authStorage.capture();authStorage.prepareInstall(install);challengeIdentity=null;authority.beginTransition();let data;try{data=requireResult(await client.auth.setSession(result.session));}finally{authStorage.finishInstall?.();}if(revision!==authorityRevision)throw new AccountError("account-changed","The account changed during verification.");await client.auth.startAutoRefresh?.();return { step:result.step, user:data?.user || data?.session?.user };});
    },
    async hasVerifiedProductSession() {
      return requireResult(await client.rpc("adigun_has_verified_product_session")) === true;
    },
    signInWithPassword(email, password) {
      if(!authStorage)return client.auth.signInWithPassword({ email:email.trim(), password });
      return withLock(async()=>{await client.auth.getSession();authStorage.prepareInstall(authStorage.capture());authority.beginTransition();try{return await client.auth.signInWithPassword({ email:email.trim(), password });}finally{authStorage.finishInstall?.();}});
    },
    signUpWithPassword(email, password, displayName = "", emailRedirectTo) {
      const options={...(displayName.trim()?{data:{display_name:displayName.trim().slice(0,120)}}:{}),...(emailRedirectTo?{emailRedirectTo}:{})};
      if(!authStorage)return client.auth.signUp({ email:email.trim(), password,options });
      return withLock(async()=>{await client.auth.getSession();authStorage.prepareInstall(authStorage.capture());authority.beginTransition();try{return await client.auth.signUp({email:email.trim(),password,options});}finally{authStorage.finishInstall?.();}});
    },
    resendSignupConfirmation(email, emailRedirectTo) {
      return client.auth.resend({ type:"signup", email:email.trim(), ...(emailRedirectTo ? { options:{ emailRedirectTo } } : {}) });
    },
    sendPasswordReset(email, redirectTo) {
      return client.auth.resetPasswordForEmail(email.trim(), redirectTo ? { redirectTo } : undefined);
    },
    async setPassword(user, password) {
      requirePermanentUser(user);
      return client.auth.updateUser({ password });
    },
    signOut() {
      const captured=verified;authorityRevision++;if(captured)authority.deny(captured.sessionEpoch);authority.lock();verified=null;authorityListener("signed-out",captured?.sessionEpoch);
      // Supported SDK cleanup is serialized with this product's setSession.
      // Never retire a newer owner/session installed by a peer while this awaited.
      const localCleanup=withLock(async()=>{
        let cleanup={error:null};
        try{
          if(!captured||!authStorage)throw fail();
          const retired=authStorage.retire(captured.userId,captured.sessionEpoch);
          if(retired.stopLocal)await client.auth.stopAutoRefresh?.();
          if(retired.matched){await client.auth.stopAutoRefresh?.();cleanup=await client.auth.signOut({scope:"local"});}
          if(!retired.durable&&!cleanup.error)cleanup={error:new AccountError("session-storage-unavailable","This browser could not confirm credential removal.")};
        }catch(error){cleanup={error};}
        finally{if(captured)authStorage?.finishRetire?.(captured.userId,captured.sessionEpoch);}
        return cleanup;
      }).catch(error=>({error}));
      // A slow remote revoke never holds the SDK transition lock or inspects B.
      return localCleanup.then(async cleanup=>{
        let remoteConfirmed=false;
        try{if(captured)remoteConfirmed=await capturedRpc("adigun_revoke_product_session",captured.accessToken)===true;}catch{}
        return{...cleanup,remoteConfirmed};
      });
    },
    async beginGuestUpgradeEmail(user, email, emailRedirectTo) {
      if (!user?.id || !user.is_anonymous) throw new AccountError("guest-upgrade-not-guest", "Only a guest session can be upgraded.");
      const result = await client.auth.updateUser({ email:email.trim(), ...(emailRedirectTo ? { options:{ emailRedirectTo } } : {}) });
      if (result.error) {
        if (["email_exists", "user_already_exists", "identity_already_exists"].includes(result.error.code) || /already (?:registered|in use)|email.*already/i.test(result.error.message || "")) {
          throw new AccountError("guest-upgrade-email-exists", "That email already has an account. Sign in to that account instead.");
        }
        throw result.error;
      }
      return result.data;
    },
    resendGuestUpgradeEmail(email, emailRedirectTo) {
      return client.auth.resend({ type:"email_change", email:email.trim(), ...(emailRedirectTo ? { options:{ emailRedirectTo } } : {}) });
    },
    async finishGuestUpgrade(user, password) {
      if (!user?.id || !user.is_anonymous || !user.email || !(user.email_confirmed_at || user.confirmed_at)) {
        throw new AccountError("guest-upgrade-email-unverified", "Confirm the email address before setting a password.");
      }
      const updated = requireResult(await client.auth.updateUser({ password }));
      const signedIn = await client.auth.signInWithPassword({ email:user.email, password });
      if (signedIn?.error) throw signedIn.error;
      return signedIn?.data || updated;
    },
    async ensureGuestSession(user) {
      if (!user?.id || !user.is_anonymous) throw new AccountError("guest-session-not-anonymous", "Guest access requires a valid temporary guest account.");
      if (typeof client.rpc !== "function") throw new AccountError("guest-session-unavailable", "Guest access could not be verified by the account service.");
      const result = requireResult(await client.rpc("adigun_ensure_guest_session"));
      const row = Array.isArray(result) ? result[0] : result;
      const startedAt = Date.parse(row?.started_at), expiresAt = Date.parse(row?.expires_at), serverNow = Date.parse(row?.server_now);
      if (![startedAt, expiresAt, serverNow].every(Number.isFinite) || expiresAt <= startedAt || serverNow < startedAt || expiresAt - startedAt > 4 * 60_000) throw new AccountError("guest-session-invalid", "The account service returned an invalid guest session.");
      return { startedAt, expiresAt, serverNow, remainingMs:Math.max(0, expiresAt - serverNow), serverIssued:true };
    },
    async startGuestSession() {
      const current = requireResult(await client.auth.getSession());
      if (current?.session?.user?.is_anonymous) return this.ensureGuestSession(current.session.user);
      if (current?.session?.user) throw new AccountError("account-already-signed-in", "A permanent account is already signed in.");
      const result = requireResult(await client.auth.signInAnonymously());
      return this.ensureGuestSession(result?.user || result?.session?.user);
    },
    async getProfile(user) {
      const scope=privateScope(user),{member,client}=scope;
      let profile = requireResult(await client.from("adigun_profiles").select("user_id,display_name,avatar_path,created_at,updated_at").eq("user_id", member.id).maybeSingle());
      scope.ensure();if (!profile) profile = requireResult(await client.from("adigun_profiles").insert({ user_id:member.id, display_name:member.user_metadata?.display_name || "" }).select("user_id,display_name,avatar_path,created_at,updated_at").single());
      scope.ensure();const avatar_url=await signedAvatarUrl(client,member.id,profile.avatar_path);scope.ensure();return {...profile,avatar_url};
    },
    async updateProfile(user, displayName) {
      const scope=privateScope(user),{member,client}=scope;
      await this.getProfile(member);scope.ensure();
      const name = String(displayName || "").trim().slice(0, 120);
      const profile = requireResult(await client.from("adigun_profiles").update({ display_name:name, updated_at:new Date().toISOString() }).eq("user_id", member.id).select("user_id,display_name,avatar_path,updated_at").single());
      scope.ensure();
      return profile;
    },
    async uploadAvatar(user, file) {
      const scope=privateScope(user),{member,client}=scope;
      const previous = await this.getProfile(member);scope.ensure();
      if (!file || !["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 3 * 1024 * 1024) {
        throw new AccountError("invalid-avatar", "Choose a JPG, PNG or WebP image smaller than 3 MB.");
      }
      const ext = file.type === "image/jpeg" ? "jpg" : file.type === "image/png" ? "png" : "webp";
      const fileId = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const path = `${member.id}/avatar-${fileId}.${ext}`;
      requireResult(await client.storage.from("adigun-avatars").upload(path, file, { upsert:true, contentType:file.type }));
      scope.ensure();const profile = requireResult(await client.from("adigun_profiles").update({ avatar_path:path, updated_at:new Date().toISOString() }).eq("user_id", member.id).select("user_id,avatar_path,updated_at").single());
      scope.ensure();if (previous.avatar_path?.startsWith(`${member.id}/`)) {
        try { await client.storage.from("adigun-avatars").remove([previous.avatar_path]); } catch {}
      }
      scope.ensure();const avatar_url=await signedAvatarUrl(client,member.id,path);scope.ensure();return {...profile,avatar_url};
    },
    async listCloudProjects(user) {
      const scope=privateScope(user),{member,client}=scope;
      const rows=requireResult(await client.from("adigun_cloud_projects").select("id,title,created_at,updated_at").eq("user_id",member.id).order("updated_at",{ascending:false}));scope.ensure();return rows;
    },
    async saveCloudProject(user, project, {isCurrent:callerCurrent=()=>true}={}) {
      const scope=privateScope(user),{member,client}=scope;const ticket=authorityRevision;const ensureCurrent=()=>{scope.ensure();if(ticket!==authorityRevision||!callerCurrent())throw new AccountError("account-changed","The account changed during this save.");};ensureCurrent();
      if (!project || typeof project !== "object" || Array.isArray(project)) throw new AccountError("invalid-project", "A valid AdigunSPs project is required.");
      const title=String(project.name||project.title||"").trim();if(!title||title.length>160)throw new AccountError("invalid-name","Enter a project name containing 1–160 characters.");
      const existing=typeof project.id==="string"&&project.id?requireResult(await client.from("adigun_cloud_project_versions").select("project_id,version").eq("user_id",member.id).contains("payload",{id:project.id}).order("created_at",{ascending:false}).limit(1).maybeSingle()):null;
      ensureCurrent();
      if(existing){
        if(!Number.isSafeInteger(existing.version)||existing.version<1)throw new AccountError("invalid-version","Refresh your cloud project before saving.");
        const version=existing.version+1;
        requireResult(await client.from("adigun_cloud_project_versions").insert({project_id:existing.project_id,user_id:member.id,version,payload:project}));
        ensureCurrent();
        const row=requireResult(await client.from("adigun_cloud_projects").update({title,updated_at:new Date().toISOString()}).eq("id",existing.project_id).eq("user_id",member.id).select("id,title,created_at,updated_at").single());
        scope.ensure();return {...row,version,payload:project};
      }
      const row = requireResult(await client.from("adigun_cloud_projects").insert({ user_id:member.id, title }).select("id,title,created_at,updated_at").single());
      ensureCurrent();
      const saved = await client.from("adigun_cloud_project_versions").insert({ project_id:row.id, user_id:member.id, version:1, payload:project });
      if (saved.error) {
        await client.from("adigun_cloud_projects").delete().eq("id", row.id).eq("user_id", member.id);
        throw saved.error;
      }
      scope.ensure();return { ...row, version:1, payload:project };
    },
    async openCloudProject(user, projectId) {
      const scope=privateScope(user),{member,client}=scope;
      const row = requireResult(await client.from("adigun_cloud_projects").select("id,title,updated_at").eq("user_id", member.id).eq("id", projectId).single());
      scope.ensure();const version = requireResult(await client.from("adigun_cloud_project_versions").select("version,payload,created_at").eq("user_id", member.id).eq("project_id", projectId).order("version", { ascending:false }).limit(1).single());
      scope.ensure();return { ...row, ...version };
    },
    async submitRecipeApproval(user, projectName, recipe) {
      const scope=privateScope(user),{client}=scope;
      if (!recipe?.name?.trim() || !Number.isInteger(recipe.version) || recipe.version < 1 || !recipe.values || typeof recipe.values !== "object" || Array.isArray(recipe.values) || !Object.keys(recipe.values).length || Object.values(recipe.values).some(value => typeof value !== "boolean" && (typeof value !== "number" || !Number.isFinite(value)))) throw new AccountError("invalid-recipe", "A named, versioned recipe with typed input values is required.");
      const result=requireResult(await client.from("adigun_recipe_submissions").insert({ project_name:String(projectName || "").trim().slice(0,160), recipe_name:recipe.name.trim().slice(0,120), recipe_version:recipe.version, recipe_values:structuredClone(recipe.values) }).select("id,recipe_name,recipe_version,submitted_at").single());scope.ensure();return result;
    },
    async listRecipeApprovals(user) {
      const scope=privateScope(user),{client}=scope;
      const result=requireResult(await client.from("adigun_recipe_submissions").select("id,user_id,project_name,recipe_name,recipe_version,recipe_values,submitted_at,adigun_recipe_decisions(reviewer_id,decision,comment,decided_at)").order("submitted_at", { ascending:false }).limit(100));scope.ensure();return result;
    },
    async decideRecipeApproval(user, submissionId, decision, comment = "") {
      const scope=privateScope(user),{client}=scope;
      if (!this.isAdministrator(user)) throw new AccountError("administrator-required", "Administrator review is required.");
      if (!["approved","rejected"].includes(decision)) throw new AccountError("invalid-decision", "Choose approved or rejected.");
      const result=requireResult(await client.from("adigun_recipe_decisions").insert({ submission_id:submissionId,decision,comment:String(comment).trim().slice(0,1000) }).select("submission_id,reviewer_id,decision,decided_at").single());scope.ensure();return result;
    },
    async getApprovedRecipe(user, submissionId) {
      const scope=privateScope(user),{client}=scope;
      const row = requireResult(await client.from("adigun_recipe_submissions").select("id,recipe_name,recipe_version,recipe_values,adigun_recipe_decisions(decision,reviewer_id,decided_at)").eq("id",submissionId).single());
      const decision = Array.isArray(row.adigun_recipe_decisions) ? row.adigun_recipe_decisions[0] : row.adigun_recipe_decisions;
      if (decision?.decision !== "approved") throw new AccountError("approval-required", "This recipe has not been approved.");
      scope.ensure();return { id:row.id,name:row.recipe_name,version:row.recipe_version,values:structuredClone(row.recipe_values),approval:{reviewerId:decision.reviewer_id,decidedAt:decision.decided_at} };
    },
    isAdministrator(user) { return !!user && !user.is_anonymous && user.app_metadata?.role === "admin"; },
    async listProfilesForAdministrator(user) {
      if (!this.isAdministrator(user)) throw new AccountError("administrator-required", "Administrator access is not available for this account.");
      const scope=privateScope(user),{client}=scope;const result=requireResult(await client.from("adigun_profiles").select("user_id,display_name,created_at,updated_at").order("created_at", { ascending:false }));scope.ensure();return result;
    },
  };
}


