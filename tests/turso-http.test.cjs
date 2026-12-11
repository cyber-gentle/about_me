'use strict';
const {test,before,after} = require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {createClient}=require('@libsql/client');
const {handlers}=require('../migration/turso/http.cjs');
let dir,db,h,calls=[];
function res(){return {headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},json(v){this.body=v;return this}}}
async function invoke(fn,method,body){const r=res();await fn({method,body},r);return r}
before(async()=>{
  dir=fs.mkdtempSync(path.join(os.tmpdir(),'turso-http-'));db=createClient({url:'file:'+path.join(dir,'test.db')});
  await db.batch([
    'CREATE TABLE site_settings (key TEXT PRIMARY KEY,value TEXT,updated_at TEXT)',
    'CREATE TABLE projects (id TEXT,title TEXT,description TEXT,tech TEXT,image TEXT,url TEXT,github_url TEXT,sort_order INTEGER)',
    'CREATE TABLE tech_stack (id TEXT,name TEXT,short TEXT,icon TEXT,sort_order INTEGER)',
    'CREATE TABLE testimonials (id TEXT,quote TEXT,name TEXT,role TEXT,sort_order INTEGER,created_at TEXT,approved INTEGER,relationship TEXT)',
    'CREATE TABLE portfolio_inquiries (id TEXT,created_at TEXT,name TEXT,email TEXT,message TEXT)',
  ],'write');
  await db.execute({sql:'INSERT INTO site_settings VALUES(?,?,?)',args:['portfolio_v2','{}','2026-01-01']});
  await db.execute({sql:'INSERT INTO testimonials VALUES(?,?,?,?,?,?,?,?)',args:['1','Not for public','Private','Dev',0,'now',0,'other']});
  h=handlers({getDb:()=>db,getCaptchaSecret:()=>'private-secret',fetcher:async(url,opts)=>{calls.push({url,opts});return {ok:true,json:async()=>({success:true})}}});
});
after(()=>{db?.close();if(dir)fs.rmSync(dir,{recursive:true,force:true})});
test('public data returns no private data and is not cached',async()=>{let r=await invoke(h.content,'GET');assert.equal(r.code,200);assert.equal(r.headers['Cache-Control'],'no-store');assert.equal(r.body.testimonials.length,0);assert.ok(!JSON.stringify(r.body).includes('Not for public'));r=await invoke(h.content,'POST');assert.equal(r.code,405);assert.equal(r.headers.Allow,'GET')});
test('contact requires successful Turnstile before writing',async()=>{
 let r=await invoke(h.contact,'POST',{name:'A',email:'bad',message:'hello',token:'x'});assert.equal(r.code,400);assert.equal(calls.length,0);
 const bad=handlers({getDb:()=>db,getCaptchaSecret:()=>'secret',fetcher:async()=>({ok:true,json:async()=>({success:false})})});
 r=await invoke(bad.contact,'POST',{name:'A',email:'a@b.test',message:'hello',token:'x'});assert.equal(r.code,400);assert.equal((await db.execute('SELECT count(*) AS n FROM portfolio_inquiries')).rows[0].n,0);
 r=await invoke(h.contact,'POST',{name:'A',email:'a@b.test',message:'hello',token:'valid'});assert.equal(r.code,200);assert.equal((await db.execute('SELECT count(*) AS n FROM portfolio_inquiries')).rows[0].n,1);assert.equal(calls.length,1);assert.ok(!JSON.stringify(r.body).includes('private-secret'));
});
test('testimonials cannot self-approve, and only valid shapes are accepted',async()=>{
 let r=await invoke(h.testimonial,'POST',{name:'A',role:'Dev',quote:'Good',relationship:'client',approved:true});assert.equal(r.code,200);assert.equal((await db.execute("SELECT approved FROM testimonials WHERE name='A'")).rows[0].approved,0);
 r=await invoke(h.content,'GET');assert.equal(r.body.testimonials.length,0);
 r=await invoke(h.testimonial,'POST',{name:'A',role:'Dev',quote:'Good',relationship:'invalid'});assert.equal(r.code,400);
});
test('honeypots, oversized payloads and missing configuration fail safely',async()=>{
 let r=await invoke(h.contact,'POST',{website:'bot'});assert.equal(r.code,200);
 r=await invoke(h.contact,'POST','x'.repeat(17000));assert.equal(r.code,400);
 const unconfigured=handlers({getDb:()=>{throw new Error('contains secret')},getCaptchaSecret:()=>''});
 r=await invoke(unconfigured.contact,'POST',{name:'A',email:'a@b.test',message:'Hi',token:'x'});assert.equal(r.code,503);assert.ok(!JSON.stringify(r.body).includes('secret'));
 r=await invoke(unconfigured.content,'GET');assert.equal(r.code,503);assert.ok(!JSON.stringify(r.body).includes('secret'));
});
