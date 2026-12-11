'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');const fs=require('node:fs');const {JSDOM}=require('jsdom');
const read=p=>fs.readFileSync(p,'utf8');const wait=()=>new Promise(r=>setTimeout(r,40));
function setup(page){const dom=new JSDOM(read('public/'+page+'/index.html'),{url:'https://example.com/'+page+'/',runScripts:'outside-only'});const w=dom.window;w.PORTFOLIO_PROVIDER='turso';w.PORTFOLIO_SUPABASE={secureContactReady:true,turnstileSiteKey:'public-key'};w.PORTFOLIO_FEATURES={SHOW_TESTIMONIAL:true};return dom;}
const payload={settings:{profile:{name:'Test Person'},contact:{email:'test@example.com'},portfolioSkills:[]},projects:[],skills:[],testimonials:[]};
const seed=JSON.parse(read('public/portfolio-seed.json'));
test('opt-in Turso mode loads public content and sends contact to same-origin endpoint',async()=>{
 const dom=setup('contact'),w=dom.window,d=w.document,requests=[];let captcha;
 w.turnstile={render:(_,opts)=>{captcha=opts;return 1},reset:()=>{}};
 w.fetch=async(u,o)=>{requests.push({url:u,options:o});if(u==='/api/turso-content')return {ok:true,json:async()=>payload};if(u==='/portfolio-seed.json')return {ok:true,json:async()=>seed};return {ok:true,json:async()=>({ok:true})}};
 w.eval(read('public/assets/js/portfolio-data.js'));w.eval(read('public/assets/js/portfolio-render.js'));await wait();
 const form=d.querySelector('#contact-form-slot form');assert.ok(form);form.querySelector('textarea').value='Test message';form.querySelector('button').click();
 form.querySelector('[name=name]').value='Alice';form.querySelector('[name=email]').value='a@example.com';captcha.callback('test-token');form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));await wait();
 assert.ok(requests.some(r=>r.url==='/api/turso-content'));assert.ok(requests.some(r=>r.url==='/api/contact'));assert.ok(!requests.some(r=>String(r.url).includes('supabase.co')));assert.match(form.querySelector('[role=status]').textContent,/Message sent/);dom.window.close();
});
test('opt-in Turso mode submits a testimonial without browser credentials',async()=>{
 const dom=setup('testimonials'),w=dom.window,d=w.document;let request;
 w.fetch=async(url,opts)=>{request={url,opts};return {ok:true}};
 w.eval(read('public/assets/js/testimonial-submit.js'));const f=d.querySelector('#testimonial-form');f.elements.name.value='Ada';f.elements.role.value='Designer';f.elements.relationship.value='client';f.elements.quote.value='Thoughtful work.';f.elements.consent.checked=true;f.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));await wait();
 assert.equal(request.url,'/api/turso-testimonials');assert.equal(request.opts.headers.apikey,undefined);assert.equal(request.opts.headers.Authorization,undefined);assert.match(f.querySelector('[role=status]').textContent,/Thank you/);dom.window.close();
});
