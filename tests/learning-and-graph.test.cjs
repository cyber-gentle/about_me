const assert=require('node:assert/strict');const fs=require('node:fs');const {JSDOM}=require('jsdom');
const script=fs.readFileSync('public/assets/js/script.js','utf8');
(async()=>{
  const dom=new JSDOM(fs.readFileSync('public/about/index.html','utf8'),{url:'http://localhost/about/',runScripts:'outside-only'}),w=dom.window,d=w.document;
  const NativeDate=w.Date;w.Date=class extends NativeDate{constructor(...args){super(...(args.length?args:['2026-12-05T12:00:00Z']))}static now(){return new NativeDate('2026-12-05T12:00:00Z').getTime()}};
  w.fetch=async()=>{throw Error('offline')};w.eval(script);await new Promise(r=>setTimeout(r,30));
  assert.equal(d.querySelector('.years-learning').textContent,'1+');assert.equal(d.querySelector('#github-graph').textContent,'Unable to fetch graph');assert.equal(d.querySelector('#gh-stat-total').textContent,'Unavailable');assert.equal(d.querySelector('#github-graph-note').textContent,'');dom.window.close();
  const success=new JSDOM(fs.readFileSync('public/about/index.html','utf8'),{url:'http://localhost/about/',runScripts:'outside-only'}),sw=success.window,sd=sw.document;
  sw.fetch=async(url)=>String(url).includes('github-contributions-api')?{ok:true,json:async()=>({total:{lastYear:3},contributions:[{date:'2026-12-05',count:3,level:2}]})}:{ok:false,status:503};
  sw.eval(script);await new Promise(r=>setTimeout(r,30));
  assert.equal(sd.querySelector('#github-graph-note').textContent,'3 CONTRIBUTIONS IN THE LAST YEAR');
  assert.equal(sd.querySelector('.gh-graph-grid').getAttribute('aria-label'),'Heatmap of 3 GitHub contributions over the last year');
  const cell=sd.querySelector('.gh-cell[data-count]');cell.dispatchEvent(new sw.MouseEvent('mouseover',{bubbles:true}));assert.match(sd.querySelector('.gh-tooltip').textContent,/3 CONTRIBUTIONS/);success.window.close();
  const home=new JSDOM(fs.readFileSync('public/index.html','utf8'),{url:'http://localhost/',runScripts:'outside-only'});home.window.fetch=async()=>({ok:false,status:503});home.window.eval(script);await new Promise(r=>setTimeout(r,30));assert.equal(home.window.document.querySelector('#home-contrib-stat').textContent,'Unavailable');home.window.close();
  console.log('Learning years and GitHub failure states passed');
})().catch(e=>{console.error(e);process.exit(1)});
