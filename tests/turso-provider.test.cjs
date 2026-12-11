'use strict';
const {test}=require('node:test');const assert=require('node:assert/strict');const handler=require('../api/turso-provider.js');
function res(){return {headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},send(v){this.body=v;return this}}}
test('provider config defaults to Supabase and exposes no env secrets',async()=>{
 const old=process.env.PORTFOLIO_BACKEND;try{delete process.env.PORTFOLIO_BACKEND;let r=res();await handler({method:'GET'},r);assert.match(r.body,/supabase/);assert.match(r.headers['Content-Type'],/javascript/);assert.equal(r.headers['Cache-Control'],'no-store');process.env.PORTFOLIO_BACKEND='turso';r=res();await handler({method:'GET'},r);assert.match(r.body,/turso/);assert.ok(!r.body.includes('TOKEN'));}finally{if(old===undefined)delete process.env.PORTFOLIO_BACKEND;else process.env.PORTFOLIO_BACKEND=old}
});
