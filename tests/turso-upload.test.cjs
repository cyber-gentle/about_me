'use strict';
const {test}=require('node:test');const assert=require('node:assert/strict');const {createUploadHandler}=require('../migration/turso/upload-http.cjs');
function res(){return {headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},json(v){this.body=v;return this}}}
async function call(h,body={},method='POST'){const r=res();await h({method,body,headers:{}},r);return r}
test('upload tokens require enabled backend and verified admin',async()=>{
 let issued=0;let handler=createUploadHandler({isEnabled:()=>false,authorize:async()=>{issued++},handler:async()=>{issued++}});assert.equal((await call(handler)).code,503);assert.equal(issued,0);
 handler=createUploadHandler({isEnabled:()=>true,authorize:async()=>{throw Error('no')},handler:async()=>{issued++}});assert.equal((await call(handler)).code,401);assert.equal(issued,0);
});
test('upload token is limited to allowed names, types, size and lifetime',async()=>{
 let opts;const handler=createUploadHandler({isEnabled:()=>true,authorize:async()=>{},handler:async config=>{opts=await config.onBeforeGenerateToken(config.body.pathname);return {clientToken:'example'}}});
 let r=await call(handler,{pathname:'11111111-1111-4111-8111-111111111111.pdf'});assert.equal(r.code,200);assert.equal(opts.maximumSizeInBytes,10485760);assert.ok(opts.allowedContentTypes.includes('application/pdf'));assert.equal(opts.allowOverwrite,false);assert.ok(opts.validUntil>Date.now());
 r=await call(handler,{pathname:'../../private.exe'});assert.equal(r.code,400);
});
