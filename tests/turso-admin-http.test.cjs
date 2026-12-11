'use strict';
const {test}=require('node:test');const assert=require('node:assert/strict');const {createAdminHandler}=require('../migration/turso/admin-http.cjs');
function res(){return {headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},json(v){this.body=v;return this}}}
async function call(h,method,body){let r=res();await h({method,body,headers:{}},r);return r}
test('admin route fails closed before authorization or database access',async()=>{
 let calls=0;let h=createAdminHandler({isEnabled:()=>false,authorize:async()=>{calls++},getDb:()=>{calls++}});let r=await call(h,'POST',{});assert.equal(r.code,503);assert.equal(calls,0);
 h=createAdminHandler({isEnabled:()=>true,authorize:async()=>{throw new Error('secret')},getDb:()=>{calls++}});r=await call(h,'POST',{});assert.equal(r.code,401);assert.equal(calls,0);assert.ok(!JSON.stringify(r.body).includes('secret'));assert.equal(r.headers['Cache-Control'],'no-store');
});
test('admin route bounds input and denies invalid operations',async()=>{
 let count=0;const h=createAdminHandler({isEnabled:()=>true,authorize:async()=>({uid:'admin'}),getDb:()=>{count++;return {}}});
 let r=await call(h,'GET',{});assert.equal(r.code,405);r=await call(h,'POST','x'.repeat(500001));assert.equal(r.code,400);assert.equal(count,0);
 r=await call(h,'POST',{action:'unrecognized'});assert.equal(r.code,400);
});
