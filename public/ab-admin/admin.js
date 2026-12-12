(() => {
  'use strict';
  const config = window.PORTFOLIO_SUPABASE || {};
  const tursoEnabled = window.PORTFOLIO_PROVIDER === 'turso';
  if (tursoEnabled) { const help=document.querySelector('#login .help'); if(help) help.textContent='Access is restricted to the approved administrator.'; }
  const $ = (selector, root = document) => root.querySelector(selector);
  const show = (selector, visible) => { $(selector).hidden = !visible; };
  const make = (tag, className, text) => { const node = document.createElement(tag); if (className) node.className = className; if (text != null) node.textContent = text; return node; };
  if (tursoEnabled ? !window.TursoAdmin : (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(config.url || '') || !config.anonKey || !window.supabase)) { show('#setup', true); return; }
  const client = tursoEnabled ? window.TursoAdmin.createClient() : window.supabase.createClient(config.url, config.anonKey, {auth: {persistSession: true, autoRefreshToken: true}});
  const state = {data: null, updatedAt: null, dirty: false, tab: 'profile', deleted: {projects: [], skills: [], testimonials: []}, persisted: {projects: new Set(), skills: new Set(), testimonials: new Set()}, changed: new Set()};
  const sections = [['profile','Profile'],['testimonials','Testimonials'],['contact','Contact'],['projects','Projects'],['skills','Skills'],['notes','Notes'],['messages','Messages']];
  const message = (text) => { $('#app-status').textContent = text || ''; };
  const markDirty = () => { state.dirty = true; state.changed.add(state.tab); message('Unsaved changes'); };
  const specs = {
    profile: [['name','Full name'],['role','Role'],['heroStatement','Home introduction','textarea'],['homeBio','Short home biography','textarea'],['aboutIntro','About page introduction','textarea'],['aboutLead','About page lead','textarea'],['bio','Biography','textarea'],['focus','Current focus','textarea'],['portraitAlt','Portrait alternative text'],['portraitUrl','Public portrait URL','media-image'],['resumeUrl','Public résumé URL','media-file']],
    testimonial: [['quote','Testimonial','textarea'],['name','Person’s name'],['role','Person’s role'],['relationship','Relationship','relationship']],
    contact: [['email','Public email','email'],['introduction','Contact introduction','textarea'],['location','Location / working arrangement'],['github','GitHub URL','url'],['linkedin','LinkedIn URL','url']],
    project: [['title','Project title'],['category','Category'],['eyebrow','Tagline'],['description','Description','textarea'],['details','Expanded details','textarea'],['tags','Technologies (comma separated)','tags'],['github','Source URL','url'],['demo','Live demo URL','url'],['imageUrl','Public project image URL','media-image'],['imageAlt','Project image alternative text']],
    skill: [['title','Skill name'],['category','Category','category'],['description','Description','textarea'],['footer','Card footer'],['abbreviation','Short label'],['status','Progress','status'],['logoUrl','Public logo URL','media-image'],['localLogo','Existing local logo filename']],
    note: [['title','Title'],['anchor','URL anchor (lowercase, numbers and hyphens)'],['category','Category'],['summary','Summary','textarea'],['paragraphs','Article paragraphs (separate with a blank line)','paragraphs']],
  };
  function inputField(obj, [key, label, type = 'text']) {
    const wrapper = make('label', ['textarea','paragraphs','tags','media-image','media-file'].includes(type) ? 'wide' : '', label);
    let input;
    if (type === 'textarea' || type === 'paragraphs') { input = make('textarea'); input.rows = type === 'paragraphs' ? 7 : 3; }
    else if (type === 'status') { input = make('select'); [['planned','Planned — hidden from portfolio'],['learning','Currently learning'],['used_learning','Used in a project, still learning'],['learned','Learned / using now']].forEach(([value,title]) => { const o=make('option','',title); o.value=value; input.append(o); }); }
    else if (type === 'relationship') { input = make('select'); [['','Uncategorized'],['client','Client'],['colleague','Colleague'],['collaborator','Collaborator'],['other','Other']].forEach(([value,title]) => { const o=make('option','',title); o.value=value; input.append(o); }); }
    else if (type === 'category') { input = make('select'); [['languages','Languages'],['web','Web & APIs'],['data','Data'],['infra','Infra & tools']].forEach(([value,title]) => { const o = make('option','',title); o.value = value; input.append(o); }); }
    else { input = make('input'); input.type = ['email','url','checkbox'].includes(type) ? type : 'text'; }
    if (type === 'checkbox') { wrapper.classList.add('checkbox'); input.checked = Boolean(obj[key]); }
    else if (type === 'tags') input.value = Array.isArray(obj[key]) ? obj[key].join(', ') : '';
    else if (type === 'paragraphs') input.value = Array.isArray(obj[key]) ? obj[key].join('\n\n') : '';
    else input.value = obj[key] || '';
    input.addEventListener('input', () => {
      if (type === 'checkbox') obj[key] = input.checked;
      else if (type === 'tags') obj[key] = input.value.split(',').map((v) => v.trim()).filter(Boolean);
      else if (type === 'paragraphs') obj[key] = input.value.split(/\n\s*\n/).map((v) => v.trim()).filter(Boolean);
      else obj[key] = input.value;
      markDirty();
    });
    wrapper.append(input);
    if (type === 'media-image' || type === 'media-file') {
      const upload = make('input'); upload.type = 'file'; upload.accept = type === 'media-image' ? 'image/jpeg,image/png,image/webp' : 'application/pdf';
      const hint = make('span', 'file-help', 'Upload to the public portfolio media bucket (maximum 10 MB). Do not upload private files.');
      upload.addEventListener('change', async () => {
        const file = upload.files && upload.files[0]; if (!file) return;
        const allowed = type === 'media-image' ? ['image/jpeg','image/png','image/webp'] : ['application/pdf'];
        if (!allowed.includes(file.type) || file.size > 10485760) { message('Choose a supported file under 10 MB.'); upload.value = ''; return; }
        const extensions = {'image/jpeg':'jpg','image/png':'png','image/webp':'webp','application/pdf':'pdf'};
        const path = `${crypto.randomUUID()}.${extensions[file.type]}`;
        upload.disabled = true; message('Uploading media…');
        try { const {error} = await client.storage.from('portfolio-media').upload(path, file, {contentType: file.type, upsert: false}); if (error) throw error; const {data} = client.storage.from('portfolio-media').getPublicUrl(path); obj[key] = data.publicUrl; input.value = data.publicUrl; markDirty(); message('Media uploaded. Save changes to display it on the site.'); }
        catch (error) { message(`Upload failed: ${error.message}`); }
        finally { upload.disabled = false; upload.value = ''; }
      });
      wrapper.append(hint, upload);
    }
    return wrapper;
  }
  // Filter the existing editor DOM instead of redrawing it: unsaved changes and
  // focus stay intact, and typing never makes a database request.
  function applySearch() {
    const query=$('#admin-search-input').value.trim().toLocaleLowerCase();
    const items=[...$('#editor').querySelectorAll('[data-search-item]')];
    let count=0;
    for(const item of items){
      const copy=item.cloneNode(true);
      copy.querySelectorAll('button,select').forEach(node=>node.remove());
      const values=[...item.querySelectorAll('input:not([type=file]),textarea,select')].map(el=>el.tagName==='SELECT' ? `${el.value} ${el.selectedOptions[0]?.textContent || ''}` : el.value);
      const match=!query || [copy.textContent,...values].join(' ').toLocaleLowerCase().includes(query);
      item.hidden=!match;if(match)count++;
    }
    $('#admin-search-status').textContent=query ? (count ? `${count} ${count===1?'match':'matches'} in this section.` : 'No matches in this section.') : '';
  }
  $('#admin-search-input').addEventListener('input',applySearch);
  function fields(obj, definitions, searchable=false) { const box = make('div','fields'); definitions.forEach((spec) => { const field=inputField(obj,spec); if(searchable)field.dataset.searchItem=''; box.append(field); }); return box; }
  function drawTabs() { const root = $('#tabs'); root.replaceChildren(); sections.forEach(([id,title]) => { const b = make('button',state.tab === id ? 'active' : '',title.toUpperCase()); b.type='button'; if (state.tab === id) b.setAttribute('aria-current','page'); b.addEventListener('click', () => { if(state.tab!==id) $('#admin-search-input').value=''; state.tab=id; draw(); }); root.append(b); }); }
  function itemEditor(container, listName, single, title) {
    const items = Array.isArray(state.data[listName]) ? state.data[listName] : (state.data[listName] = []);
    items.forEach((item, i) => {
      const card=make('article','card'); card.dataset.searchItem=''; const head=make('div','card-head'); const buttons=make('div','card-actions'); head.append(make('h3','',item.title || item.name || `${title} ${i+1}`),buttons);
      function action(label, handler, disabled, danger) { const b=make('button',`small-button${danger?' danger':''}`,label); b.type='button'; b.disabled=disabled; b.addEventListener('click',handler); buttons.append(b); }
      action('↑',()=>{[items[i-1],items[i]]=[items[i],items[i-1]];markDirty();draw();}, i===0);
      action('↓',()=>{[items[i+1],items[i]]=[items[i],items[i+1]];markDirty();draw();}, i===items.length-1);
      action('REMOVE',()=>{if(confirm(`Remove ${item.title || item.name || title}? Save changes to publish.`)){if (['projects','skills','testimonials'].includes(listName) && state.persisted[listName].has(item.id)) state.deleted[listName].push(item.id);items.splice(i,1);markDirty();draw();}},false,true);
      card.append(head,fields(item,specs[single])); container.append(card);
    });
    const add=make('button','small-button add',`+ ADD ${title.toUpperCase()}`); add.type='button'; add.addEventListener('click',()=>{$('#admin-search-input').value='';items.push(single==='skill'?{id:crypto.randomUUID(),category:'languages',title:'',status:'planned'}:single==='note'?{title:'',anchor:'',paragraphs:[]}:single==='testimonial'?{id:crypto.randomUUID(),quote:'',name:'',role:''}:{id:crypto.randomUUID(),title:'',tags:[]});markDirty();draw();}); container.append(add);
  }
  async function drawMessages(root) {
    root.append(make('h2','','Messages'),make('p','section-intro','New contact form messages are kept separately from messages already in the shared inbox. Search includes the 100 most recent messages in each inbox.'));
    async function inbox(table, title, explanation) {
      const section=make('section','inbox-section');
      section.append(make('h3','',title),make('p','section-intro',explanation));
      const list=make('div','','Loading messages…');section.append(list);root.append(section);
      try {
        const {data,error}=await client.from(table).select('id,created_at,name,email,message').order('created_at',{ascending:false}).limit(100);
        if(error)throw error;
        if(!section.isConnected || state.tab!=='messages')return;
        list.replaceChildren();if(!data.length){list.textContent='No messages yet.';return;}
        data.forEach((m)=>{
          const box=make('article','message'),name=make('strong','',m.name),date=make('span','',' · '+new Date(m.created_at).toLocaleString()),mail=make('p'),a=make('a','',m.email);
          box.dataset.searchItem='';a.href=`mailto:${m.email}`;mail.append(a);
          const remove=make('button','small-button danger','DELETE');remove.type='button';
          remove.addEventListener('click',async()=>{
            if(!confirm('Permanently delete this message?'))return;remove.disabled=true;
            try {const result=await client.from(table).delete().eq('id',m.id).select('id').maybeSingle();if(result.error)throw result.error;if(!result.data)throw new Error('Message unavailable or already deleted.');box.remove();applySearch();message('Message deleted.');}
            catch(error){message(`Delete failed: ${error.message}`);remove.disabled=false;}
          });
          box.append(name,date,mail,make('p','',m.message),remove);list.append(box);
        });
        applySearch();
      } catch(error){if(section.isConnected)list.textContent=`Could not load messages: ${error.message}`;}
    }
    await Promise.all([
      inbox('portfolio_inquiries','Portfolio contact inbox','New messages arrive here after the contact form is securely configured.'),
      inbox('messages','Existing messages','Messages from the shared existing inbox. Its original insert policy is unchanged.'),
    ]);
  }
  async function drawPendingTestimonials(root) {
    const section=make('section','pending-reviews');
    section.append(make('h3','','Awaiting review'),make('p','section-intro','Submitted testimonials are private until you approve them. Search includes the 100 most recent pending submissions. This form has no spam protection; review each submission carefully.'));
    const list=make('div','','Loading submissions…'); section.append(list); root.append(section);
    try {
      const {data,error}=await client.from('testimonials').select('id,quote,name,role,relationship,created_at').eq('approved',false).order('created_at',{ascending:false}).limit(100);
      if (error) throw error;
      if (!section.isConnected) return;
      list.replaceChildren();
      if (!data.length) { list.append(make('p','section-intro','No testimonials awaiting review.')); return; }
      data.forEach((review)=>{
        const card=make('article','message'); card.dataset.searchItem='';
        card.append(make('strong','',review.name),make('span','',` · ${review.role} · ${review.relationship || 'Uncategorized'}`),make('p','',review.quote));
        const actions=make('div','card-actions');
        const approve=make('button','small-button',window.PORTFOLIO_FEATURES?.SHOW_TESTIMONIAL === true ? 'APPROVE & PUBLISH' : 'APPROVE'); approve.type='button';
        const reject=make('button','small-button danger','DELETE'); reject.type='button';
        const act=async (publish)=>{
          if (state.dirty) { message('Save or reload your content changes before reviewing a submission.'); return; }
          if (publish && ![review.name,review.role,review.quote].every((s)=>typeof s==='string' && s.trim())) { message('This submission is incomplete and cannot be published; delete it instead.'); return; }
          if (!confirm(publish ? 'Approve this testimonial and publish it on the site?' : 'Permanently delete this submitted testimonial?')) return;
          approve.disabled=true; reject.disabled=true; $('#save').disabled=true; $('#reload').disabled=true; $('#sign-out').disabled=true;
          try {
            let result;
            if (publish) {
              const order=Math.max(-1,...(state.data.testimonials||[]).map((t)=>Number.isFinite(t.sortOrder)?t.sortOrder:-1))+1;
              result=await client.from('testimonials').update({approved:true,sort_order:order}).eq('id',review.id).eq('approved',false).select('id,quote,name,role,relationship,sort_order').maybeSingle();
            } else {
              result=await client.from('testimonials').delete().eq('id',review.id).eq('approved',false).select('id').maybeSingle();
            }
            if (result.error) throw result.error;
            if (!result.data) throw new Error('Submission was already reviewed or is no longer available. Reload and try again.');
            if (publish) {
              state.data.testimonials.push({id:result.data.id,quote:result.data.quote,name:result.data.name,role:result.data.role,relationship:result.data.relationship || '',sortOrder:result.data.sort_order});
              state.persisted.testimonials.add(result.data.id);
            }
            if (state.tab==='testimonials') draw();
            message(publish ? (window.PORTFOLIO_FEATURES?.SHOW_TESTIMONIAL === true ? 'Approved and published.' : 'Approved. Testimonials are hidden on the website until enabled.') : 'Submission deleted.');
          } catch (error) { message(`Review failed: ${error.message}`); approve.disabled=false; reject.disabled=false; }
          finally { $('#save').disabled=false; $('#reload').disabled=false; $('#sign-out').disabled=false; }
        };
        approve.addEventListener('click',()=>act(true)); reject.addEventListener('click',()=>act(false));
        actions.append(approve,reject); card.append(actions); list.append(card);
      });
      applySearch();
    } catch (error) { if (section.isConnected) list.textContent=`Could not load submissions: ${error.message}`; }
  }
  function draw() {
    drawTabs(); const root=$('#editor'); root.replaceChildren();
    const title=sections.find(([id])=>id===state.tab)[1];
    $('#admin-search-label').textContent=`Search ${title}`;$('#admin-search-input').placeholder=`Search ${title.toLowerCase()}`;
    $('#admin-search-status').textContent='';
    if(state.tab==='messages'){drawMessages(root);return;}
    root.append(make('h2','',title));
    if(state.tab==='testimonials') drawPendingTestimonials(root);
    if(state.tab==='skills') root.append(make('p','section-intro','Planned skills stay off the portfolio. Change the progress and save to publish. This portfolio list is separate from the shared tech stack after your first save.'));
    if(['projects','skills','notes','testimonials'].includes(state.tab)){root.append(make('p','section-intro','Add, edit, reorder or remove items. Save to publish your changes.'));itemEditor(root,state.tab,{projects:'project',skills:'skill',notes:'note',testimonials:'testimonial'}[state.tab],{projects:'project',skills:'skill',notes:'note',testimonials:'testimonial'}[state.tab]);applySearch();return;}
    const obj=state.data[state.tab] || (state.data[state.tab]={});
    if(state.tab==='contact')root.append(make('p','section-intro','The contact form requires secure message submission and Turnstile setup before it can be enabled.'));
    root.append(fields(obj,specs[state.tab],true));applySearch();
  }
  function validate() {
    if((state.data.testimonials||[]).some((t)=>![t.quote,t.name,t.role].every((s)=>typeof s==='string'&&s.trim()))) return 'Every testimonial needs a quote, name and role.';
    const anchors=(state.data.notes||[]).map((n)=>n.anchor);
    if(anchors.some((a)=>!a||!/^[a-z0-9-]+$/.test(a)) || new Set(anchors).size!==anchors.length) return 'Each note needs a unique lowercase anchor using letters, numbers and hyphens.';
    if(['projects','skills','notes'].some((k)=>(state.data[k]||[]).some((i)=>!i.title || !i.title.trim()))) return 'Each project, skill and note needs a title.';
    return '';
  }
  async function load() {
    message('Loading…');
    try { const data=tursoEnabled ? await window.PortfolioData.loadTursoAdmin(client.call) : await window.PortfolioData.loadWithClient(client); state.data=data.content; state.updatedAt=data.updatedAt; state.dirty=false; state.changed.clear(); state.deleted={projects:[],skills:[],testimonials:[]}; state.persisted={projects:new Set(state.data.projects.map((x)=>x.id)),skills:new Set(state.data.skills.map((x)=>x.id)),testimonials:new Set((state.data.testimonials||[]).map((x)=>x.id))}; message(''); draw(); return true; } catch(error) { message(`Could not load content: ${error.message}`); return false; }
  }
  async function activate(session) {
    if(!session){show('#app',false);show('#login',true);return;}
    const {data:allowed,error}=await client.rpc('is_admin');
    if(error||allowed!==true){await client.auth.signOut();show('#app',false);show('#login',true);$('#login-status').textContent='This account is not approved as a portfolio admin.';return;}
    show('#login',false);show('#app',true);$('#signed-in').textContent=`Signed in as ${session.user.email}`; await load();
  }
  $('#login-form').addEventListener('submit',async(event)=>{event.preventDefault();$('#login-status').textContent='Signing in…';const button=event.currentTarget.querySelector('button');button.disabled=true;const {data,error}=await client.auth.signInWithPassword({email:$('#email').value.trim(),password:$('#password').value});$('#password').value='';button.disabled=false;if(error){$('#login-status').textContent='Sign-in failed. Check your email and password.';return;}$('#login-status').textContent='';await activate(data.session);});
  $('#sign-out').addEventListener('click',async()=>{if(state.dirty&&!confirm('Discard unsaved changes and sign out?'))return;const result=await client.auth.signOut();if(result.error){message('Could not sign out. Please try again.');return;}state.dirty=false;state.data=null;show('#app',false);show('#login',true);});
  $('#reload').addEventListener('click',()=>{if(!state.dirty||confirm('Discard unsaved changes and reload?'))load();});
  $('#save').addEventListener('click',async()=>{if(!state.data)return;const invalid=validate();if(invalid){message(invalid);return;}const button=$('#save');button.disabled=true;message('Saving…');try{const {data,error}=await client.rpc('save_portfolio_admin_v3',{p_data:{...state.data,_changedSections:[...state.changed]},p_deleted:state.deleted,p_expected:state.updatedAt});if(error)throw error;state.updatedAt=data;state.dirty=false;state.changed.clear();state.deleted={projects:[],skills:[],testimonials:[]};state.persisted={projects:new Set(state.data.projects.map((x)=>x.id)),skills:new Set(state.data.skills.map((x)=>x.id)),testimonials:new Set((state.data.testimonials||[]).map((x)=>x.id))};message('Saved and published. Refresh the website to see the changes.');}catch(error){message(`Save failed: ${error.message}`);}finally{button.disabled=false;}});
  window.addEventListener('beforeunload',(event)=>{if(state.dirty){event.preventDefault();event.returnValue='';}});
  client.auth.getSession().then(({data,error})=>{if(error){show('#login',true);$('#login-status').textContent='Could not restore your session.';return;}activate(data.session);});
})();
