const assert=require('node:assert/strict');
const fs=require('node:fs');
const {JSDOM}=require('jsdom');
const read=p=>fs.readFileSync(p,'utf8');
const seed=JSON.parse(read('public/portfolio-seed.json'));
const sleep=()=>new Promise(r=>setTimeout(r,40));
(async()=>{
  let dom=new JSDOM(read('public/skills/index.html'),{url:'http://localhost/skills/',runScripts:'outside-only'}),w=dom.window,d=w.document;
  w.PORTFOLIO_SUPABASE={url:'https://example.supabase.co',anonKey:'sb_publishable_test'};
  const skills=[{id:'one',name:'JavaScript',short:'JS'},{id:'two',name:'TypeScript',short:'TS'},{id:'three',name:'Docker',short:'DK'}];
  w.fetch=async u=>({ok:true,json:async()=>String(u).includes('portfolio-seed')?seed:String(u).includes('site_settings?')?[{value:{},updated_at:'now'}]:String(u).includes('tech_stack?')?skills:[]});
  w.eval(read('public/assets/js/portfolio-data.js'));w.eval(read('public/assets/js/script.js'));w.eval(read('public/assets/js/portfolio-render.js'));await sleep();
  const text=d.querySelector('#skill-grid').textContent;assert.doesNotMatch(text,/USING NOW|CURRENTLY LEARNING|USED IN A PROJECT · STILL LEARNING/);assert.equal(d.querySelectorAll('.skill-group-heading').length,1);assert.equal(d.querySelector('.skill-group-heading').textContent,'LEARNING');assert.equal(d.querySelectorAll('[data-skill-group=learning].skill-card').length,6);assert.equal(d.querySelector('[data-skill-group=learning] .skill-learning').textContent,'LEARNING');assert.doesNotMatch(text,/React Router/);assert.doesNotMatch(text,/\bNode\.js\b/);assert.equal(d.querySelectorAll('.skill-card').length,9);for(const card of d.querySelectorAll('.skill-card[data-skill-group=learning]')){assert.ok(card.querySelector('p').textContent.trim().length>35);assert.ok(card.querySelector('.skill-card-foot span').textContent.trim());}for(const name of ['Redis','FastAPI']){const card=[...d.querySelectorAll('.skill-card')].find(c=>c.querySelector('h3').textContent.trim()===name);assert.equal(card.dataset.skillGroup,'learning');assert.equal(card.querySelector('.skill-learning').textContent,'LEARNING');assert.ok(card.querySelector('p').textContent.trim());assert.ok(card.querySelector('img').getAttribute('src').endsWith(name.toLowerCase()+'.svg'));}for(const name of ['Next.js','Prisma']){const card=[...d.querySelectorAll('.skill-card')].find(c=>c.querySelector('h3').textContent.trim()===name);assert.ok(card.querySelector('img').getAttribute('src').endsWith(name==='Next.js'?'nextjs.svg':'prisma.svg'));}for(const name of ['SQLite','Gemini API']){const card=[...d.querySelectorAll('.skill-card')].find(c=>c.querySelector('h3').textContent.trim()===name);assert.ok(card.querySelector('p').textContent.trim());assert.ok(card.querySelector('.skill-card-foot span').textContent.trim());assert.ok(card.querySelector('img').getAttribute('src').endsWith(name==='SQLite'?'sqlite.svg':'gemini.svg'));}
  d.querySelector('[data-filter="infra"]').click();assert.equal(d.querySelector('.skill-group-heading').hidden,false);d.querySelector('[data-filter="web"]').click();assert.equal(d.querySelector('.skill-group-heading').hidden,false);assert.ok([...d.querySelectorAll('.skill-card:not([hidden])')].every(card=>card.dataset.category==='web'));for(const card of d.querySelectorAll('[data-skill-group=learning].skill-card'))card.dataset.category='web';d.querySelector('[data-filter="infra"]').click();assert.equal(d.querySelector('.skill-group-heading').hidden,true);
  const linuxModel=w.PortfolioData.compose({},[],[{id:'linux-test',name:'Linux'}],[],seed).skills.find(s=>s.title==='Linux');assert.equal(linuxModel.status,'learned');assert.match(linuxModel.description,/command-line/i);assert.doesNotMatch(linuxModel.description,/basic understanding/i);
  let model=w.PortfolioData.compose({portfolioSkills:[{id:'one',title:'Secret planned',status:'planned'},{id:'two',title:'Published',status:'learned'}]},[],[],[],seed);assert.equal(model.skills.length,2);assert.equal(model.skills[0].status,'planned');dom.window.close();
  for(const active of [false,true]){
    dom=new JSDOM(read('public/testimonials/index.html'),{url:'http://localhost/testimonials/',runScripts:'outside-only'});w=dom.window;d=w.document;assert.equal(d.querySelector('#testimonials-unavailable').hidden,true);assert.equal(d.querySelector('#testimonials-public').hidden,true);assert.equal(d.querySelector('#testimonials-loading').hidden,false);w.PORTFOLIO_FEATURES={SHOW_TESTIMONIAL:active};w.fetch=async()=>({ok:false});w.eval(read('public/assets/js/script.js'));assert.equal(d.querySelector('#testimonials-loading').hidden,true);assert.equal(d.querySelector('#testimonials-public').hidden,!active);assert.equal(d.querySelector('#testimonials-unavailable').hidden,active);assert.equal(d.querySelector('#primary-navigation a[href="/testimonials/"]').hidden,!active);dom.window.close();
  }
  const profile=structuredClone(seed);profile.projects.forEach((p,i)=>p.id='p'+i);profile.skills=[{id:'10000000-0000-4000-8000-000000000001',title:'React',category:'web',status:'planned'}];profile.testimonials=[];let captured,fn;
  const client={auth:{getSession:async()=>({data:{session:{user:{email:'admin@example.com'}}}}),signOut:async()=>({})},rpc:async(name,args)=>{if(name==='is_admin')return {data:true,error:null};fn=name;captured=args;return {data:'new',error:null}}};
  dom=new JSDOM(read('public/ab-admin/index.html'),{url:'http://localhost/ab-admin/',runScripts:'outside-only'});w=dom.window;d=w.document;w.PORTFOLIO_SUPABASE={url:'https://example.supabase.co',anonKey:'sb_publishable_test'};w.supabase={createClient:()=>client};w.PortfolioData={loadWithClient:async()=>({content:profile,updatedAt:'old'})};w.eval(read('public/ab-admin/admin.js'));await sleep();
  [...d.querySelectorAll('#tabs button')].find(x=>x.textContent==='SKILLS').click();const select=[...d.querySelectorAll('select')].find(x=>[...x.options].some(o=>o.value==='planned'));assert.equal(select.value,'planned');select.value='learning';select.dispatchEvent(new w.Event('input',{bubbles:true}));d.querySelector('#save').click();await sleep();assert.equal(fn,'save_portfolio_admin_v3');assert.equal(captured.p_data.skills[0].status,'learning');assert.deepEqual(Array.from(captured.p_data._changedSections),['skills']);dom.window.close();
  console.log('Skill statuses, planned visibility, feature flags and admin save passed');
})().catch(e=>{console.error(e);process.exit(1)});

// The current public configuration enables the testimonial navigation and form.
{
  const dom = new JSDOM(read('public/testimonials/index.html'), {url:'http://localhost/testimonials/',runScripts:'outside-only'});
  const w=dom.window; w.fetch=async()=>({ok:false});
  w.eval(read('public/assets/js/supabase-config.js'));
  w.eval(read('public/assets/js/script.js'));
  w.eval(read('public/assets/js/testimonial-submit.js'));
  assert.equal(w.document.querySelector('#primary-navigation a[href="/testimonials/"]').hidden,false);
  assert.equal(w.document.querySelector('#testimonials-public').hidden,false);
  assert.equal(w.document.querySelector('#testimonial-form button').disabled,false);
  dom.window.close();
}
