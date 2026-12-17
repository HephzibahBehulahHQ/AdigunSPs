# Opt-in live member isolation test

This runner is **prepared, not live-certified**. Ordinary Playwright tests mock account responses. This separate runner uses the locally served candidate's actual enabled direct-Supabase SDK/account service and real member sessions: no session injection, backend mocks, screenshots, traces, email output, credential output or uploaded artifacts. It does not claim complete Studio UI or guest/storage/privacy certification.

Use two existing, explicitly dedicated, authorized non-admin product test accounts, with no private documents. Do not supply owner/admin credentials, server/service-role keys, or passwords/tokens in chat. An owner/operator can place credentials in the repository's Actions secrets through GitHub Settings → Secrets and variables → Actions. Names only:

- `SPS_E2E_MEMBER_A_EMAIL`
- `SPS_E2E_MEMBER_A_PASSWORD`
- `SPS_E2E_MEMBER_B_EMAIL`
- `SPS_E2E_MEMBER_B_PASSWORD`

The manual workflow is currently only on draft PR476, so a GitHub **Run workflow** button is not promised or available merely from this branch. GitHub workflow dispatch requires the workflow to exist on the default branch; it must first be reviewed and legitimately merged under the normal gates. Do not merge this product design or bypass gates to obtain the button. Once that prerequisite is satisfied, select **Manual live member checks (privacy requires two accounts)** and check its explicit authorization checkbox. Before merge, use the local runner below. There is no push/scheduled trigger. Missing credentials exit **2 / blocked**, never a passing certification. Do not turn on debug logging. This preparation does not create accounts, send emails, alter provider settings or authorize a live run with unrelated credentials.

For local execution, load those four environment variables using a trusted secret manager or hidden terminal input (never command-line values/history). Build and serve `dist` on loopback port4300, then set `SPS_E2E_LIVE_AUTHORIZED=dedicated-member-accounts-only` and run `node scripts/live-e2e/member-isolation.mjs`. `SPS_E2E_BASE_URL` accepts loopback only. No account data is written to a report file. The ephemeral browser context is closed.

The runner signs A in through the product account service, creates a fresh `SPS-LIVE-E2E-<random UUID>` native `defaultProject`, saves/reopens the exact payload, signs B in, and checks that B cannot select project/version rows or update that exact A project ID using RLS directly. It then signs out, checks null-member restrictions and unauthenticated exact-ID denial. It never enumerates unrelated projects. Cleanup signs A in again, validates that exact ID/owner/random title, deletes only that test project, and checks its versions cascade away. If cleanup fails, the result fails: the owner should inspect only newly created `SPS-LIVE-E2E-` records in dedicated A's account and remove that exact run's record. No broad delete or admin cleanup is attempted. Abrupt process termination can leave the isolated test record; review A's dedicated test account after an interrupted run.

Separate remaining gates: native Studio button-level save/reopen/export interactions; private avatar storage isolation; anonymous *guest* sessions and expiry/upgrade require explicit additional authorization and suitable dedicated roles/time windows. Logged-out rejection is not an anonymous guest-expiry test. No guest account is created by this runner. Positive results are scoped to this candidate/configuration/run, not to all deployments or shared-provider tenants.

If the owner prefers not to provide test credentials to automation, they can execute the same checks privately and report redacted outcomes. An agent cannot access the owner's in-app browser session without a real supported connected session.

## One-account mode

Choose `single-member` in the manual workflow (or set `SPS_E2E_MODE=single-member` locally). Only A email/password secrets are required. The account must still be explicitly authorized for test writes and non-admin; merely saying an account exists supplies no session or credentials. Prefer dedicated test credentials configured securely in Actions secrets, never chat. Single mode verifies A sign-in, a fresh native project save/reopen, logged-out rejection and exact-record cleanup. It does not create an anonymous guest account. A successful scoped result explicitly reports `crossUserPrivacy: unverified` and `releasePrivacyGateCleared: false`. Neither incognito nor logged-out access substitutes for a second authenticated member.

`two-member` requires both distinct accounts and all four secrets; missing B or duplicate credentials cannot pass. All results remain scoped and do not automatically clear release/privacy gates. No live execution was performed while preparing either mode.

## Runnable local procedure before merge

Use the existing checked-out candidate branch with Node22 or later. No default-branch workflow or product deployment is needed. In a trusted Bash terminal on that machine:

```bash
npm ci
npx playwright install chromium
npm run build
python3 -m http.server 4300 --bind 127.0.0.1 --directory dist
```

Keep that loopback server running. In a second trusted Bash terminal in the same repository, enter the already authorized dedicated non-admin test account privately. `read -s` hides values; variable names alone appear in shell history. Do not paste credentials into chat or shell command arguments.

```bash
read -r -s -p 'Dedicated A email: ' SPS_E2E_MEMBER_A_EMAIL; echo
read -r -s -p 'Dedicated A password: ' SPS_E2E_MEMBER_A_PASSWORD; echo
export SPS_E2E_MEMBER_A_EMAIL SPS_E2E_MEMBER_A_PASSWORD
export SPS_E2E_MODE=single-member
export SPS_E2E_LIVE_AUTHORIZED=dedicated-member-accounts-only
node scripts/live-e2e/member-isolation.mjs
unset SPS_E2E_MEMBER_A_EMAIL SPS_E2E_MEMBER_A_PASSWORD SPS_E2E_LIVE_AUTHORIZED SPS_E2E_MODE
```

For the separately authorized two-member test, privately read/export B variables in the same way, set `SPS_E2E_MODE=two-member`, and run the same command; unset B variables afterwards too. Do not reuse A as B. Stop the loopback server after testing. The runner must have real network access to the configured managed Auth/database service; missing browsers, network/configuration or credentials fail/block rather than certify. If an operator cannot safely install/run the local candidate, the live tests remain pending. No credential-bearing artifacts should be retained.
