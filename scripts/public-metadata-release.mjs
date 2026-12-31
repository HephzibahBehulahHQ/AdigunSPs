// Exact authorization for the public search and Chrome install assets.
import { execFileSync } from "node:child_process";
import { inspectReleaseGate, requiredGates } from "./product-release-gate.mjs";

export const publicMetadataRecordPath = "development/public-metadata-release.json";
export const publicMetadataSourceFiles = [
  "_headers",
  "app-icon-192.png",
  "app-icon-512.png",
  "index.html",
  "manifest.de.webmanifest",
  "manifest.pcm.webmanifest",
  "manifest.webmanifest",
  "manifest.yo.webmanifest",
  "robots.txt",
  "scripts/build.js",
  "sitemap.xml"
];
export const publicMetadataChangePaths = [
  "_headers",
  "app-icon-192.png",
  "app-icon-512.png",
  "index.html",
  "manifest.de.webmanifest",
  "manifest.pcm.webmanifest",
  "manifest.webmanifest",
  "manifest.yo.webmanifest",
  "robots.txt",
  "scripts/build.js",
  "sitemap.xml"
];
export const publicMetadataEvidencePaths = [
  "development/public-metadata-release.json",
  "scripts/owner-authorized-release.mjs",
  "scripts/public-metadata-release.mjs",
  "tests/public-metadata-release.test.mjs"
].sort();
export const trustedPublicMetadataLineage = Object.freeze({
  "product": "AdigunSPs",
  "repository": "HephzibahBehulahHQ/AdigunSPs",
  "authorization": "owner-requested-google-index-and-chrome-install-2026-12-30",
  "scope": "public-homepage-search-and-chrome-install",
  "ownerInstruction": "finish all",
  "baseCommit": "986c37cde1f3b9763970d177468c8d071d48e8f2",
  "sourceFiles": [
    "_headers",
    "app-icon-192.png",
    "app-icon-512.png",
    "index.html",
    "manifest.de.webmanifest",
    "manifest.pcm.webmanifest",
    "manifest.webmanifest",
    "manifest.yo.webmanifest",
    "robots.txt",
    "scripts/build.js",
    "sitemap.xml"
  ]
});
const same=(left,right)=>JSON.stringify([...left].sort())===JSON.stringify([...right].sort());
const git=(root,args)=>execFileSync("git",args,{cwd:root,encoding:"utf8",maxBuffer:16*1024*1024}).trim();

export function inspectPublicMetadataRelease(record,gate,{root=process.cwd(),lineage=trustedPublicMetadataLineage}={}){
 const errors=[];
 const pending=[...inspectReleaseGate(gate,{root}).pending].sort();
 try{
  if(record?.schemaVersion!==1||record.kind!=="adigunsps-public-search-chrome-install-release-2026-12-31")errors.push("Wrong public metadata record kind");
  for(const key of ["product","repository","authorization","scope","ownerInstruction","baseCommit"])if(record?.[key]!==lineage[key])errors.push("Public metadata lineage mismatch: "+key);
  if(gate?.product!==lineage.product)errors.push("Public metadata product does not match canonical gate");
  if(!Array.isArray(record?.sourceFiles)||!same(record.sourceFiles,lineage.sourceFiles))errors.push("Public metadata source file list changed");
  const expected=[...new Set([...publicMetadataChangePaths,...publicMetadataEvidencePaths])].sort();
  if(!Array.isArray(record?.changedPaths)||!same(record.changedPaths,expected))errors.push("Public metadata changed path list changed");
  const actual=git(root,["diff","--name-only","--no-renames",lineage.baseCommit,"HEAD"]).split("\n").filter(Boolean).sort();
  if(!same(actual,record?.changedPaths??[]))errors.push("Actual changes differ from exact public metadata scope");
  if(!same(Object.keys(record?.sourceBlobs??{}),lineage.sourceFiles))errors.push("Public metadata blob inventory changed");
  for(const path of lineage.sourceFiles){
   const current=git(root,["rev-parse","HEAD:"+path]);
   if(!/^[a-f0-9]{40}$/.test(record.sourceBlobs?.[path]??"")||current!==record.sourceBlobs[path])errors.push("Reviewed public metadata changed: "+path);
  }
  if(!same(pending,[...requiredGates].sort())||!same(record?.pendingCanonicalGates??[],pending)||record?.canonicalReleaseGatePassed!==false||record?.allOriginalRequiredCIStillRequired!==true)errors.push("Product gates must remain pending and unchanged");
 }catch(error){errors.push(error.message);}
 return {product:lineage.product,scopedPublicMetadataAllowed:errors.length===0,canonicalReleaseGatePassed:false,pendingCanonicalGates:pending,errors,limit:"Only pinned public search and Chrome install metadata is authorized; full product, account, privacy and backend gates remain unverified."};
}
