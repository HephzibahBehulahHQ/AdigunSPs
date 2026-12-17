# Native educational lesson review evidence

17 December 2026. Cinematic appearance was approved by the owner; the educational revision is a new candidate awaiting content review.

The learning view uses `createLandingScan` and the product’s actual `scan` from `src/engine.js`. The existing hold-to-run rung is preserved. The seal-in lesson adds a real second native branch (`Motor NO` then `Stop NC`), rather than generating a timed or predetermined result. Both examples own fresh isolated projects. No native engineering model, account code or user Studio document is replaced.

Actual checked outcomes: latch Start 1 / Stop 0 → Motor ON; release Start → remains ON; press Stop → OFF; release Stop while Start 0 → stays OFF; Start 1 / Stop 1 → OFF. Hold-to-run instead turns OFF on Start release. Reset clears only the lesson. Input changes wait for an explicit scan; output reports sampled input values from the actual completed scan. Predictions are compared with the native output, not used to determine it.

Instructions include task, I/O addresses, logical NC behavior, steps, expected outcomes and the Boolean/100 ms simulation boundary in EN/DE/YO/PCM. The cinematic entrance retains its minimal content. Substantial learning and the preserved product guide are on demand. This is not hardware operation or a certified emergency-stop circuit.

Checks:

- `node --test tests/landing-scan.test.js`: native truth table, Stop precedence, immutable prior model, fresh isolated projects, native latch retention/Stop/no-restart/reset and retained hold-to-run.
- `node development/verify-native-lesson.mjs`: real native outcomes, prediction/reset controls, all four authored instruction sets, language/light-theme reload persistence, task steps, three viewport interactions and no script errors with every external origin blocked.
- `node development/verify-cinematic.mjs`: original native study, four languages, local brand information, keyboard dismissal and bounded entrance controls remain working.
- `node --test tests/product-release-gate.test.mjs`: pending evidence blocks production release; local records/reviewer fields required; symlink/external evidence rejected. The gate does not certify subjective or service claims.

Limits: authored language text has not received a new native-speaker review. The static owner-private preview does not provision `/api/account`; current production and preview use direct Supabase password auth (`productAccount:false`), so this omission alone does not prove login unavailable. Authorized live sessions were not supplied. Live authenticated editing, save/reopen, cross-user privacy and deployed backend state remain unverified. Shared infrastructure itself is not a failure or an exclusivity requirement. No authentication is bypassed. Production release remains blocked pending required evidence and review of this new content.
