import test from 'node:test';
import assert from 'node:assert/strict';
import {versionLocalAsset,versionHtmlAssets,versionModuleAssets} from '../scripts/version-public-assets.js';
const v='0123456789abcdef0123';
test('native entry, CSS, relative imports, workers and offline precache share the same content version',()=>{
 assert.equal(versionHtmlAssets('<script src="src/app.js"></script><link href="product-shell.css">',v),`<script src="src/app.js?v=${v}"></script><link href="product-shell.css?v=${v}">`);
 const a=versionModuleAssets('import {ui} from "./locale-ui.js"; new URL("./worker.js", import.meta.url);',v),b=versionModuleAssets('export {ui} from "./locale-ui.js";',v);
 assert.ok(a.includes(`./locale-ui.js?v=${v}`));assert.ok(b.includes(`./locale-ui.js?v=${v}`));assert.ok(a.includes(`./worker.js?v=${v}`));
 assert.ok(versionModuleAssets('const SHELL=["./src/app.js","./product-shell.css"];',v).includes(`./src/app.js?v=${v}`));
});
test('URLs retain relative base paths and existing query/fragment semantics',()=>{
 assert.equal(versionLocalAsset('../engine.js?mode=bounded#module',v),`../engine.js?mode=bounded&v=${v}#module`);
 assert.equal(versionLocalAsset('./engine.js','abcdefabcdefabcdefab'), './engine.js?v=abcdefabcdefabcdefab');
});
test('external, API, data, project JSON and document references remain unchanged',()=>{
 for(const x of ['https://outside.test/a.js','//outside.test/a.css','data:text/css,body{}','#studio','./api/state.js','./project.adigun.json','./guide.md','./photo.jpg'])assert.equal(versionLocalAsset(x,v),x);
 assert.throws(()=>versionLocalAsset('./a.js','untrusted version'),TypeError);
});
