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
    document.querySelectorAll('[data-theme-choice]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.themeChoice===preference)));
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
  function mount() {
    const wrapper=document.createElement('div');wrapper.className='theme-float';
    const trigger=document.createElement('button');trigger.type='button';trigger.className='theme-float-trigger';trigger.setAttribute('aria-label','Choose color theme');trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-controls','theme-panel');
    const icon=document.createElement('span');icon.setAttribute('aria-hidden','true');icon.textContent='◐';trigger.append(icon);
    const panel=document.createElement('div');panel.className='theme-panel';panel.id='theme-panel';panel.hidden=true;panel.setAttribute('role','group');panel.setAttribute('aria-label','Color theme');
    const title=document.createElement('p');title.textContent='APPEARANCE';panel.append(title);
    function setOpen(open,restoreFocus=false){panel.hidden=!open;trigger.setAttribute('aria-expanded',String(open));if(restoreFocus)trigger.focus();}
    [['light','Light','☀'],['dark','Dark','☾'],['system','System','◐']].forEach(([value,text,symbol])=>{
      const button=document.createElement('button');button.type='button';button.className='theme-option';button.dataset.themeChoice=value;
      const icon=document.createElement('span');icon.className='theme-option-icon';icon.setAttribute('aria-hidden','true');icon.textContent=symbol;
      const label=document.createElement('span');label.textContent=text;
      const mark=document.createElement('span');mark.className='theme-option-mark';mark.setAttribute('aria-hidden','true');mark.textContent='✓';
      button.append(icon,label,mark);button.addEventListener('click',()=>{change(value);setOpen(false,true);});panel.append(button);
    });
    trigger.addEventListener('click',()=>setOpen(panel.hidden));
    document.addEventListener('click',event=>{if(!wrapper.contains(event.target))setOpen(false);});
    document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!panel.hidden){event.preventDefault();setOpen(false,true);}});
    wrapper.append(panel,trigger);document.body.append(wrapper);apply();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
