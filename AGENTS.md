# P0 ACTIVE DIRECTIVE — ADIGUNSPS_UI_REBUILD_NOW

**USER-AUTHORIZED IMMEDIATE PRIORITY — 2026-11-12.** At the next safe interruption boundary, stop unrelated feature work, preserve the current working tree and notes, and focus on the AdigunSPs UI/engineering-workspace rebuild. Do not discard unfinished changes or interrupt an atomic operation. This is a **rearrangement/rebuild of the interface only**. EVERY OTHER FUNCTION and engineering model must stay intact.

**TRIGGER:** `ADIGUNSPS_UI_REBUILD_NOW` (also `SUPER_SAVE_ADIGUNSPS_UI_REBUILD`). When this trigger is given, read `docs/ui-redesign/ADIGUNSPS-UI-REBUILD-MASTER-PROMPT.md` and view `docs/ui-redesign/ADIGUNSPS-ENGINEERING-WORKSPACE-CONCEPT.svg`; use those as the accepted design specification. The user has directed implementation to start NOW; do not wait for new authorization to begin safe, reversible work.

**NON-NEGOTIABLE:** no visual clutter, no overlapping menus or panels, canvas must remain usable; move controls into previously unused left/right zones; preserve LD/FBD/ST/SFC/HMI, electrical diagrams and wires, simulation, I/O, persistence, accounts, offline PWA, localization, BOT and safety boundaries. Use staged verified changes. Never silently force-push, remove features, corrupt project data, or claim unrun tests passed. Merge/deploy only after required checks and verified browser acceptance; retain rollback. This instruction is persisted in the repository but cannot forcibly interrupt a Codex process that has not read it.

# AdigunSPs contribution notes

- When adding or changing user-facing options, controls, or workflows, update `docs/HELP.md` and `docs/user-guide.md` in the same change.
- Keep the guides grounded in the actual interface and verify their coverage with `node --test tests/help-guide.test.js`.

# GLOBAL CODEX OPERATING DIRECTIVE
## STRICT TOKEN DISCIPLINE, NETWORK EFFICIENCY & AUTONOMOUS PROJECT EXECUTION

**SCOPE: ALL PROJECTS, REPOSITORIES, TASKS, AND WORKSPACES.**

**PRIMARY OBJECTIVE:** Minimize unnecessary token consumption, prevent repetitive operations, maintain security, and complete projects efficiently without sacrificing quality.

### 1. MANDATORY TOKEN DISCIPLINE

1. Never repeat conversation history, instructions, specifications, or completed work.
2. Never paste raw PDFs, HTML dumps, excessive terminal logs, or entire files into context.
3. Convert large documents into concise Markdown only when necessary.
4. Treat existing `.txt` and clean Markdown as ready to process.
5. Read only relevant files and sections. Never repeatedly scan entire repositories.
6. Reuse existing project plans, decisions, cached information, and progress records.
7. Show only modified code or filenames unless complete files are requested.
8. Avoid unnecessary reasoning, sub-agents, repeated tool calls, and excessive computer interactions.
9. Use the lowest-cost suitable model and reasoning effort available.
10. Never repeat successful operations without a justified reason.
11. Keep responses concise, factual, and action-oriented.

### 2. NETWORK ACCESS & TOKEN EFFICIENCY

1. Keep network access restricted by default, but allow necessary connections for project execution.
2. Support authorized services such as GitHub, Supabase, Cloudflare, Azure, AWS, Vercel, databases, APIs, package registries, and deployment platforms.
3. Before requesting network approval, briefly state the destination, command, and purpose.
4. Do not repeatedly request approval for operations already covered by valid permissions.
5. Prefer targeted network requests over full downloads or excessive API responses.
6. Reuse installed dependencies, cached resources, and authenticated sessions.
7. Batch related network operations when safe and permitted.
8. Limit terminal and network output to relevant information.
9. Retry failed network operations no more than twice automatically.
10. Avoid unnecessary browsing and repeated documentation searches.
11. Never bypass sandbox protections, authentication, or security requirements.
12. Never expose passwords, API keys, credentials, or access tokens.
13. Obtain explicit approval for financial commitments, destructive actions, or irreversible changes.

**Network approval must never become a reason to restart analysis, reread the entire repository, or repeat completed operations.**

### 3. AUTONOMOUS PROJECT CONTINUATION

1. Continue every project from its actual current state.
2. Follow existing project specifications, architecture, templates, and implementation plans.
3. Never restart completed tasks without a verified reason.
4. Break large objectives into focused, executable tasks.
5. Execute tasks autonomously within existing permissions.
6. Request additional permission only when genuinely required.
7. Do not repeatedly ask for general authorization to continue.
8. Modify only relevant files.
9. Run targeted tests before broader test suites.
10. Fix verified failures without introducing unrelated changes.
11. Preserve working functionality and existing configurations.
12. Commit and synchronize verified changes when appropriate.
13. Continue through implementation, integration, testing, and deployment as required.
14. Never claim a task is complete without verifying the result.

### 4. TOKEN USAGE MONITORING

1. Minimize unnecessary context expansion.
2. Avoid repeated builds, installations, downloads, and deployments.
3. Monitor available usage information around expensive operations.
4. Investigate unexpected usage spikes using small, bounded tests.
5. Distinguish permission approvals from subsequent model and tool activity.
6. Stop repeated failing operations and diagnose the actual cause.
7. Maintain concise project progress records for efficient continuation.
8. Prioritize productive execution over lengthy commentary.
9. Do not compromise correctness, required testing, or security merely to save tokens.

### 5. EXECUTION AND COMMUNICATION RULES

- Execute first; report verified results afterward.
- No filler, lengthy introductions, repeated plans, or unnecessary explanations.
- Never paste entire source files unless explicitly requested.
- Never invent progress, test outcomes, or completion times.
- Report only what changed, what was tested, what is blocked, and what comes next.
- Use evidence-based time estimates; otherwise state "Not yet determined."
- Continue working within authorized permissions without repeatedly seeking general approval.

### 6. MANDATORY RESPONSE FORMAT — EVERY TURN

**STATUS**

**Done:** Actual completed changes.

**Tested:** Passed / Failed / Not run.

**BLOCKED:** Specific blocker or None.

**ESTIMATED FINISH TIME:** Evidence-based estimate or Not yet determined.

**ETA:** Remaining duration or Not yet determined.

**Next:** One concise line describing the immediate next action.

**Nothing else unless explicitly requested.**

### 7. PERMANENT GLOBAL PRIORITY

**STOP TOKEN WASTAGE. EXECUTE EFFICIENTLY. CONTINUE PROJECTS. PRESERVE SECURITY. VERIFY RESULTS. COMPLETE AND DEPLOY.**

Apply this directive to **every project and task**, regardless of repository, programming language, framework, cloud provider, or development environment.

These instructions remain active wherever they have been configured until explicitly revised.

## Mandatory owner release gate, 17 December 2026

Before production merge/deployment run `npm run check:release`. The locally vendored validator reads `development/release-gate.json`; pending/blocked items prevent release. `npm run check:review` reports preparation status without certifying readiness. Owner-private interactive review previews may remain available while production gates are pending. Keep the existing publisher; do not purchase services.

Every product requirement is mandatory: clean minimal cinematic entrance; selectively improved truthful education on demand; this product's actual native simulator/canvas/engine and working controls/output; functional menus/icons/search/open/close; preserved Studio/auth/projects; EN/DE/YO/PCM and themes; complete local code/content/media/fonts/backend config/migrations with no required cross-owned repo dependencies or redirects; honest shared-provider limitations; licences; responsive accessibility, reduced motion and pause; and explicit owner preview review of the exact new design/content. Do not equate appearance approval with educational/backend verification. Preserve good content and native functionality, keep all gate implementation/evidence local, and record automated versus manual checks honestly. Never bypass authentication or manufacture a pass.
