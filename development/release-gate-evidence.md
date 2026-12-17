# Independent release-gate evidence

17 December 2026. This record covers the local cinematic candidate and preserved product source. It does not claim production release, live account/data verification, native-speaker approval, a physical-device test or formal accessibility certification.

## Local files, build and frontend isolation

`development/audit-frontend-isolation.mjs` inspected all 100 product-owned frontend/script source files, resolved 137 local module references, checked the 141 emitted files/HTML resource paths, and verified 12 registry packages have locked versions/URLs and integrity values. No missing module/asset, non-registry package reference, external source symlink or cross-owned runtime import was found. The emitted runtime loads its own Supabase UMD bundle, scenes, posters, native recording/captions, font and native PLC modules. There is no required remote Brand Rules/Global/product checkout, template, movie, font or shared package.

The actual Node build passed with `NODE_OPTIONS='--require ./development/deny-build-network.cjs' node scripts/build.js`. Negative self-checks confirmed the guard rejects network access and reading another workspace repository. The guard applies to this Node build and its inherited Node subprocesses; it is not represented as a general OS sandbox against arbitrary malicious binaries. All build inputs and copied SDK content are owned by this checkout/lockfile. No other repository was deleted or altered.

Manual review of transport sites found: own `/api/account`; own lazy examples/compiler worker; a bounded map of own Help documents; own-origin service-worker caching; and optional configured hosted assistance implemented locally in `cloudflare/adigun-ai-worker.js`. A live component-bank verification script is an explicit developer check, not a build/runtime dependency. Owned URL literals are this same product's recovery URLs, its optional GitHub source/review references and ordinary company social links. External informational resources/licence attribution remain optional; company/brand views themselves are local. The UI checks denied every non-origin request: native learning and cinematic controls still worked.

## Backend implementation ownership

`development/native-backend-boundaries.json` records the exact source paths. The own product Worker dispatches `/api/account` to the own account Worker and otherwise serves own assets. The six account RPC names referenced by the client/conditional Worker flow all have local SQL definitions. The client targets schema `adigunsps`; project/profile/version operations use the current user's ID. Required configuration and migrations are local. The production publisher references this repository's `wrangler.account-preview.toml`; optional hosted assistance also has local implementation/configuration. No required service implemented only in another owned repository was identified.

The managed Supabase project is shared in other owned product configurations. Shared provider infrastructure is not itself a cross-repository dependency and does not require buying or creating exclusive infrastructure. `ACCOUNT_ADMIN_ORIGIN` is an optional CORS allowance, not a required outbound admin-service call. The optional post-release catalogue notifier is not a dependency of the product build/deploy/core runtime. This source-ownership finding does not verify current deployed credentials, bindings, migration/grant/RLS state, account service health or database contents.

## Actual independent controls and accessibility

`node development/verify-review-controls.mjs` passed 18 checks with non-origin requests blocked:

- Reduced-motion starts with a paused, muted background. Explicit Play advances the actual local movie; Pause stops it. Scene choice persists on reload.
- Preferences support keyboard opening, Tab cycling, Escape and focus return. All five local brands and both company information actions open/close and restore appropriate focus.
- The actual native browser film controls play, mute and unmute the local recording. No film autoplay occurs; closing pauses it. Native video keyboard behavior is preserved.
- The named native lesson closes on Escape, returns focus and stops its real continuous scan. Input/scan/reset actions leave the hidden Studio project title and unrelated browser storage unchanged; this limited check is not substituted for a signed-in saved-project workflow.
- Native result, Run and Reset text measured at least 4.5:1 contrast in light and dark themes. Named dialogs, compact target sizes, a keyboard focus loop and light-theme contrast were corrected during this review.
- Centre, header, dock and all footer targets were visible/hit correctly at 320×568, 390×844, 568×240, 568×320, 844×390, 640×400, 1280×800 and 1920×1080. The 640×400 case exercises 200%-equivalent reflow for a 1280×800 display; it is not claimed to be a browser-menu zoom/assistive-technology certification. Expanded substantive lessons may scroll; their close control remains visible. Emulated touch operates the actual native inputs/scan and closes the long lesson.

Agent visual inspection of the phone, short-landscape and laptop captures confirmed the entrance stays minimal, footer/controls are not cut off, and the large product identity remains distinct from controls. This is an agent review, not invented owner approval. Physical devices and a full screen-reader/conformance audit have not been performed.

`node development/verify-native-lesson.mjs` separately rechecked real hold/seal-in output, Stop/no-restart/reset, predictions, all four authored instruction sets, language/light-theme reload persistence and three viewport interactions. `tests/landing-scan.test.js` checks the real product engine, isolated fresh projects and native feedback branch semantics.

## Preserved Studio controls/data — fixture evidence and live limits

Seven selected existing browser tests passed on this candidate: native local writes/recovery commit together; actionable palette results use the latest project and cannot revive a deleted one; drawer focus enters/returns on Escape; current inspector/drawer state is exposed; layout edits do not mutate saved PLC/electrical data; all locales/themes/scaled-text layouts remain bounded; and all native application menus remain reachable. These tests run actual native UI/model/storage code with synthetic account/backend fixtures. They are useful frontend/local-storage evidence, not proof of a real authenticated provider session or production RLS.

Without an authorized account/provider response, the actual Studio shows its account requirement and makes workspace/menus inert. The new lesson does not grant a fake editable Studio session. The source also requires permanent membership for save/export/cloud/profile operations. The private Site is static and does not provision `/api/account`. However, the current public production runtime configuration and preview/default build both have `productAccount:false`: the existing UI uses direct managed Supabase password authentication, while the Worker/OTP flow is conditional. No auth flag was changed. The missing static Worker alone does not establish that current preview or production login is unavailable; real authorized sessions were not supplied or exercised.

The independent frontend, geometry, control and source-ownership work is complete. Remaining live checks are precise: use authorized non-customer test identities to verify actual sign-in/verification/recovery and guest expiry; authenticated local/cloud save, reload, reopen and export; and two-user database/storage isolation against the deployed product service. Verify deployed Worker bindings and current product RPC/schema/grant/RLS state. Do not equate green fixture tests with these live checks, require exclusive provider infrastructure, bypass authentication, change providers/keys or manufacture an approval.

## Read-only public service observation

Source confirms account GETs return before the account handler, provider call and rate limiter. An identified public client read the production root (200) and same-product-Origin `/api/account` GET (405 JSON `method-not-allowed`), matching that pure route/method guard. Initial generic-client 403 HTML responses were not application JSON and could not establish handler status. The route is present; these responses do not prove configured secrets/bindings, positive authentication or database health. `development/public-readonly-status.json` records only public status/config facts. No credential, POST, email, user creation or private data access was used.

## Actual private configuration and enabled direct-auth fallback

An owner-platform-authorized read of the actual deployed private `runtime-config.js` returned200. The redacted record in `development/private-preview-config-status.json` confirms: `productAccount:false`; URL configured/HTTPS/matches this product source; public client key configured/type publishable; no recognizable server-secret key. Neither the key nor platform authorization was printed or stored. This verifies client configuration presence, not successful login.

The enabled direct-auth fallback was audited separately in `development/direct-auth-fallback-ownership.json`: all five client tables have local SQL creation definitions, the product-schema move is local, guest-session RPC definition is local, and avatar bucket/owner-policy definitions are local. SDK Auth operations are the existing managed Supabase service accessed by this product’s locally bundled client/config, not a mandatory implementation supplied by another owned repo. Conditional Worker RPC ownership alone is not being used as proof of this active path. Current deployed policies and positive/two-user operations remain unverified without authorized sessions.

### Dedicated live-test access check

No dedicated E2E/test-account credential environment names or local credential files were present; only `.env.example` exists. Existing browser acceptance uses synthetic intercepted Supabase sessions. Repository secret and variable names-only requests each returned HTTP 403, so their existence is unknown rather than absent. See `live-test-access-status.json`. Remaining positive account/two-user tests require explicitly authorized dedicated non-admin sessions through a supported secure mechanism, or owner-executed tests with redacted outcomes. Never send passwords/tokens in chat. No connection to the owner’s private browser session is currently established. Actual preview public auth configuration is present.
