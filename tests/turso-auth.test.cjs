'use strict';
const {test,before}=require('node:test');const assert=require('node:assert/strict');
const {generateKeyPair,SignJWT}=require('jose');const {authVerifier}=require('../migration/turso/auth.cjs');
let privateKey,publicKey;const env={FIREBASE_PROJECT_ID:'portfolio-test',PORTFOLIO_ADMIN_FIREBASE_UID:'the-admin'};
before(async()=>{({privateKey,publicKey}=await generateKeyPair('RS256'))});
async function token(opts={}) {const now=Math.floor(Date.now()/1000);return new SignJWT({auth_time:now,...opts.claims}).setProtectedHeader({alg:'RS256'}).setSubject(opts.sub||'the-admin').setIssuedAt().setExpirationTime(opts.exp||'1h').setIssuer(opts.iss||'https://securetoken.google.com/portfolio-test').setAudience(opts.aud||'portfolio-test').sign(privateKey)}
const req=t=>({headers:{authorization:'Bearer '+t}});
test('validates Firebase signature, claims, expiry and pinned admin UID',async()=>{
 const verify=authVerifier({env,keySource:publicKey});assert.deepEqual(await verify(req(await token())),{uid:'the-admin'});
 await assert.rejects(verify(req(await token({sub:'someone-else'}))));await assert.rejects(verify(req(await token({aud:'another-project'}))));await assert.rejects(verify(req(await token({iss:'https://example.com'}))));await assert.rejects(verify(req(await token({exp:'1 second ago'}))));
 const other=await generateKeyPair('RS256');const forged=await new SignJWT({auth_time:Math.floor(Date.now()/1000)}).setProtectedHeader({alg:'RS256'}).setSubject('the-admin').setIssuedAt().setExpirationTime('1h').setIssuer('https://securetoken.google.com/portfolio-test').setAudience('portfolio-test').sign(other.privateKey);await assert.rejects(verify(req(forged)));
});
test('fails closed on missing config, invalid bearer, or future authentication',async()=>{
 const verify=authVerifier({env,keySource:publicKey});await assert.rejects(verify({headers:{}}));await assert.rejects(verify(req('not-a-jwt')));await assert.rejects(verify(req(await token({claims:{auth_time:Math.floor(Date.now()/1000)+5000}}))));
 await assert.rejects(authVerifier({env:{},keySource:publicKey})(req(await token())));
});
