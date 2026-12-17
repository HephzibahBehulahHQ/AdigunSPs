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
test('native seal-in branch retains Motor after Start release, stops with Stop, and does not restart on Stop release',()=>{
 let model=createLandingScan('latch');const before=JSON.stringify(model.project);
 for(const [Start,Stop,expected]of [[false,false,false],[true,false,true],[false,false,true],[false,true,false],[false,false,false],[true,true,false]]){model=stepLandingScan(model,{Start,Stop});assert.equal(Boolean(model.runtime.outputs.Motor),expected);}
 assert.equal(model.scans,6);assert.equal(JSON.stringify(model.project),before);assert.equal(model.project.rungs[0].branches.length,2);
 const reset=createLandingScan('latch');assert.equal(Boolean(reset.runtime.outputs?.Motor),false);assert.equal(reset.scans,0);assert.notEqual(model.project.id,reset.project.id);
});
test('hold-to-run remains separate from the seal-in lesson and invalid lesson modes are rejected',()=>{
 let hold=createLandingScan('hold');hold=stepLandingScan(hold,{Start:true,Stop:false});hold=stepLandingScan(hold,{Start:false,Stop:false});assert.equal(hold.runtime.outputs.Motor,false);assert.equal(hold.project.rungs[0].branches.length,1);assert.throws(()=>createLandingScan('decorative'),TypeError);
});
