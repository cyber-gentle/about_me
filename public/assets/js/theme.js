/* Shared browser-only preference; no account or server settings are changed. */
(() => {
  const key='portfolio-theme';
  const choices=['light','dark','system'];
  let preference='system';
  try { const saved=localStorage.getItem(key); if(choices.includes(saved))preference=saved; } catch (_) { /* Continue without persistence. */ }
  const media=typeof window.matchMedia==='function'?window.matchMedia('(prefers-color-scheme: dark)'):null;
  function apply() {
    document.documentElement.dataset.theme=preference==='system'?(media?.matches?'dark':'light'):preference;
    document.documentElement.dataset.themePreference=preference;
    document.querySelectorAll('[data-theme-select]').forEach(select=>{select.value=preference;});
  }
  function change(value) {
    if(!choices.includes(value))return;
    preference=value;
    try { localStorage.setItem(key,value); } catch (_) { /* Theme still works for this page. */ }
    apply();
  }
  apply();
  if(media?.addEventListener)media.addEventListener('change',()=>{if(preference==='system')apply();});
  else if(media?.addListener)media.addListener(()=>{if(preference==='system')apply();});
  window.addEventListener('storage',event=>{if(event.key===key){preference=choices.includes(event.newValue)?event.newValue:'system';apply();}});
  function control(className) {
    const label=document.createElement('label'); label.className=`theme-control ${className}`;
    const title=document.createElement('span');title.textContent='THEME';
    const select=document.createElement('select');select.dataset.themeSelect='';select.setAttribute('aria-label','Color theme');
    [['system','System'],['light','Light'],['dark','Dark']].forEach(([value,text])=>{const option=document.createElement('option');option.value=value;option.textContent=text;select.append(option);});
    select.value=preference;select.addEventListener('change',()=>change(select.value));label.append(title,select);return label;
  }
  function mount() {
    const header=document.querySelector('.site-header'), nav=document.querySelector('.site-header .primary-nav'), admin=document.querySelector('.theme-admin .top');
    if(header)header.append(control('theme-desktop'));
    if(nav)nav.append(control('theme-mobile'));
    if(admin){const group=document.createElement('div');group.className='admin-top-actions';const website=admin.querySelector('a[href="/"]:not(.brand)');if(website)group.append(website);group.append(control('theme-admin-control'));admin.append(group);}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
