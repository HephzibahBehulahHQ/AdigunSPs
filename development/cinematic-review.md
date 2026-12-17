# Cinematic candidate

Review URL query: `?cinema=1`. This is an additive entry option; the current production default and native Studio remain available.

All landing code, scenes, posters, native film, captions and Rajdhani font are vendored here. The native Studio and scan study run this repository's engine. Brand/company icons render local information; no owned repository is loaded or redirected to provide them. Ordinary public social references and required Commons/font licence links are informational.

Isolation verification blocks all non-origin requests before entering Studio and running the native Start/Stop lesson. The existing Studio requires real account/guest authorization for editing and save actions. The static private preview does not provision `/api/account`, but current production and preview/default configurations use direct managed Supabase password auth (`productAccount:false`); Worker/OTP auth is conditional. No auth flag is changed and no credentials were supplied/tested, so positive account-backed actions remain unverified rather than asserted unavailable. Native project/guest/account restrictions are preserved.

Source attribution and checksums: `assets/cinema/provenance.json`; font licence: `assets/fonts/Rajdhani-OFL.txt`.

## Existing backend isolation inspection

`docs/supabase-integration.md` identifies `fqcbfnktdvqojyezxeis` as the dedicated AdigunSPs managed project, separate from VoltPro. `src/supabase-client.js` pins and guards this project; product SQL migrations, email templates, account Worker and product Worker are all versioned in this repository. `wrangler.account-preview.toml` binds this repository’s assets and account Worker. `ACCOUNT_ADMIN_ORIGIN` permits an optional administrative origin; the Worker does not fetch another owned repository or depend on that site. The remaining-product source inventory also finds this same managed project in several other product clients; therefore the old “dedicated” wording is not evidence of product-exclusive infrastructure. Schema, credential and deployment lifecycle separation requires a product-specific backend review. No provider account inventory was queried. Live authenticated save/reopen was not exercised.

Feature checks: static build and full npm test passed; `node development/verify-cinematic.mjs` verifies external-origin blocking, native Motor ON/OFF scans, all four interface languages, local brand information, keyboard dismissal and 390×844, 568×320, 1280×720 viewport bounds. Secondary Studio SVG/CSS glyph remains visible after a Yoruba language switch.
