const assert=require('node:assert/strict');
const fs=require('node:fs');
const {JSDOM}=require('jsdom');
const script=fs.readFileSync('public/assets/js/theme.js','utf8');
const wait=()=>new Promise(resolve=>setTimeout(resolve,0));
async function open(path,saved,systemDark){
  const dom=new JSDOM(fs.readFileSync(path,'utf8'),{url:'https://example.test/',runScripts:'outside-only'}),w=dom.window;
  if(saved)w.localStorage.setItem('portfolio-theme',saved);
  let listener;const media={matches:systemDark,addEventListener:(name,fn)=>{assert.equal(name,'change');listener=fn;}};
  w.matchMedia=()=>media;w.eval(script);await wait();
  return {dom,w,changeSystem:(value)=>{media.matches=value;listener({matches:value});}};
}
(async()=>{
  let ctx=await open('public/index.html',null,true),{dom,w,changeSystem}=ctx,d=w.document;
  assert.equal(d.documentElement.dataset.theme,'dark');assert.equal(d.documentElement.dataset.themePreference,'system');
  assert.equal(d.querySelectorAll('.theme-float').length,1);
  const trigger=d.querySelector('.theme-float-trigger'),panel=d.querySelector('#theme-panel');
  const option=value=>d.querySelector(`[data-theme-choice="${value}"]`);
  assert.equal(panel.hidden,true);trigger.click();assert.equal(panel.hidden,false);assert.equal(trigger.getAttribute('aria-expanded'),'true');
  assert.deepEqual([...d.querySelectorAll('[data-theme-choice]')].map(x=>x.dataset.themeChoice),['light','dark','system']);
  option('light').click();assert.equal(d.documentElement.dataset.theme,'light');assert.equal(w.localStorage.getItem('portfolio-theme'),'light');assert.equal(panel.hidden,true);assert.equal(d.activeElement,trigger);assert.equal(option('light').getAttribute('aria-pressed'),'true');
  changeSystem(true);assert.equal(d.documentElement.dataset.theme,'light');
  trigger.click();option('system').click();assert.equal(d.documentElement.dataset.theme,'dark');changeSystem(false);assert.equal(d.documentElement.dataset.theme,'light');
  trigger.click();d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));assert.equal(panel.hidden,true);assert.equal(d.activeElement,trigger);
  trigger.click();d.body.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));assert.equal(panel.hidden,true);
  w.dispatchEvent(new w.StorageEvent('storage',{key:'portfolio-theme',newValue:'dark'}));assert.equal(d.documentElement.dataset.theme,'dark');assert.equal(option('dark').getAttribute('aria-pressed'),'true');dom.window.close();
  ctx=await open('public/ab-admin/index.html','dark',false);dom=ctx.dom;w=ctx.w;d=w.document;
  assert.equal(d.documentElement.dataset.theme,'dark');assert.equal(d.querySelectorAll('.theme-float-trigger').length,1);assert.equal(d.querySelector('[data-theme-choice="dark"]').getAttribute('aria-pressed'),'true');dom.window.close();
  for(const page of ['','about','work','skills','notes','testimonials','contact','resume','ab-admin']){
    const html=fs.readFileSync(`public/${page?page+'/':''}index.html`,'utf8');assert.match(html,/\/assets\/js\/theme\.js/);assert.match(html,/\/assets\/css\/theme\.css/);
  }
  console.log('Floating theme control, preference, system changes and storage sync passed');
})().catch(error=>{console.error(error);process.exit(1)});
