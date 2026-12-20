import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const origin='https://adigunsps.hephzibahbehulah.com';
const assets=[['index.html','/'],['styles.css','/styles.css'],['src/app.js','/src/app.js'],['runtime-config.js','/runtime-config.js']];
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
async function productionBytes(url){
 const response=await fetch(url,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(10000)});
 assert.equal(response.status,200,`HTTP ${response.status} for ${url.pathname}`);
 return new Uint8Array(await response.arrayBuffer());
}
export async function verifyServedRelease({artifactDir='dist',expectedSHA,fetchBytes=productionBytes}){
 assert.match(expectedSHA??'',/^[a-f0-9]{40}$/,'A complete expected release SHA is required');
 const url=path=>{const target=new URL(path,origin);target.searchParams.set('release',expectedSHA);return target;};
 const served=new TextDecoder().decode(await fetchBytes(url('/release-sha.txt'))).trim();
 assert.equal(served,expectedSHA,'Public site serves a different source revision');
 await Promise.all(assets.map(async([file,path])=>{
  const [expected,actual]=await Promise.all([readFile(resolve(artifactDir,file)),fetchBytes(url(path))]);
  assert.equal(digest(actual),digest(expected),`Served ${path} differs from the validated build`);
 }));
 return {source:served,assets:assets.length};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 let verified=false;
 for(let attempt=0;attempt<3;attempt++){
  try{const result=await verifyServedRelease({expectedSHA:process.env.GITHUB_SHA});console.log(`Verified served SPs revision ${result.source} and ${result.assets} validated assets.`);verified=true;break;}
  catch(error){console.error(`Production verification attempt ${attempt+1}: ${error.message}`);if(attempt<2)await new Promise(resolve=>setTimeout(resolve,3000));}
 }
 if(!verified)process.exitCode=1;
}
