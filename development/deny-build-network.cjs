// Verification guard for this product's Node build, not a general OS sandbox.
const fs=require('node:fs'),path=require('node:path'),{fileURLToPath}=require('node:url');
const root=path.resolve(__dirname,'..');
function guardFile(value){if(typeof value!=='string'&&!(value instanceof URL))return;const p=path.resolve(value instanceof URL?fileURLToPath(value):value);if(p.startsWith('/workspace/')&&p!==root&&!p.startsWith(root+path.sep)){const e=new Error('Other workspace repository access denied during isolation build');e.code='E_PRODUCT_ISOLATION';throw e;}}
for(const name of ['readFileSync','readdirSync','statSync','lstatSync']){const original=fs[name];fs[name]=function(p,...args){guardFile(p);return original.call(this,p,...args);};}
for(const name of ['readFile','readdir','stat','lstat','cp']){const original=fs.promises[name];fs.promises[name]=function(p,...args){guardFile(p);if(name==='cp')guardFile(args[0]);return original.call(this,p,...args);};}
function deny(){const e=new Error('Network disabled during product isolation build');e.code='E_PRODUCT_NETWORK_DENIED';throw e;}
for(const module of ['node:http','node:https'])for(const name of ['request','get'])require(module)[name]=deny;
const net=require('node:net');net.connect=net.createConnection=deny;net.Socket.prototype.connect=deny;require('node:tls').connect=deny;globalThis.fetch=deny;
require('node:module').syncBuiltinESMExports();
