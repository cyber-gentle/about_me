'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { createClient } = require('@libsql/client');
const store = require('../migration/turso/store.cjs');

let db, temp;
before(async () => {
  temp = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-turso-'));
  // Create a deterministic test fixture in SQLite rather than requiring the
  // user's private snapshot to exist in a future checkout or CI environment.
  db = createClient({url:'file:'+path.join(temp,'test.db')});
  await db.batch([
    'CREATE TABLE site_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL)',
    'CREATE TABLE projects (id TEXT PRIMARY KEY,title TEXT,description TEXT,tech TEXT,image TEXT,url TEXT,github_url TEXT,sort_order INTEGER)',
    'CREATE TABLE tech_stack (id TEXT PRIMARY KEY,name TEXT,short TEXT,icon TEXT,sort_order INTEGER)',
    'CREATE TABLE testimonials (id TEXT PRIMARY KEY,quote TEXT,name TEXT,role TEXT,sort_order INTEGER,created_at TEXT,approved INTEGER,relationship TEXT)',
    'CREATE TABLE portfolio_inquiries (id TEXT PRIMARY KEY,created_at TEXT,name TEXT,email TEXT,message TEXT)',
  ], 'write');
  await db.execute({sql:'INSERT INTO site_settings VALUES (?,?,?)',args:['portfolio_v2',JSON.stringify({notes:[{title:'Note',anchor:'note',paragraphs:['Words']}],projectMeta:{},portfolioSkills:[{id:'s1',title:'Python',status:'learned'},{id:'s2',title:'Hidden',status:'planned'}],internal_secret:'do-not-expose'}),'2026-01-01']});
  await db.execute({sql:'INSERT INTO projects VALUES (?,?,?,?,?,?,?,?)',args:['p1','Project','Description','["Python"]','','','','0']});
  await db.execute({sql:'INSERT INTO tech_stack VALUES (?,?,?,?,?)',args:['t1','Python','Py','',0]});
  await db.execute({sql:'INSERT INTO testimonials VALUES (?,?,?,?,?,?,?,?)',args:['visible','Approved','A','Dev',0,'2026-01-01',1,'client']});
  await db.execute({sql:'INSERT INTO testimonials VALUES (?,?,?,?,?,?,?,?)',args:['hidden','Private pending','B','Dev',0,'2026-01-01',0,'other']});
});
after(() => { db?.close(); if(temp) fs.rmSync(temp,{recursive:true,force:true}); });

test('requires a remote database and server-side token', () => {
  assert.throws(()=>store.createTursoClient({}));
  assert.throws(()=>store.createTursoClient({ABOUT_ME_TURSO_DATABASE_URL:'file:/tmp/test.db',ABOUT_ME_TURSO_AUTH_TOKEN:'test'}));
  assert.throws(()=>store.createTursoClient({ABOUT_ME_TURSO_DATABASE_URL:'libsql://bad/path',ABOUT_ME_TURSO_AUTH_TOKEN:'test'}));
});
test('public snapshot contains only approved reviews and public settings', async () => {
  const s=await store.readPublicSnapshot(db);
  assert.equal(s.testimonials.length,1);assert.equal(s.testimonials[0].id,'visible');
  assert.deepEqual(s.projects[0].tech,['Python']);
  assert.equal(s.settings.internal_secret,undefined);
  assert.deepEqual(s.settings.portfolioSkills.map(x=>x.title),['Python']);
  // The existing public mapper still understands the staged output.
  const context={window:{}};vm.createContext(context);
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../public/assets/js/portfolio-data.js'),'utf8'),context);
  const composed=context.window.PortfolioData.compose(s.settings,s.projects,s.skills,s.testimonials,{});
  assert.equal(composed.projects[0].title,'Project');assert.equal(composed.testimonials[0].name,'A');
});
test('inquiries validate input and store parameterized content', async () => {
  await assert.rejects(store.insertInquiry(db,{name:'A',email:'bad',message:'hi'}));
  await store.insertInquiry(db,{name:' Alice ',email:'a@example.com',message:"hello '); DROP TABLE projects; --"});
  const result=await db.execute('SELECT name,message FROM portfolio_inquiries');
  assert.equal(result.rows[0].name,'Alice');assert.match(result.rows[0].message,/DROP TABLE/);
  assert.equal((await db.execute('SELECT count(*) as n FROM projects')).rows[0].n,1);
});
test('submitted testimonials are pending even when approval is supplied', async () => {
  await store.insertTestimonial(db,{name:'C',role:'Designer',quote:'Good',relationship:'colleague',approved:true});
  const r=await db.execute({sql:'SELECT approved FROM testimonials WHERE name=?',args:['C']});assert.equal(r.rows[0].approved,0);
  assert.equal((await store.readPublicSnapshot(db)).testimonials.length,1);
  await assert.rejects(store.insertTestimonial(db,{name:'D',role:'Dev',quote:'Good',relationship:'invalid'}));
});
