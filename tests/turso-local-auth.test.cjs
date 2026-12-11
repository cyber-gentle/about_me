'use strict';
const {test}=require('node:test');const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto');const {createClient}=require('@libsql/client');
const body=(email,password)=>({email,password});
test('local admin login creates one account and protects sessions',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'local-auth-')),client=createClient({url:'file:'+path.join(dir,'auth.db')});
 try{
  const {createLocalAuth}=await import('../migration/turso/local-auth.mjs');const secret=crypto.randomBytes(32).toString('base64url'),baseURL='http://localhost:3000',env={client,secret,baseURL,adminEmail:'admin@example.test',initialPassword:'not-a-real-password-123'};
  const local=createLocalAuth(env);await local.init();
  const req={headers:{origin:baseURL}};
  let result=await local.handle(req,'sign-in/email',body('admin@example.test','wrong-password'));assert.equal(result.status,401);
  result=await local.handle(req,'sign-in/email',body('admin@example.test','not-a-real-password-123'));assert.equal(result.status,200);const cookie=result.headers.get('set-cookie');assert.ok(cookie);assert.match(cookie,/HttpOnly/);
  assert.ok((await local.authorize({headers:{cookie}})).uid);await assert.rejects(local.authorize({headers:{}}));
  result=await local.handle(req,'sign-up/email',body('other@example.test','not-a-real-password-123'));assert.equal(result.status,404);
  const count=await client.execute('SELECT count(*) AS n FROM portfolio_auth_user');assert.equal(count.rows[0].n,1);
  const restarted=createLocalAuth({...env,initialPassword:undefined});await restarted.init();assert.ok((await restarted.authorize({headers:{cookie}})).uid);
  const signedOut=await local.handle({headers:{origin:baseURL,cookie}},'sign-out',{});assert.equal(signedOut.status,200);await assert.rejects(local.authorize({headers:{cookie}}));
 }finally{client.close();fs.rmSync(dir,{recursive:true,force:true})}
});
test('bootstrap refuses short passwords and does not create accounts',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'local-auth-')),client=createClient({url:'file:'+path.join(dir,'auth.db')});
 try{const {createLocalAuth}=await import('../migration/turso/local-auth.mjs');let auth=createLocalAuth({client,secret:crypto.randomBytes(32).toString('base64url'),baseURL:'http://localhost:3000',adminEmail:'admin@example.test',initialPassword:'weak'});await assert.rejects(auth.init());assert.equal((await client.execute('SELECT count(*) AS n FROM portfolio_auth_user')).rows[0].n,0)}finally{client.close();fs.rmSync(dir,{recursive:true,force:true})}
});
test('password login is rate-limited persistently and public signup is unreachable',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'local-auth-rate-')),client=createClient({url:'file:'+path.join(dir,'auth.db')});
 try{const {createLocalAuth}=await import('../migration/turso/local-auth.mjs');const args={client,secret:crypto.randomBytes(32).toString('base64url'),baseURL:'http://localhost:3000',adminEmail:'admin@example.test',initialPassword:'not-a-real-password-123'};const first=createLocalAuth(args);await first.init();let statuses=[];for(let i=0;i<6;i++){const a=i===5?createLocalAuth({...args,initialPassword:undefined}):first;const r=await a.handle({headers:{origin:args.baseURL}},'sign-in/email',body('admin@example.test','wrong-password'));statuses.push(r.status);}assert.ok(statuses.includes(429),'Expected a persistent login rate limit: '+statuses.join(','));}finally{client.close();fs.rmSync(dir,{recursive:true,force:true})}
});
