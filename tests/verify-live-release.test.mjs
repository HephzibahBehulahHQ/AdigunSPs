import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {verifyServedRelease} from '../scripts/verify-live-release.mjs';
async function fixture(run){
 const dir=await mkdtemp(join(tmpdir(),'sps-served-release-'));const sha='a'.repeat(40);
 try{
  await mkdir(join(dir,'src'));
  const bytes=new Map([['/release-sha.txt',Buffer.from(sha+'\n')]]);
  for(const [file,path] of [['index.html','/'],['styles.css','/styles.css'],['src/app.js','/src/app.js'],['runtime-config.js','/runtime-config.js']]){const data=Buffer.from('validated '+file);await writeFile(join(dir,file),data);bytes.set(path,data);}
  await run({artifactDir:dir,expectedSHA:sha,fetchBytes:async url=>bytes.get(url.pathname)},bytes);
 }finally{await rm(dir,{recursive:true,force:true});}
}
test('matches the served source and exact validated public bytes',()=>fixture(async options=>{
 assert.deepEqual(await verifyServedRelease(options),{source:'a'.repeat(40),assets:4});
}));
test('rejects a stale public revision',()=>fixture(async(options,bytes)=>{
 bytes.set('/release-sha.txt',Buffer.from('b'.repeat(40)));
 await assert.rejects(verifyServedRelease(options),/different source revision/);
}));
test('rejects mixed or stale assets even when the revision marker matches',()=>fixture(async(options,bytes)=>{
 bytes.set('/styles.css',Buffer.from('older stylesheet'));
 await assert.rejects(verifyServedRelease(options),/differs from the validated build/);
}));
