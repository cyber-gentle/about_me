const assert=require('node:assert/strict');
const fs=require('node:fs');
const {JSDOM}=require('jsdom');
const script=fs.readFileSync('public/assets/js/theme.js','utf8');
const wait=()=>new Promise(resolve=>setTimeout(resolve,0));
async function open(path, saved, systemDark) {
  const dom=new JSDOM(fs.readFileSync(path,'utf8'),{url:'https://example.test/',runScripts:'outside-only'}),w=dom.window;
  if(saved)w.localStorage.setItem('portfolio-theme',saved);
  let listener;const media={matches:systemDark,addEventListener:(name,fn)=>{assert.equal(name,'change');listener=fn;}};
  w.matchMedia=()=>media;w.eval(script);await wait();
  return {dom,w,media,changeSystem:(value)=>{media.matches=value;listener({matches:value});}};
}
(async()=>{
  let ctx=await open('public/index.html',null,true),{dom,w,media,changeSystem}=ctx,d=w.document;
  assert.equal(d.documentElement.dataset.theme,'dark');assert.equal(d.documentElement.dataset.themePreference,'system');
  assert.equal(d.querySelectorAll('[data-theme-select]').length,2);
  const select=d.querySelector('.theme-desktop select'),mobile=d.querySelector('.theme-mobile select');
  assert.deepEqual([...select.options].map(x=>x.value),['system','light','dark']);
  select.value='light';select.dispatchEvent(new w.Event('change'));assert.equal(d.documentElement.dataset.theme,'light');assert.equal(mobile.value,'light');assert.equal(w.localStorage.getItem('portfolio-theme'),'light');
  changeSystem(true);assert.equal(d.documentElement.dataset.theme,'light');
  mobile.value='system';mobile.dispatchEvent(new w.Event('change'));assert.equal(d.documentElement.dataset.theme,'dark');changeSystem(false);assert.equal(d.documentElement.dataset.theme,'light');
  w.dispatchEvent(new w.StorageEvent('storage',{key:'portfolio-theme',newValue:'dark'}));assert.equal(d.documentElement.dataset.theme,'dark');assert.equal(select.value,'dark');dom.window.close();
  ctx=await open('public/admin/index.html','dark',false);dom=ctx.dom;w=ctx.w;d=w.document;
  assert.equal(d.documentElement.dataset.theme,'dark');assert.equal(d.querySelectorAll('.admin-top-actions [data-theme-select]').length,1);assert.equal(d.querySelector('.admin-top-actions select').value,'dark');dom.window.close();
  for(const page of ['','about','work','skills','notes','testimonials','contact','resume','admin']){
    const html=fs.readFileSync(`public/${page?page+'/':''}index.html`,'utf8');
    assert.match(html,/\/assets\/js\/theme\.js/);assert.match(html,/\/assets\/css\/theme\.css/);
  }
  console.log('Theme preference, system changes, storage sync and controls passed');
})().catch(error=>{console.error(error);process.exit(1)});
