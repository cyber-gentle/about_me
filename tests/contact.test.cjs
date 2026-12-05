const assert = require('node:assert/strict');
const handler = require('../api/contact.js');
const env = process.env;
env.SUPABASE_URL = 'https://example.supabase.co'; env.SUPABASE_SERVICE_ROLE_KEY = 'server-only-test-key'; env.TURNSTILE_SECRET_KEY = 'test-secret';
const req = (body,method='POST') => ({method,body});
function res(){return {headers:{},setHeader(k,v){this.headers[k]=v;},status(n){this.code=n;return this;},json(v){this.body=v;return this;}}}
(async()=>{
 let r=res(); await handler(req({},'GET'),r); assert.equal(r.code,405);
 r=res();await handler(req({name:'',email:'bad',message:'',token:''}),r);assert.equal(r.code,400);
 let calls=[]; global.fetch=async(u,opt)=>{calls.push({u,opt});return {ok:true,json:async()=>({success:true})}};
 r=res();await handler(req({name:'Alice',email:'a@example.com',message:'Hello',token:'captcha'}),r);assert.equal(r.code,200);assert.equal(calls.length,2);assert.match(calls[1].u,/\/rest\/v1\/portfolio_inquiries$/);assert.deepEqual(JSON.parse(calls[1].opt.body),{name:'Alice',email:'a@example.com',message:'Hello'});assert.equal(calls[1].opt.headers.apikey,'server-only-test-key');assert.ok(!JSON.stringify(r.body).includes('server-only'));
 calls=[];global.fetch=async(u,opt)=>{calls.push(u);return {ok:true,json:async()=>({success:false})}};r=res();await handler(req({name:'A',email:'a@example.com',message:'Hello',token:'bad'}),r);assert.equal(r.code,400);assert.equal(calls.length,1);
 calls=[];r=res();await handler(req({name:'A',email:'a@example.com',message:'Hello',token:'x',website:'spam'}),r);assert.equal(r.code,200);assert.equal(calls.length,0);
 delete env.TURNSTILE_SECRET_KEY;r=res();await handler(req({name:'A',email:'a@example.com',message:'Hello',token:'x'}),r);assert.equal(r.code,503);
 console.log('Contact endpoint tests passed');
})().catch(e=>{console.error(e);process.exit(1)});
