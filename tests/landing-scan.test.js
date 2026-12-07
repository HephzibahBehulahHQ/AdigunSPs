import test from 'node:test';
import assert from 'node:assert/strict';
import {createLandingScan,stepLandingScan} from '../src/landing-scan.js';

test('native scan truth table gives Stop precedence without changing the prior preview document',()=>{
 for(const Start of [false,true])for(const Stop of [false,true]){const model=createLandingScan(),before=JSON.stringify(model);const next=stepLandingScan(model,{Start,Stop});assert.equal(Boolean(next.runtime.outputs.Motor),Start&&!Stop);assert.equal(next.scans,1);assert.equal(next.runtime.scanMs,100);assert.equal(JSON.stringify(model),before)}
});
test('successive native scans reflect changed inputs, rather than a timed decorative animation',()=>{
 let model=createLandingScan();model=stepLandingScan(model,{Start:true,Stop:false});assert.equal(model.runtime.outputs.Motor,true);model=stepLandingScan(model,{Start:true,Stop:true});assert.equal(model.runtime.outputs.Motor,false);assert.equal(model.scans,2);assert.equal(model.project.rungs.length,1);
});
test('preview documents are isolated from one another and malformed input types fail closed',()=>{
 const a=createLandingScan(),b=createLandingScan();assert.notEqual(a.project.id,b.project.id);a.inputs.Start=true;assert.equal(b.inputs.Start,false);assert.throws(()=>stepLandingScan(b,{Start:1,Stop:false}),TypeError);assert.throws(()=>stepLandingScan(b,{Start:true,Stop:'false'}),TypeError);
});
