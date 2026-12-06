const assert = require('node:assert/strict');
const {JSDOM} = require('jsdom');
const fs = require('node:fs');
const read = (p) => fs.readFileSync(p,'utf8');
const seed = JSON.parse(read('public/portfolio-seed.json'));
const reviews = [
  {id:'20000000-0000-4000-8000-000000000001',quote:'A kind and thoughtful collaborator.',name:'Ada One',role:'Designer',relationship:'colleague',sort_order:0},
  {id:'20000000-0000-4000-8000-000000000002',quote:'<script>bad</script> A reliable engineer.',name:'Ben Two',role:'Founder',relationship:'client',sort_order:1},
];
const delay = () => new Promise(r=>setTimeout(r,30));
async function page(path, records) {
  const dom = new JSDOM(read('public/'+path+'/index.html'), {url:`http://localhost/${path}/`,runScripts:'outside-only'});
  const w = dom.window;
  // JSDOM has no layout: simulate box heights for clamped and unclamped quotes.
  w.HTMLElement.prototype.getBoundingClientRect=function(){
    if (!this.classList.contains('testimonial-quote')) return {width:0,height:0};
    const lines=Math.ceil(this.textContent.length / (w.testCharsPerLine || 20));
    return {width:300,height:(this.style.position === 'fixed' ? lines : Math.min(lines,5))*20};
  };
  // Simulate decorative glyphs extending beyond short text without extra lines.
  Object.defineProperty(w.HTMLElement.prototype,'scrollHeight',{configurable:true,get(){return this.classList.contains('testimonial-quote') ? 120 : 0;}});
  w.PORTFOLIO_SUPABASE={url:'https://example.supabase.co',anonKey:'sb_publishable_test'};
  w.fetch=async (u)=>{u=String(u);const data=u.includes('portfolio-seed')?seed:u.includes('site_settings?')?[{value:{},updated_at:'now'}]:u.includes('testimonials?')?records:[];return {ok:true,json:async()=>data}};
  w.eval(read('public/assets/js/portfolio-data.js'));w.eval(read('public/assets/js/portfolio-render.js'));await delay();return dom;
}
(async()=>{
  let dom=await page('testimonials',reviews),d=dom.window.document;
  assert.equal(d.querySelectorAll('.testimonials-grid .testimonial-card').length,2);
  assert.equal(d.querySelector('.testimonial-stack-selectors'),null);const stackCards=d.querySelectorAll('.testimonials-grid .testimonial-card');assert.ok(stackCards[0].classList.contains('is-focused'));stackCards[0].dispatchEvent(new dom.window.MouseEvent('mouseenter'));assert.ok(stackCards[0].classList.contains('is-focused'));stackCards[1].focus();assert.ok(stackCards[1].classList.contains('is-focused'));stackCards[0].dispatchEvent(new dom.window.Event('pointerdown'));assert.ok(stackCards[0].classList.contains('is-focused'));
  assert.equal(d.querySelectorAll('.testimonials-grid script').length,0);assert.equal(d.querySelectorAll('.testimonials-grid details[open]').length,0);
  assert.match(d.querySelectorAll('.testimonials-grid blockquote')[1].textContent,/<script>/);d.querySelector('[data-relationship=client]').click();assert.equal(d.querySelectorAll('.testimonials-grid .testimonial-card').length,1);assert.match(d.querySelector('.testimonials-grid').textContent,/Ben Two/);assert.equal(d.querySelector('[data-relationship=client]').getAttribute('aria-pressed'),'true');d.querySelector('[data-relationship=collaborator]').click();assert.match(d.querySelector('.testimonials-grid').textContent,/No testimonials in this category/);dom.window.close();
  dom=await page('testimonials',[{...reviews[0],quote:'Long quote. '.repeat(25)},reviews[1]]);d=dom.window.document;
  const [longCard,shortCard]=d.querySelectorAll('.testimonial-card');
  const more=longCard.querySelector('.testimonial-read-more');assert.equal(more.hidden,false);assert.equal(more.textContent,'READ MORE');assert.equal(shortCard.querySelector('.testimonial-read-more').hidden,true);assert.ok(shortCard.classList.contains('is-short'));assert.equal(shortCard.querySelector('.testimonial-quote').scrollHeight,120);
  assert.equal(shortCard.querySelector('blockquote').textContent,reviews[1].quote);more.click();assert.equal(more.getAttribute('aria-expanded'),'true');assert.equal(more.textContent,'READ LESS');assert.ok(longCard.classList.contains('is-expanded'));
  shortCard.focus();assert.equal(longCard.classList.contains('is-expanded'),false);
  dom.window.testCharsPerLine=1000;dom.window.dispatchEvent(new dom.window.Event('resize'));assert.equal(more.hidden,true);assert.ok(longCard.classList.contains('is-short'));
  dom.window.testCharsPerLine=20;dom.window.dispatchEvent(new dom.window.Event('resize'));assert.equal(more.hidden,false);assert.equal(longCard.classList.contains('is-short'),false);dom.window.close();
  const many=Array.from({length:12},(_,i)=>({id:String(i),name:`Person ${i+1}`,role:'Engineer',quote:`Quote ${i+1}`,relationship:i<7?'client':'colleague',sort_order:i}));
  dom=await page('testimonials',many);d=dom.window.document;
  const pages=d.querySelector('.testimonial-pagination'),prev=pages.querySelector('[data-page=previous]'),next=pages.querySelector('[data-page=next]');
  assert.equal(pages.hidden,false);assert.equal(prev.disabled,true);assert.equal(next.disabled,false);assert.equal(d.querySelectorAll('.testimonials-grid .testimonial-card').length,5);assert.equal(d.querySelectorAll('.testimonial-stack-selectors').length,0);assert.equal(d.querySelector('.testimonials-grid').style.getPropertyValue('--stack-depth'),'4');assert.match(pages.textContent,/Page 1 of 3/);
  const carousel=d.querySelector('.testimonial-carousel-controls'),carouselNext=carousel.querySelector('[data-carousel=next]'),carouselPrev=carousel.querySelector('[data-carousel=previous]');assert.equal(carousel.hidden,false);assert.equal(carouselPrev.disabled,true);assert.match(carousel.textContent,/1 of 5/);carouselNext.click();assert.match(carousel.textContent,/2 of 5/);assert.match(d.querySelector('.testimonial-card.is-focused strong').textContent,/Person 2/);carouselPrev.click();assert.match(carousel.textContent,/1 of 5/);
  next.click();assert.match(d.querySelector('.testimonials-grid').textContent,/Person 6/);assert.match(carousel.textContent,/1 of 5/);assert.match(pages.textContent,/Page 2 of 3/);
  next.click();assert.equal(d.querySelectorAll('.testimonials-grid .testimonial-card').length,2);assert.equal(d.querySelector('.testimonials-grid').style.getPropertyValue('--stack-depth'),'1');assert.equal(next.disabled,true);assert.match(pages.textContent,/Page 3 of 3/);
  d.querySelector('[data-relationship=client]').click();assert.match(pages.textContent,/Page 1 of 2/);assert.equal(d.querySelectorAll('.testimonials-grid .testimonial-card').length,5);next.click();assert.equal(d.querySelectorAll('.testimonials-grid .testimonial-card').length,2);prev.click();assert.match(pages.textContent,/Page 1 of 2/);
  d.querySelector('[data-relationship=colleague]').click();assert.equal(pages.hidden,true);assert.equal(d.querySelectorAll('.testimonials-grid .testimonial-card').length,5);d.querySelector('[data-relationship=collaborator]').click();assert.equal(pages.hidden,true);assert.match(d.querySelector('.testimonials-grid').textContent,/No testimonials/);dom.window.close();
  dom=await page('about',reviews);d=dom.window.document;assert.equal(d.querySelector('.testimonial-section'),null);dom.window.close();
  dom=await page('testimonials',[]);d=dom.window.document;assert.match(d.querySelector('.testimonials-empty').textContent,/No testimonials/);dom.window.close();
  dom=await page('about',[]);assert.equal(dom.window.document.querySelector('.testimonial-section'),null);dom.window.close();
  dom=new JSDOM(read('public/ab-admin/index.html'),{url:'http://localhost/ab-admin/',runScripts:'outside-only'});const w=dom.window;d=w.document;let saved;
  const client={auth:{getSession:async()=>({data:{session:{user:{email:'admin@example.com'}}}}),signOut:async()=>({})},rpc:async(name,args)=>name==='is_admin'?{data:true,error:null}:(saved=args,{data:'new-version',error:null})};
  w.PORTFOLIO_SUPABASE={url:'https://example.supabase.co',anonKey:'sb_publishable_test'};w.supabase={createClient:()=>client};
  const content=structuredClone(seed);content.projects.forEach((x,i)=>x.id='p'+i);content.skills.forEach((x,i)=>x.id='s'+i);content.testimonials=structuredClone(reviews);
  w.PortfolioData={loadWithClient:async()=>({content,updatedAt:'old-version'})};w.confirm=()=>true;w.eval(read('public/ab-admin/admin.js'));await delay();
  [...d.querySelectorAll('#tabs button')].find(x=>x.textContent==='TESTIMONIALS').click();assert.equal(d.querySelectorAll('#editor .card').length,2);
  d.querySelectorAll('#editor .card')[0].querySelectorAll('.card-actions button')[2].click();
  assert.equal(d.querySelectorAll('#editor .card').length,1);
  d.querySelector('#editor .add').click();let cards=d.querySelectorAll('#editor .card');assert.equal(cards.length,2);
  const inputs=cards[1].querySelectorAll('textarea,input');['Fresh review','Casey Three','Manager'].forEach((value,i)=>{inputs[i].value=value;inputs[i].dispatchEvent(new w.Event('input',{bubbles:true}));});
  d.querySelector('#save').click();await delay();assert.deepEqual(Array.from(saved.p_data._changedSections),['testimonials']);assert.equal(saved.p_data.testimonials.length,2);assert.equal(saved.p_data.testimonials[1].name,'Casey Three');assert.deepEqual(Array.from(saved.p_deleted.testimonials),[reviews[0].id]);dom.window.close();
  const css=read('public/assets/css/styles.css');assert.match(css,/@keyframes testimonial-arrive/);assert.match(css,/\.testimonial-card blockquote::after\s*\{[^}]*content:'”'/);assert.match(css,/scroll-snap-type:x mandatory/);assert.match(css,/--fan-angle/);assert.match(css,/@media \(prefers-reduced-motion:reduce\) \{ \.testimonials-grid \.testimonial-card \{ animation:none/);
  console.log('Testimonials page, preview, empty state, safe rendering and admin tests passed');
})().catch(e=>{console.error(e);process.exit(1)});
