// A single owner-authorized scoped release; normal validator remains strict.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {inspectReleaseGate} from './product-release-gate.mjs';
const gate=JSON.parse(readFileSync('development/release-gate.json'));
const result=inspectReleaseGate(gate);
const record=JSON.parse(readFileSync('development/owner-authorized-release.json'));
const hash=createHash('sha256');
for(const path of record.files){if(path.startsWith('/')||path.split('/').includes('..'))throw Error('Nonlocal release file');hash.update(path+'\0');hash.update(readFileSync(path));}
const pending=[...result.pending].sort();
const allowed=result.errors.length===0&&record.product==='AdigunSPs'&&record.authorization==='explicit-owner-release-2026-12-17'&&record.sourceDigest===hash.digest('hex')&&JSON.stringify(pending)===JSON.stringify([...record.acceptedPendingGates].sort());
console.log(JSON.stringify({scopedOwnerReleaseAllowed:allowed,pendingEvidenceStillUnverified:pending,normalReleaseGatePassed:result.releaseAllowed,scope:'Exact local source manifest only; not auth/privacy certification'}));
if(!allowed)process.exitCode=1;
