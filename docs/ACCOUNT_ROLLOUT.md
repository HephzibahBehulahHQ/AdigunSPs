# Account and saving rollout

Adopts [HB account-and-saving standard, 20 December 2026](https://github.com/HephzibahBehulahHQ/HephzibahBehulahHQ-Brand-Rules/blob/main/global-accounts-and-trials/account-and-saving-standard.md) as a development reference, not a runtime dependency.

This bounded candidate partitions native browser projects and snapshots by verified stable account ID, uses a fresh guest namespace for each document, and quarantines unassigned legacy records without deletion or arbitrary import. Switching account, logout, expiry or BFCache revalidation preserves only owner-scoped recovery and clears active native views/history. Ordinary verified same-owner focus checks do not reset the working project.

Signing in no longer silently adopts or uploads the previous canvas. Projects offers explicit own recovery and a guest draft bound to the first verified owner. These choices do not upload. Copied sessionStorage cannot confer guest ownership. Browser UI isolation is not encryption against browser-profile or operating-system inspection.

One native Save dialog names the real project and distinguishes browser storage, actual private cloud and native files. A secure supported picker chooses the computer folder; otherwise browser download wording explains its location setting. Cancellation has no fallback. Save as a separate copy alone creates a new native ID; native file opening retains its identity when unused; an owned browser-ID collision opens a separate workspace copy and leaves the existing record intact. Cloud saves append a revision of the owner's existing native identity rather than creating duplicate projects; conflicting version inserts fail and leave the working project unsaved. A multi-request metadata failure remains an unconfirmed save, not an atomic transaction claim.

No provider migrations or settings were applied by this agent. Root centrally installed the exact two reviewed schema-only deltas, recorded in development/account-provisioning-receipt.json; do not replay them. Actual hosted registration, fresh sign-in OTP, profile/avatar, direct-ID cross-account authorization, Storage and the two-controlled-account same-browser matrix remain pending centrally coordinated private verification. Existing server-issued guest lease mechanics remain; no reset guarantee is inferred from fixture tests. Root confirmed the three member tables now require the existing verified-session helper and preserve authenticated owner CRUD while removing unsafe grants. This is not a real-user privacy certification. Avatar bucket exclusivity and its product-session policy remain pending.


## Verified lifecycle follow-up — candidate, not published

Root independently reviewed SQL SHA-256 `f17527a443876f59d0591b45c538214a781df411ba2d1849745da127740eb3eb` and applied it once as `20261220150424_adigunsps_session_lifecycle`. Both product-local metadata/revocation RPCs are authenticated-only; signed-out metadata is null and membership false; all three restrictive member policies remain. Do not replay. The isolated fixture tests actual role grants, matching UID/session, Auth confirmation/non-anonymous user, JWT/provider/product deadlines, mismatches and own-session revocation retaining the other A login and B.

The candidate client uses actual server identity/epoch/deadline and a durable non-credential denial marker. Supported SDK OTP installation and logout share a cross-tab lock. Logout stops refresh and clears the matching SDK session; delayed cleanup refuses a newer owner/session. Private database/storage clients capture the verified access token through the established SDK accessToken option with no persistence/refresh; no raw credential is copied into product storage. Captured product revocation cannot target a later account. Old OTP responses compare the current SDK session inside the transition lock before installing credentials.

The native foreground generation cancels hidden→shown→hidden restoration; guest session requests also check their opening identity after every await. Owner recovery remains isolated and explicit. A controlled actual Chromium/installed-SDK journey passes named device save, A→logout→B blank/no A list/import/recovery, two verified tabs, physical offline logout clearing both views and the SDK credential-key presence, reconnect/reload denial, and delayed foreground metadata requiring a new verification. Fixtures do not certify hosted privacy and send no email. The maintained browser helper is `scripts/test-native-session-lifecycle.cjs`; run against the local dev server with `ADIGUNSP_BASE_URL`, `ADIGUNSP_CHROME_PATH` and optional `ADIGUNSP_ACCOUNT_EVIDENCE`.

Frontend exact-source review, all mandatory hosted/browser checks, owner preview and actual two-real-account cloud/profile/storage acceptance remain pending. Existing release protections and approval records are unchanged.

A product-owned non-credential active-session fence is read by each private context. A successful OTP marks a transition before SDK session installation, so an earlier owner's callbacks fail even before browser event delivery. Metadata publication compares its opening fence inside the same cross-tab lock. Same-session restoration leaves the stable fence unchanged. Permanent denial and interrupted probe values cannot be reclaimed on reload. Unsaved profile fields/files are retained only in this document's UUID-keyed draft map and shown only after that owner is verified again; B cannot see A's pending name or file. No profile draft is silently uploaded. The actual Chromium journey also passes with Web Locks deliberately unavailable, exercising the exclusive IndexedDB transition-lock fallback.


### SDK credential retirement and migration follow-up

The official SDK storage adapter owns one atomic product-local envelope. Reads unwrap its payload without parsing persisted credentials; non-authoritative identity hints are extracted only from values the SDK supplies to storage writes. Actual provider Auth plus the installed session-info RPC still determine every private owner/epoch/deadline. Legacy SDK payloads remain byte-identical through a verified migration. Concurrent migration accepts only identical opaque payload bytes and identical actually verified owner/epoch, never another principal.

Logout retires the matching envelope before any fallible SDK session/refresh lookup, then invokes supported stopAutoRefresh/signOut cleanup. Old refresh writes cannot resurrect a retired session, and an older cleanup cannot remove a newer B or same-owner/new-epoch login. Denied envelopes are withheld from new SDK instances even if browser policy blocks physical removal; that failure is reported rather than claimed as successful erasure. Completely unavailable browser storage is not claimed to provide durable logout guarantees. Auth verification uses a separate memory-only, non-refreshing SDK client, so an earlier A Auth401 cannot clear shared B credentials.

Actual Chromium on the candidate advances the client clock to make its JWT nearly expired, disables networking, and verifies logout removes the SDK credential-key presence without a refresh request, blanks both tabs, and remains locked on reconnect/reload. The journey also passes delayed A Auth401 after B verification, named dirty native project/rung restoration only after fresh same-epoch foreground verification, and owner-only pending profile fields/files. Ordinary browser autosave/history is retained, but its completion no longer overwrites Unsaved changes with the misleading generic Saved locally label for explicit destinations. Existing physical-offline-new-document and separate registration/sign-in OTP acceptance assertions remain intact and pass. These controlled tests are not hosted two-account certification.

Native browser/file writers and each device-store instance also capture the verified authority generation, not merely the device namespace. Same-UID/new-epoch SDK sign-in events clear the previous view; same-owner/same-epoch refresh hints do not impersonate a new login. Hints never grant authority. A matching existing verified B receiving an unrelated SDK sign-out notification is suspended and checked against the real server, rather than losing its newer credentials. Remote product revocation runs outside the SDK transition lock and is still attempted if local cleanup fails.

### Compact account panel review — 20 December 2026

The account panel follows the owner's compact CabinLighting reference: product
heading, short sign-in guidance and a centred form, without the old in-panel
corporate banner. Existing account, project, recovery and logout handlers remain.
ROOT reviewed the actual desktop and German mobile captures. The maintained
native journey verifies mobile bounds in EN/DE/YO/PCM before running its existing
owner/session/SDK checks. All four locale bounds and the controlled native journey
passed; the full repository test suite and production-mode static build passed.
The existing explicit bounded account-release policy is retained. No canonical
privacy, hosted two-owner, Storage, profile or translation acceptance is certified.
Cached/offline policy and production account-form flags remain unchanged.

The existing serial publisher now checks the canonical public revision and exact
HTML, stylesheet, application and runtime-config bytes against its validated
artifact after deployment. Three isolated verifier tests cover matching bytes,
a stale revision and mixed assets. Live verification remains pending until that
publisher step actually succeeds; no backend configuration or feature flag changes.
