'use strict';
const {test}=require('node:test');const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto');const {createClient}=require('@libsql/client');
test('Turso-based password login creates protected sessions without external identity provider',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'better-auth-')),client=createClient({url:'file:'+path.join(dir,'auth.db')});
 try{
  const {migrationSQL}=await import('../migration/turso/auth-schema.mjs');const statements=migrationSQL.split(';').map(x=>x.trim()).filter(Boolean);await client.batch(statements,'write');
  const {createPortfolioAuth}=await import('../migration/turso/better-auth.mjs');const secret=crypto.randomBytes(32).toString('base64url'),baseURL='http://localhost:3000';
  const bootstrap=createPortfolioAuth({client,secret,baseURL,allowSignUp:true});
  const created=await bootstrap.api.signUpEmail({body:{email:'admin@example.test',password:'not-a-real-password-123',name:'Admin'}});assert.equal(created.user.email,'admin@example.test');
  const auth=createPortfolioAuth({client,secret,baseURL});
  await assert.rejects(auth.api.signUpEmail({body:{email:'other@example.test',password:'not-a-real-password-456',name:'Other'}}));
  await assert.rejects(auth.api.signInEmail({body:{email:'admin@example.test',password:'wrong-password'}}));
  const response=await auth.api.signInEmail({body:{email:'admin@example.test',password:'not-a-real-password-123'},asResponse:true});assert.equal(response.status,200);const cookie=response.headers.get('set-cookie');assert.ok(cookie);assert.match(cookie,/HttpOnly/i);
  const session=await auth.api.getSession({headers:new Headers({cookie})});assert.equal(session.user.email,'admin@example.test');
  const noSession=await auth.api.getSession({headers:new Headers()});assert.equal(noSession,null);
 }finally{client.close();fs.rmSync(dir,{recursive:true,force:true})}
});
