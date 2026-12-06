const assert = require('node:assert/strict');
const {JSDOM} = require('jsdom');
const fs = require('node:fs');
const seed = JSON.parse(fs.readFileSync('public/portfolio-seed.json','utf8'));
const data = structuredClone(seed);
data.profile.heroStatement = 'Edited hero';
data.profile.bio = 'Edited biography';
data.contact.email = 'updated@example.org';
data.contact.formspreeId = 'abc123';
data.notes.push({title:'Third note',anchor:'third-note',summary:'Summary',paragraphs:['Body']});
const projects = data.projects.map((p,i)=>({id:`p${i}`,title:p.title,description:p.description,tech:p.tags||[],image:p.imageUrl||'',url:p.demo||'',github_url:p.github||'',sort_order:i}));
projects.push({id:'p3',title:'New project',description:'From database',tech:['GO'],sort_order:2});
const skills = data.skills.map((s,i)=>({id:`s${i}`,name:s.title,short:s.abbreviation||'',sort_order:i}));
skills.push({id:'s16',name:'New skill',short:'NS',sort_order:15});
const settings = {profile:data.profile,contact:data.contact,notes:data.notes,skillMeta:{s15:{category:'data'}}};
const reviews = [{id:'review1',name:'Ada',role:'Designer',quote:'A kind collaborator.',sort_order:0}];
async function test(route) {
  const file = route ? `public/${route}/index.html` : 'public/index.html';
  const dom = new JSDOM(fs.readFileSync(file,'utf8'),{url:`http://localhost/${route?route+'/':''}`,runScripts:'outside-only'});
  const w=dom.window; w.PORTFOLIO_SUPABASE={url:'https://example.supabase.co',anonKey:'sb_publishable_test'};
  w.fetch=async (url)=>{url=String(url); const value=url==='/portfolio-seed.json'?seed:url.includes('site_settings?')?[{value:settings,updated_at:'now'}]:url.includes('projects?')?projects:url.includes('tech_stack?')?skills:url.includes('testimonials?')?reviews:null; return {ok:value!==null,json:async()=>value}};
  w.HTMLElement.prototype.scrollIntoView=()=>{};
  w.eval(fs.readFileSync('public/assets/js/portfolio-data.js','utf8'));
  w.eval(fs.readFileSync('public/assets/js/script.js','utf8'));
  w.eval(fs.readFileSync('public/assets/js/portfolio-render.js','utf8'));
  await new Promise(resolve=>setTimeout(resolve,30));
  const d=w.document;
  if(!route){assert.equal(d.querySelector('.hero-statement').textContent,'Edited hero');assert.equal(d.querySelectorAll('.home-build-card').length,2);assert.equal(d.querySelectorAll('.home-skill').length,6);const titles=[...d.querySelectorAll('.home-skill strong')].map(x=>x.textContent);assert.ok(titles.includes('Python'));assert.ok(!titles.includes('TypeScript'));assert.equal(new Set(titles).size,6)}
  if(route==='about'){assert.equal(d.querySelector('.about-content p:nth-child(2)').textContent,'Edited biography');assert.equal(d.querySelector('.testimonial-section'),null);const image=d.querySelector('.about-intro-photo img');assert.equal(image.getAttribute('src'),image.dataset.supabaseSrc);image.dispatchEvent(new w.Event('error'));assert.equal(image.getAttribute('src'),'/assets/about-portrait.jpg')}
  if(route==='work'){assert.equal(d.querySelectorAll('.case-card').length,3);assert.match(d.querySelector('.case-card:last-child h3').textContent,/New project/i);const spendly=[...d.querySelectorAll('.case-card')].find(c=>c.querySelector('h3').textContent.includes('Spendly'));const spendlyImg=spendly.querySelector('.case-preview img');assert.equal(spendlyImg.getAttribute('src'),projects[0].image||spendlyImg.dataset.supabaseSrc);assert.match(spendly.textContent,/AI POWERED/i);assert.doesNotMatch(spendly.textContent,/Gemini/i);if(!projects[0].image){spendlyImg.dispatchEvent(new w.Event('error'));assert.equal(spendlyImg.getAttribute('src'),'/assets/projects/spendly-banner.jpg')}const sparkle=[...d.querySelectorAll('.case-card')].find(c=>c.querySelector('h3').textContent.includes('247Sparkle'));const sparkleImg=sparkle.querySelector('.case-preview img');assert.equal(sparkleImg.getAttribute('src'),sparkleImg.dataset.supabaseSrc);sparkleImg.dispatchEvent(new w.Event('error'));assert.equal(sparkleImg.getAttribute('src'),'/assets/projects/247sparkle-screenshot.jpg')}
  if(route==='skills'){assert.equal(d.querySelectorAll('.skill-card').length,22);d.querySelector('[data-filter="data"]').click();assert.ok(d.querySelector('.skill-card:not([hidden])'))}
  if(route==='notes'){assert.equal(d.querySelectorAll('.article-grid article').length,3);assert.equal(d.querySelector('#third-note p').textContent,'Body')}
  if(route==='testimonials')assert.equal(d.querySelector('.testimonials-grid blockquote').textContent,reviews[0].quote);
  if(route==='contact'){assert.ok(d.querySelector('a[href="mailto:updated@example.org"]'));assert.equal(d.querySelector('#contact-placeholder fieldset').disabled,true)}
  dom.window.close();console.log('Supabase render OK /'+(route?route+'/':''));
}
(async()=>{
  for(const route of ['', 'about','work','skills','notes','testimonials','contact','resume'])await test(route);
  projects[0].image='https://example.org/admin-spendly.jpg';await test('work');projects[0].image='';
  const dom=new JSDOM(fs.readFileSync('public/index.html','utf8'),{url:'http://localhost/',runScripts:'outside-only'});let called=false;dom.window.fetch=()=>{called=true;throw Error('Unexpected request')};dom.window.eval(fs.readFileSync('public/assets/js/portfolio-render.js','utf8'));assert.equal(called,false);assert.ok(dom.window.document.querySelector('.hero-statement').textContent.trim());dom.window.close();
})().catch(e=>{console.error(e);process.exit(1)});
