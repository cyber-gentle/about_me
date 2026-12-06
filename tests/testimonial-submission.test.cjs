const assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
const fs=require('node:fs');
const read=p=>fs.readFileSync(p,'utf8');
const wait=()=>new Promise(r=>setTimeout(r,30));
(async()=>{
  let dom=new JSDOM(read('public/testimonials/index.html'),{url:'https://example.com/testimonials/',runScripts:'outside-only'}),w=dom.window,d=w.document,request;
  w.PORTFOLIO_FEATURES={SHOW_TESTIMONIAL:true};w.PORTFOLIO_SUPABASE={url:'https://example.supabase.co',anonKey:'sb_publishable_test'};
  w.fetch=async(url,opts)=>{request={url,opts};return {ok:true}};
  w.eval(read('public/assets/js/testimonial-submit.js'));
  assert.doesNotMatch(d.querySelector('.testimonial-share-intro').textContent,/review|moderat|approv/i);
  const form=d.querySelector('#testimonial-form');
  form.elements.name.value='  Ada Client  ';form.elements.role.value='Designer';form.elements.relationship.value='client';form.elements.quote.value='A thoughtful collaborator.';form.elements.consent.checked=true;
  form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));await wait();
  assert.match(request.url,/\/rest\/v1\/testimonials$/);assert.equal(request.opts.headers.apikey,'sb_publishable_test');assert.equal(request.opts.headers.Authorization,undefined);
  assert.deepEqual(JSON.parse(request.opts.body),{name:'Ada Client',role:'Designer',quote:'A thoughtful collaborator.',relationship:'client',approved:false});
  assert.match(form.querySelector('[role=status]').textContent,/Thank you for sharing your experience! I really appreciate your feedback\./);dom.window.close();
  dom=new JSDOM(read('public/testimonials/index.html'),{url:'https://example.com/testimonials/',runScripts:'outside-only'});w=dom.window;d=w.document;w.PORTFOLIO_FEATURES={SHOW_TESTIMONIAL:true};w.PORTFOLIO_SUPABASE={};w.eval(read('public/assets/js/testimonial-submit.js'));assert.equal(d.querySelector('#testimonial-form button').disabled,true);assert.match(d.querySelector('.testimonial-form-status').textContent,/unavailable/);dom.window.close();

  const seed=JSON.parse(read('public/portfolio-seed.json'));seed.projects.forEach((p,i)=>p.id='p'+i);seed.skills.forEach((s,i)=>s.id='s'+i);seed.testimonials=[];
  let pending=[{id:'new-review',name:'Ada',role:'Designer',quote:'Good work.',created_at:'2026-01-01'}],published=[];
  function from(){let op='',data,id,approved;return {select(){if(op){return this;}op='select';return this},eq(k,v){if(k==='id')id=v;if(k==='approved')approved=v;return this},order(){return this},limit(){return Promise.resolve({data:pending,error:null})},update(v){op='update';data=v;return this},delete(){op='delete';return this},async maybeSingle(){const item=pending.find(p=>p.id===id&&approved===false);if(!item)return {data:null,error:null};pending=pending.filter(p=>p!==item);if(op==='update'){const result={...item,approved:true,sort_order:data.sort_order};published.push(result);return {data:result,error:null}}return {data:{id},error:null}}}}
  const client={from,auth:{getSession:async()=>({data:{session:{user:{email:'admin@example.com'}}}}),signOut:async()=>({})},rpc:async(name)=>({data:name==='is_admin'?true:'new',error:null})};
  dom=new JSDOM(read('public/ab-admin/index.html'),{url:'http://localhost/ab-admin/',runScripts:'outside-only'});w=dom.window;d=w.document;w.PORTFOLIO_SUPABASE={url:'https://example.supabase.co',anonKey:'sb_publishable_test'};w.PORTFOLIO_FEATURES={SHOW_TESTIMONIAL:true};w.supabase={createClient:()=>client};w.PortfolioData={loadWithClient:async()=>({content:structuredClone(seed),updatedAt:'old'})};w.confirm=()=>true;w.eval(read('public/ab-admin/admin.js'));await wait();
  [...d.querySelectorAll('#tabs button')].find(x=>x.textContent==='TESTIMONIALS').click();await wait();
  assert.match(d.querySelector('.pending-reviews').textContent,/Ada/);[...d.querySelectorAll('.pending-reviews button')].find(b=>b.textContent==='APPROVE & PUBLISH').click();await wait();
  assert.equal(published.length,1);assert.equal(published[0].approved,true);assert.match(d.querySelector('#app-status').textContent,/Approved and published/);assert.match(d.querySelector('#editor').textContent,/Ada/);
  dom.window.close();console.log('Testimonial submission and moderation tests passed');
})().catch(e=>{console.error(e);process.exit(1)});
