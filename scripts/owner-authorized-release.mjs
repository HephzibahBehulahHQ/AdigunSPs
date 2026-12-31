// Exact-source product-local exception. Canonical gates and pending privacy evidence stay intact.
import {readFileSync,realpathSync,statSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {resolve,relative,isAbsolute} from 'node:path';
import {pathToFileURL} from 'node:url';
import {inspectReleaseGate} from './product-release-gate.mjs';
import {inspectPublicMetadataRelease,publicMetadataRecordPath} from './public-metadata-release.mjs';
const receipt='development/owner-authorized-release.json';
const legacyDigest='71a57e044a933664f06d1501bb8fe2238f3689d8118cb6780f4c4853af271eab';
export function inspectOwnerAuthorizedRelease(record,gate,{root=process.cwd()}={}){
 const result=inspectReleaseGate(gate,{root}),pending=[...result.pending].sort();let allowed=false;
 try{
  const git=(...args)=>execFileSync('git',['-C',root,...args],{maxBuffer:32*1024*1024});
  const expected=git('ls-files','-z').toString().split('\0').filter(path=>path&&path!==receipt).sort();
  if(!Array.isArray(record.files)||new Set(record.files).size!==record.files.length||JSON.stringify([...record.files].sort())!==JSON.stringify(expected))throw Error('Full tracked source manifest required');
  const hash=createHash('sha256');for(const path of record.files){if(typeof path!=='string'||isAbsolute(path)||path.split(/[\\/]/).includes('..'))throw Error('Nonlocal path');const target=realpathSync(resolve(root,path)),rel=relative(realpathSync(root),target);if(isAbsolute(rel)||rel.startsWith('..')||!statSync(target).isFile())throw Error('Nonlocal file');hash.update(path+'\0');hash.update(readFileSync(target));}
  const sourceDigest=hash.digest('hex');
  const legacy=record.authorization==='explicit-owner-release-2026-12-17'&&record.sourceDigest===legacyDigest&&sourceDigest===legacyDigest;
  let fresh=false;
  if(record.authorization==='explicit-owner-progressive-account-release-2026-12-20'&&record.scope==='account-device-ownership'&&record.ownerInstruction==='every one should deploy and merge ans make live'&&record.reviewedBy==='/root'&&/^\d{4}-\d{2}-\d{2}T/.test(record.reviewedAt||'')&&/^[a-f0-9]{40}$/.test(record.reviewedSourceCommit||'')){
   const reviewed=git('ls-tree','-r','--name-only',record.reviewedSourceCommit).toString().trim().split('\n').filter(path=>path&&path!==receipt).sort();
   if(JSON.stringify(reviewed)!==JSON.stringify(expected))throw Error('Review source inventory differs');
   const reviewHash=createHash('sha256');for(const path of record.files){reviewHash.update(path+'\0');reviewHash.update(git('show',record.reviewedSourceCommit+':'+path));}
   fresh=reviewHash.digest('hex')===sourceDigest;
  }
  allowed=result.errors.length===0&&record.product==='AdigunSPs'&&gate.product==='AdigunSPs'&&(legacy||fresh)&&record.sourceDigest===sourceDigest&&JSON.stringify(pending)===JSON.stringify([...record.acceptedPendingGates].sort());
 }catch{allowed=false;}
 let metadataAllowed=false;
 try{const metadata=JSON.parse(readFileSync(resolve(root,publicMetadataRecordPath),'utf8'));metadataAllowed=inspectPublicMetadataRelease(metadata,gate,{root}).scopedPublicMetadataAllowed;}catch{metadataAllowed=false;}
 return {scopedOwnerReleaseAllowed:allowed||metadataAllowed,ownerApprovedSourceAllowed:allowed,publicMetadataSourceAuthorized:metadataAllowed,normalReleaseGatePassed:result.releaseAllowed,pendingEvidenceStillUnverified:pending,scope:metadataAllowed?'Exact public search and Chrome install metadata only; full product/account/privacy gates remain unverified':'Exact reviewed bounded account/native-saving source only; no hosted privacy/profile or translation certification'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){try{const result=inspectOwnerAuthorizedRelease(JSON.parse(readFileSync(receipt)),JSON.parse(readFileSync('development/release-gate.json')));console.log(JSON.stringify(result,null,2));if(!result.scopedOwnerReleaseAllowed)process.exitCode=1;}catch(error){console.error(error.message);process.exitCode=1;}}
