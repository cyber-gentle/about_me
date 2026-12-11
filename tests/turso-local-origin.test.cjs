'use strict';
const {test}=require('node:test');const assert=require('node:assert/strict');const {allowedOrigin}=require('../migration/turso/local-auth-runtime.cjs');
test('private routes require exact verified same-origin HTTPS',()=>{
 const env={VERCEL_PROJECT_PRODUCTION_URL:'site.vercel.app',VERCEL_URL:'preview.vercel.app'};
 assert.equal(allowedOrigin({headers:{host:'site.vercel.app',origin:'https://site.vercel.app'}},env),'https://site.vercel.app');
 assert.throws(()=>allowedOrigin({headers:{host:'site.vercel.app',origin:'https://attacker.example'}},env));
 assert.throws(()=>allowedOrigin({headers:{host:'attacker.example',origin:'https://attacker.example'}},env));
 assert.throws(()=>allowedOrigin({headers:{host:'site.vercel.app',origin:'http://site.vercel.app'}},env));
 assert.throws(()=>allowedOrigin({headers:{host:'site.vercel.app'}},env));
});
