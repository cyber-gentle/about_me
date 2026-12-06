const assert = require('node:assert/strict');
const fs = require('node:fs');
const {JSDOM} = require('jsdom');
const read = p => fs.readFileSync(p,'utf8');
const render = read('public/assets/js/portfolio-render.js');
const routes = ['','about','work','skills','notes','testimonials','contact','resume'];
function setup(route='') {
  const dom = new JSDOM(read(route ? `public/${route}/index.html` : 'public/index.html'),{url:'http://localhost/'+route,runScripts:'outside-only'});
  const w=dom.window,d=w.document; let watchdog;
  w.setTimeout=(fn)=>{watchdog=fn;return 1};w.clearTimeout=()=>{};
  const boot=[...d.querySelectorAll('head script:not([src])')].find(s=>s.textContent.includes('portfolioLoadState'));
  assert.ok(boot);w.eval(boot.textContent);
  return {dom,w,d,timeout:()=>watchdog()};
}
const tick=()=>new Promise(r=>setTimeout(r,0));
(async()=>{
  for(const route of routes){const {dom,w,d}=setup(route);assert.ok(d.documentElement.classList.contains('portfolio-loading'));assert.ok(d.querySelector('#page-loading[role=status]'));assert.ok(d.querySelector('#page-loading [role=progressbar][aria-label=Loading]'));assert.match(d.querySelector('#page-loading').textContent,/LOADING…/);assert.doesNotMatch(d.querySelector('#page-loading').textContent,/LOADING PORTFOLIO/);const html=read(route ? `public/${route}/index.html` : 'public/index.html');assert.match(html,/prefers-reduced-motion:reduce/);assert.match(html,/page-loading-move 1\.25s ease-in-out infinite alternate/);assert.match(html,/@keyframes page-loading-move\{from\{transform:translateX\(0\)\}to\{transform:translateX\(150%\)\}\}/);assert.ok(d.querySelector('#page-load-warning').hidden);w.eval(render);assert.ok(!d.documentElement.classList.contains('portfolio-loading'));assert.equal(d.querySelector('#page-load-warning').hidden,false);dom.window.close()}
  let a=setup();let resolve;a.w.PORTFOLIO_SUPABASE={url:'https://example.supabase.co',anonKey:'sb_publishable_test'};a.w.PortfolioData={loadPublic:()=>new Promise(r=>resolve=r)};a.w.eval(render);assert.ok(a.d.documentElement.classList.contains('portfolio-loading'));resolve({profile:{heroStatement:'Loaded content'},projects:[],skills:[],notes:[],testimonials:[],contact:{}});await tick();assert.equal(a.d.querySelector('.hero-statement').textContent,'Loaded content');assert.ok(!a.d.documentElement.classList.contains('portfolio-loading'));assert.ok(a.d.querySelector('#page-load-warning').hidden);a.timeout();assert.equal(a.w.portfolioLoadState.timedOut,false);a.dom.window.close();
  a=setup();a.w.PORTFOLIO_SUPABASE={url:'https://example.supabase.co',anonKey:'sb_publishable_test'};a.w.PortfolioData={loadPublic:()=>new Promise(r=>resolve=r)};a.w.eval(render);const fallback=a.d.querySelector('.hero-statement').textContent;a.timeout();assert.ok(!a.d.documentElement.classList.contains('portfolio-loading'));assert.equal(a.d.querySelector('#page-load-warning').hidden,false);resolve({profile:{heroStatement:'Late content'}});await tick();assert.equal(a.d.querySelector('.hero-statement').textContent,fallback);a.dom.window.close();
  a=setup();a.w.PORTFOLIO_SUPABASE={url:'https://example.supabase.co',anonKey:'sb_publishable_test'};a.w.PortfolioData={loadPublic:()=>Promise.reject(new Error('offline'))};a.w.console.warn=()=>{};a.w.eval(render);await tick();assert.ok(!a.d.documentElement.classList.contains('portfolio-loading'));assert.equal(a.d.querySelector('#page-load-warning').hidden,false);a.dom.window.close();
  console.log('Page loading, fallback, timeout and late response passed');
})().catch(e=>{console.error(e);process.exit(1)});
