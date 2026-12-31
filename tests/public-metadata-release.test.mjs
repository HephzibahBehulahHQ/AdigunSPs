import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { requiredGates } from "../scripts/product-release-gate.mjs";
import { inspectPublicMetadataRelease, publicMetadataChangePaths, publicMetadataEvidencePaths, publicMetadataRecordPath, publicMetadataSourceFiles, trustedPublicMetadataLineage } from "../scripts/public-metadata-release.mjs";

test("exact public metadata source is allowed without passing canonical gates", () => {
  const root = mkdtempSync(join(tmpdir(), "adigunsps-public-metadata-"));
  const git = (args) => execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: "pipe" }).trim();
  const write = (path, data) => { mkdirSync(dirname(resolve(root, path)), { recursive: true }); writeFileSync(resolve(root, path), data); };
  try {
    execFileSync("git", ["init", "--quiet", root], { stdio: "pipe" });
    git(["config", "user.name", "Metadata fixture"]); git(["config", "user.email", "metadata-fixture@example.invalid"]);
    write("development/release-gate.json", JSON.stringify({ schemaVersion: 1, product: "AdigunSPs", gates: requiredGates.map((id) => ({ id, status: "pending", verification: "mixed", note: "Pending product evidence" })) }));
    for (const path of publicMetadataSourceFiles) write(path, "baseline: " + path + "\n");
    git(["add", "-A"]); git(["commit", "-qm", "base"]);
    const baseCommit = git(["rev-parse", "HEAD"]);
    for (const path of publicMetadataChangePaths) write(path, "reviewed: " + path + "\n");
    git(["add", "-A"]); git(["commit", "-qm", "review public metadata"]);
    const sourceBlobs = Object.fromEntries(publicMetadataSourceFiles.map((path) => [path, git(["rev-parse", "HEAD:" + path])]));
    const lineage = { ...trustedPublicMetadataLineage, baseCommit };
    const changedPaths = [...new Set([...publicMetadataChangePaths, ...publicMetadataEvidencePaths])].sort();
    const record = { schemaVersion: 1, kind: "adigunsps-public-search-chrome-install-release-2026-12-31", product: lineage.product, repository: lineage.repository, authorization: lineage.authorization, scope: lineage.scope, ownerInstruction: lineage.ownerInstruction, baseCommit, sourceFiles: publicMetadataSourceFiles, sourceBlobs, changedPaths, canonicalReleaseGatePassed: false, pendingCanonicalGates: [...requiredGates].sort(), allOriginalRequiredCIStillRequired: true };
    for (const path of publicMetadataEvidencePaths) write(path, path === publicMetadataRecordPath ? JSON.stringify(record) : "scope evidence\n");
    git(["add", "-A"]); git(["commit", "-qm", "bind exact public metadata source"]);
    const gate = JSON.parse(readFileSync(resolve(root, "development/release-gate.json"), "utf8"));
    const result = inspectPublicMetadataRelease(record, gate, { root, lineage });
    assert.equal(result.scopedPublicMetadataAllowed, true);
    assert.equal(result.canonicalReleaseGatePassed, false);
    assert.equal(result.pendingCanonicalGates.length, requiredGates.length);
    write("index.html", "tampered public metadata\n"); git(["add", "index.html"]); git(["commit", "-qm", "tamper"]);
    assert.equal(inspectPublicMetadataRelease(record, gate, { root, lineage }).scopedPublicMetadataAllowed, false);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test("static build publishes both crawler files", () => {
  const source = readFileSync(new URL("../scripts/build.js", import.meta.url), "utf8");
  assert.match(source, /"robots\.txt"/);
  assert.match(source, /"sitemap\.xml"/);
});
