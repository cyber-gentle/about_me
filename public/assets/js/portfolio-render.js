/* Public Supabase content. All editable text is inserted as text, not HTML. */
(() => {
  const sb = window.PORTFOLIO_SUPABASE || {};
  const tursoEnabled = window.PORTFOLIO_PROVIDER === 'turso';
  const supabaseEnabled = /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(sb.url || '') && typeof sb.anonKey === 'string' && sb.anonKey.length > 10;
  const finishLoading = (reason) => { if (window.portfolioLoadState) window.portfolioLoadState.finish(reason); };
  if ((!supabaseEnabled && !tursoEnabled) || !window.PortfolioData) { finishLoading('unavailable'); return; }

  const one = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const set = (selector, value, root = document) => { const el = one(selector, root); if (el && typeof value === 'string' && value.trim()) el.textContent = value; };
  const el = (tag, className, value) => { const node = document.createElement(tag); if (className) node.className = className; if (value != null) node.textContent = value; return node; };
  const safeUrl = (value) => {
    if (typeof value !== 'string' || !value.trim()) return '';
    try { const u = new URL(value, location.origin); return ['https:', 'http:'].includes(u.protocol) ? u.href : ''; } catch { return ''; }
  };
  const link = (text, href, className) => { const a = el('a', className, text); a.href = href; return a; };
  const external = (text, href) => { const a = link(text, href); a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; };
  const slug = (value, i) => /^[a-z0-9-]+$/.test(value || '') ? value : `note-${i + 1}`;
  const tags = (items, className) => { const box = el('div', className); (items || []).forEach((tag) => box.append(el('span', '', tag))); return box; };

  function profile(data) {
    if (!data) return;
    if (typeof data.name === 'string' && data.name.trim()) {
      const parts = data.name.trim().split(/\s+/);
      all('.brand-name, #hero-title').forEach((node) => {
        node.replaceChildren();
        if (node.id === 'hero-title') { node.append(el('span', '', parts[0].toUpperCase()), el('span', '', parts.slice(1).join(' ').toUpperCase())); }
        else { node.append(document.createTextNode(parts[0].toUpperCase()), document.createElement('br'), document.createTextNode(parts.slice(1).join(' ').toUpperCase())); }
      });
      set('.photo-caption span:first-child', data.name.toUpperCase());
      all('.site-footer > span:first-child').forEach((node) => { const last = node.lastChild; if (last && last.nodeType === Node.TEXT_NODE) last.textContent = ` ${data.name}`; });
      const brand = one('.brand'); if (brand) brand.setAttribute('aria-label', `${data.name} home`);
    }
    if (typeof data.role === 'string' && data.role.trim()) set('.hero-note--left', data.role.toUpperCase());
    set('.hero-statement', data.heroStatement);
    set('.about-section .about-lead', data.aboutLead);
    set('.about-section .about-content p:nth-child(2)', data.bio);
    set('.about-section .about-notes article:nth-child(3) p', data.focus);
    set('.home-about-copy .home-lead', data.aboutLead);
    set('.home-about-copy p:nth-child(2)', data.homeBio);
    if (location.pathname.replace(/\/+$/, '') === '/about') set('.route-intro > p', data.aboutIntro);
    const portrait = safeUrl(data.portraitUrl);
    if (portrait) all('img[src="/abraham-portrait.jpg"]').forEach((img) => { img.src = portrait; img.alt = data.portraitAlt || 'Portrait'; });
    const resume = safeUrl(data.resumeUrl);
    if (resume) all('a[href="/Abraham-David-Resume.pdf"]').forEach((a) => { a.href = resume; });
  }
  function testimonials(items) {
    if (!Array.isArray(items)) return;
    const valid = items.filter((t) => t && [t.quote,t.name,t.role].every((s) => typeof s === 'string' && s.trim()));
    const preview = one('.testimonial-section');
    if (preview) {
      preview.hidden = valid.length === 0;
      if (valid.length) {
        const data = valid[0];
        set('.testimonial-card blockquote', data.quote, preview);
        set('.testimonial-who strong', data.name, preview);
        set('.testimonial-who div span', data.role, preview);
        set('.testimonial-badge', initials(data), preview);
      }
    }
    const grid = one('.testimonials-grid');
    if (!grid) return;
    grid.replaceChildren();
    const filters = document.querySelectorAll('.testimonial-filters button');
    const pagination = one('.testimonial-pagination');
    const previous = one('[data-page="previous"]', pagination);
    const next = one('[data-page="next"]', pagination);
    const pageStatus = one('.testimonial-page-status', pagination);
    const pageSize = 5;
    const carousel = one('.testimonial-carousel-controls');
    const carouselPrev = one('[data-carousel="previous"]', carousel);
    const carouselNext = one('[data-carousel="next"]', carousel);
    const carouselStatus = one('.testimonial-carousel-status', carousel);
    let currentPage = 0, currentFilter = 'all', activeCard = 0;
    const selectCard = (index) => {
      const cards=[...grid.querySelectorAll('.testimonial-card')];
      if (!cards.length) return;
      activeCard=Math.max(0,Math.min(index,cards.length - 1));
      cards.forEach((card, i) => {
        card.classList.toggle('is-focused',i === activeCard);
        if (i !== activeCard && card.classList.contains('is-expanded')) {
          card.classList.remove('is-expanded');
          const button=one('.testimonial-read-more',card); button.setAttribute('aria-expanded','false'); button.textContent='READ MORE';
        }
      });
      carouselPrev.disabled=activeCard===0; carouselNext.disabled=activeCard===cards.length-1;
      carouselStatus.textContent=`${activeCard+1} of ${cards.length}`;
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(measureQuotes);
    };
    const scrollToCard = (index) => {
      const cards=grid.querySelectorAll('.testimonial-card');
      if (!cards.length) return;
      const nextIndex=Math.max(0,Math.min(index,cards.length-1));
      selectCard(nextIndex);
      const left=grid.scrollLeft + cards[nextIndex].getBoundingClientRect().left - grid.getBoundingClientRect().left;
      if (typeof grid.scrollTo === 'function') grid.scrollTo({left,behavior:window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
    };
    carouselPrev.addEventListener('click',()=>scrollToCard(activeCard-1));
    carouselNext.addEventListener('click',()=>scrollToCard(activeCard+1));
    grid.addEventListener('scroll',()=>{
      if (!window.matchMedia || !window.matchMedia('(max-width: 700px)').matches) return;
      const cards=[...grid.querySelectorAll('.testimonial-card')];
      const left=grid.getBoundingClientRect().left;
      if (cards.length) selectCard(cards.reduce((best, card, i)=>Math.abs(card.getBoundingClientRect().left-left)<Math.abs(cards[best].getBoundingClientRect().left-left)?i:best,0));
    },{passive:true});
    const measureQuotes = () => {
      grid.querySelectorAll('.testimonial-card').forEach((card) => {
        const quote=one('.testimonial-quote',card), button=one('.testimonial-read-more',card);
        if (!quote || !button) return;
        const expanded=card.classList.contains('is-expanded');
        card.classList.remove('is-expanded','is-short');
        // Compare actual line-box heights, not scrollHeight: oversized decorative
        // quote marks may paint outside a short quote without adding text lines.
        const bounds=quote.getBoundingClientRect();
        if (!bounds.width || !bounds.height) { if (expanded) card.classList.add('is-expanded'); return; }
        let overflow=false;
        if (bounds.width > 0 && bounds.height > 0) {
          const measure=quote.cloneNode(true);
          measure.removeAttribute('id');
          Object.assign(measure.style,{position:'fixed',left:'-10000px',top:'0',width:`${bounds.width}px`,visibility:'hidden',pointerEvents:'none',display:'block',overflow:'visible',height:'auto'});
          measure.style.setProperty('-webkit-line-clamp','unset');
          quote.parentNode.append(measure);
          overflow=measure.getBoundingClientRect().height > bounds.height + 1;
          measure.remove();
        }
        card.classList.toggle('is-short',!overflow);
        if (expanded && overflow) card.classList.add('is-expanded');
        button.hidden=!overflow;
        const isExpanded=card.classList.contains('is-expanded');
        button.setAttribute('aria-expanded',String(isExpanded));
        button.textContent=isExpanded?'READ LESS':'READ MORE';
      });
    };
    window.addEventListener('resize',measureQuotes);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureQuotes);
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(measureQuotes).observe(grid);
    const renderList = () => {
      grid.replaceChildren();
      grid.style.setProperty('--stack-depth', '0');
      grid.scrollLeft=0; carousel.hidden=true;
      const shown = valid.filter((data) => currentFilter === 'all' || (currentFilter === 'other' ? !['client','colleague','collaborator'].includes(data.relationship) : data.relationship === currentFilter));
      const pageCount = Math.ceil(shown.length / pageSize);
      currentPage = Math.max(0, Math.min(currentPage, pageCount - 1));
      pagination.hidden = pageCount <= 1;
      previous.disabled = currentPage === 0;
      next.disabled = currentPage >= pageCount - 1;
      pageStatus.textContent = pageCount ? `Page ${currentPage + 1} of ${pageCount}` : '';
      if (!shown.length) { grid.append(el('p','testimonials-empty', currentFilter === 'all' ? 'No testimonials to share just yet.' : 'No testimonials in this category yet.')); return; }
      const pageItems = shown.slice(currentPage * pageSize, (currentPage + 1) * pageSize);
      grid.style.setProperty('--stack-depth', String(pageItems.length - 1));
      const cards = [];
      pageItems.forEach((data, index) => {
        const card=el('article','testimonial-card');
        card.style.setProperty('--stack-index',String(index));
        card.style.setProperty('--stack-delay',`${index * 110}ms`);
        card.style.setProperty('--fan-angle',`${(index - (pageItems.length - 1) / 2) * 1.4}deg`);
        cards.push(card);
        card.tabIndex=0; card.setAttribute('aria-label', `Testimonial from ${data.name}`);
        card.addEventListener('mouseenter',()=>selectCard(index));
        card.addEventListener('focusin',()=>selectCard(index));
        card.addEventListener('pointerdown',()=>selectCard(index));
        card.addEventListener('transitionend',measureQuotes);
        const summary=el('div','testimonial-summary');
        const who=el('div','testimonial-who');
        const badge=el('span','testimonial-badge',initials(data)); badge.setAttribute('aria-hidden','true');
        const person=el('div'); person.append(el('strong','',data.name),el('span','',data.role));
        const relation=el('span','testimonial-relationship',({client:'Client',colleague:'Colleague',collaborator:'Collaborator',other:'Other'})[data.relationship] || 'Uncategorized');
        who.append(badge,person,relation);
        const quote=el('blockquote','testimonial-quote',data.quote);
        quote.id=`testimonial-quote-${index}`;
        const more=el('button','testimonial-read-more','READ MORE'); more.type='button'; more.hidden=true;
        more.setAttribute('aria-expanded','false'); more.setAttribute('aria-controls',quote.id);
        more.addEventListener('click', () => {
          const expanded=card.classList.toggle('is-expanded');
          more.setAttribute('aria-expanded',String(expanded)); more.textContent=expanded?'READ LESS':'READ MORE';
        });
        summary.append(who,quote,more); card.append(summary);
        grid.append(card);
      });
      carousel.hidden=pageItems.length <= 1;
      selectCard(0);
      measureQuotes();
    };
    filters.forEach((button) => button.addEventListener('click', () => {
      filters.forEach((item) => { const active=item===button; item.classList.toggle('is-selected',active); item.setAttribute('aria-pressed',String(active)); });
      currentFilter = button.dataset.relationship;
      currentPage = 0;
      renderList();
    }));
    previous.addEventListener('click', () => { if (currentPage > 0) { currentPage--; renderList(); } });
    next.addEventListener('click', () => { currentPage++; renderList(); });
    renderList();
  }
  function initials(data) { return data.name.trim().split(/\s+/).slice(0,2).map((part)=>part[0]).join('').toUpperCase(); }
  function contact(data) {
    if (!data) return;
    set('.contact-content > p', data.introduction);
    if (location.pathname.replace(/\/+$/, '') === '/contact') set('.route-intro > p', data.introduction);
    set('.home-contact-grid > div > p', data.introduction);
    set('.contact-location', data.location);
    const email = typeof data.email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) ? data.email : '';
    if (email) all('a[href^="mailto:"]').forEach((a) => { a.href = `mailto:${email}`; if (a.classList.contains('contact-email') || a.classList.contains('home-contact-email')) a.textContent = `${email} ↗`; });
    [['github', 'a[href="https://github.com/cyber-gentle"]'], ['linkedin', 'a[href^="https://www.linkedin.com/"]']].forEach(([key, selector]) => { const u = safeUrl(data[key]); if (u) all(selector).forEach((a) => { a.href = u; if (a.classList.contains('contact-email')) a.textContent = `${key.toUpperCase()} ↗`; }); });
    // Enable only after the protected inbox, Turnstile, rate limiting and deployment are verified.
    if ((supabaseEnabled || tursoEnabled) && sb.secureContactReady === true && /^[a-zA-Z0-9_-]+$/.test(sb.turnstileSiteKey || '') && one('#contact-form-slot')) {
      supabaseContactForm(one('#contact-form-slot'));
    }
  }
  function supabaseContactForm(container) {
    const form=el('form','cms-contact-form contact-step-form'); form.setAttribute('aria-label','Contact form');
    const caption=el('div','contact-step-caption'); caption.setAttribute('aria-live','polite');
    const first=el('div','contact-form-step'), second=el('div','contact-form-step'); second.hidden=true;
    const label=el('label','','Message'), text=el('textarea'); text.name='message'; text.rows=5; text.maxLength=5000; text.required=true; text.placeholder='Tell me about your idea…'; label.append(text);
    const next=el('button','button button--dark','NEXT (1/2) ↗'); next.type='button'; first.append(label,next);
    [['name','Name','text',150],['email','Email','email',254]].forEach(([name,title,type,max])=>{
      const wrapper=el('label','',title),input=el('input');input.name=name;input.type=type;input.autocomplete=name;input.maxLength=max;input.required=true;wrapper.append(input);second.append(wrapper);
    });
    const trap=el('label','cms-honeypot','Leave this field empty'),trapInput=el('input');trapInput.name='website';trapInput.tabIndex=-1;trapInput.autocomplete='off';trap.append(trapInput);second.append(trap);
    const captcha=el('div','cms-captcha');second.append(captcha);
    const actions=el('div','contact-step-actions'),back=el('button','contact-back','← BACK'),submit=el('button','button button--dark','SEND (2/2) ↗');back.type='button';submit.type='submit';actions.append(back,submit);second.append(actions);
    const status=el('p','cms-form-note');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
    form.append(caption,first,second,status);container.replaceChildren(form);
    function showStep(step,focus) {
      first.hidden=step!==1;second.hidden=step!==2;
      caption.replaceChildren(document.createTextNode(step===1?'YOUR MESSAGE':'YOUR DETAILS'),el('span','',step===1?'01 / 02':'02 / 02'));
      if(focus)(step===1?text:second.querySelector('input[name="name"]')).focus();
    }
    showStep(1,false);
    let token='',widget,loaded=false;
    const render=()=>{if(!window.turnstile || widget!=null)return;widget=window.turnstile.render(captcha,{sitekey:sb.turnstileSiteKey,callback:value=>{token=value;},'expired-callback':()=>{token='';},'error-callback':()=>{token='';status.textContent='Spam check unavailable. Please use the email link.';}});};
    function loadCaptcha(){
      if(loaded)return;loaded=true;
      if(window.turnstile){render();return;}
      const script=el('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.defer=true;script.onload=render;script.onerror=()=>{loaded=false;status.textContent='Spam check unavailable. Please use the email link.';};document.head.append(script);
    }
    next.addEventListener('click',()=>{if(!text.reportValidity())return;status.textContent='';showStep(2,true);loadCaptcha();});
    back.addEventListener('click',()=>{status.textContent='';showStep(1,true);});
    form.addEventListener('submit',async(event)=>{
      event.preventDefault();if(!form.reportValidity())return;
      if(!token){status.textContent='Please complete the spam check.';return;}
      submit.disabled=true;next.disabled=true;back.disabled=true;status.textContent='Sending…';
      try {
        const values=new FormData(form);
        const response=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:values.get('name'),email:values.get('email'),message:values.get('message'),website:values.get('website'),token})});
        if(response.status===429)throw new Error('Too many requests. Please wait a minute and try again.');
        const result=await response.json().catch(()=>({}));if(!response.ok)throw new Error(result.error||'Unable to send. Please use email instead.');
        form.reset();showStep(1,false);status.textContent='Message sent. Thank you!';
      } catch(error) { status.textContent=error.message||'Unable to send. Please use email instead.'; }
      finally {token='';if(window.turnstile && widget!=null)window.turnstile.reset(widget);submit.disabled=false;next.disabled=false;back.disabled=false;}
    });
  }
  function projects(items) {
    if (!Array.isArray(items)) return;
    const work = one('.work-section');
    if (work) {
      const previews = new Map(all('.case-card', work).map((c) => [(one('h3',c)?.textContent || '').replace(/\.$/,'').trim().toLowerCase(), one('.case-preview',c)?.cloneNode(true)]));
      all('.case-card', work).forEach((c) => c.remove());
      items.forEach((p, i) => {
        const card = el('article', `case-card ${i % 2 ? 'case-card--yellow' : 'case-card--coral'}`);
        const copy = el('div', 'case-copy'); const top = el('div', 'case-topline'); top.append(el('span', '', `✦ PROJECT ${String(i + 1).padStart(2, '0')}`), el('span', '', p.category || 'BUILD'));
        const title = el('h3', '', p.title || 'Untitled'); title.append(el('span', '', '.'));
        copy.append(top, el('p', 'case-eyebrow', p.eyebrow || ''), title, el('p', 'case-description', p.description || ''), tags(p.tags, 'case-tags'));
        if (p.details) { const details = el('details', 'case-details'); details.append(el('summary', '', 'EXPLORE THE BUILD ↘'), el('p', '', p.details)); copy.append(details); }
        const links = el('div', 'case-links'); const github = safeUrl(p.github), demo = safeUrl(p.demo); if (github) links.append(external('GITHUB ↗', github)); if (demo) links.append(external('LIVE DEMO ↗', demo)); copy.append(links);
        let preview = el('div', 'case-preview cms-project-preview'); const image = safeUrl(p.imageUrl);
        if (image) { const img = el('img'); img.src = image; img.alt = p.imageAlt || p.title || 'Project image'; img.loading = 'lazy'; preview.append(img); }
        else if (previews.has((p.title || '').trim().toLowerCase())) preview = previews.get(p.title.trim().toLowerCase());
        else { const poster = el('div', 'cms-project-poster'); poster.append(el('span', '', p.category || 'PROJECT'), el('strong', '', p.title || 'Untitled'), el('span', '', 'BUILT WITH INTENT ✳')); preview.append(poster); }
        card.append(copy, preview); work.append(card);
      });
      set('.route-intro-note', `${items.length} BUILDS / SOURCE AND LIVE DEMOS WHERE AVAILABLE`);
    }
    const grid = one('.home-build-grid');
    if (grid) { grid.replaceChildren(); items.slice(0, 2).forEach((p, i) => { const card = el('article', `home-build-card ${i % 2 ? 'home-build-card--yellow' : 'home-build-card--coral'}`); const top = el('div', 'home-build-top'); top.append(el('span', '', p.category || 'PROJECT'), el('span', '', '✳')); const h = el('h3', '', p.title || 'Untitled'); h.append(el('span', '', '.')); card.append(top, h, el('p', '', p.description || ''), tags((p.tags || []).slice(0, 3), 'home-build-tags'), link('EXPLORE THE BUILD ↗', '/work/')); grid.append(card); }); }
  }
  function skills(items) {
    if (!Array.isArray(items)) return;
    const statusOf = (s) => s.status || (s.learning ? 'learning' : 'learned');
    const visible = items.filter((s) => statusOf(s) !== 'planned');
    const groupOf = (skill) => statusOf(skill) === 'learned' ? 'learned' : 'learning';
    const groups = [['learned',''],['learning','LEARNING']];
    const grid = one('#skill-grid');
    if (grid) {
      grid.replaceChildren();
      groups.forEach(([status,label]) => {
        const group = visible.filter((s)=>groupOf(s) === status);
        if (!group.length) return;
        if (label) { const heading = el('h3','skill-group-heading',label); heading.dataset.skillGroup=status; grid.append(heading); }
        group.forEach((s) => {
          const card = el('article','skill-card'); card.dataset.category=s.category || 'infra'; card.dataset.skillGroup=status;
          const h=el('h3','skill-tech-heading'); const image=safeUrl(s.logoUrl)||(/^[a-z0-9-]+\.svg$/i.test(s.localLogo||'')?`/assets/tech-logos/${s.localLogo}`:'');
          if(image){const icon=el('span','skill-tech-icon');const img=el('img');img.src=image;img.alt='';img.setAttribute('aria-hidden','true');img.loading='lazy';icon.append(img);h.append(icon);}
          h.append(document.createTextNode(s.title||'Skill'));card.append(h);
          if(status==='learning')card.append(el('span','skill-learning','LEARNING'));
          card.append(el('p','',s.description||''));const foot=el('div','skill-card-foot');foot.append(el('span','',s.footer||''),el('b','',s.abbreviation||''));card.append(foot);grid.append(card);
        });
      });
      all('.filter-button').forEach((button)=>{const count=button.dataset.filter==='all'?visible.length:visible.filter((s)=>s.category===button.dataset.filter).length;const span=one('span',button);if(span)span.textContent=String(count).padStart(2,'0');});
      const selected=one('.filter-button.is-selected');if(selected)selected.click();
    }
    const resumeSkills=one('#resume-skills');
    if (resumeSkills) {
      resumeSkills.replaceChildren();
      groups.forEach(([status,label])=>{
        const names=visible.filter((skill)=>groupOf(skill)===status).map((skill)=>skill.title).filter(Boolean);
        if (!names.length) return;
        const p=el('p'); if(label)p.append(el('strong','',label),document.createElement('br')); p.append(document.createTextNode(names.join(', '))); resumeSkills.append(p);
      });
    }
    const home=one('.home-skills-grid');
    if (home) {
      const homeSkills=visible.slice(0,6);
      const python=visible.find((s)=>(s.title||'').trim().toLowerCase()==='python');
      const typescriptIndex=homeSkills.findIndex((s)=>(s.title||'').trim().toLowerCase()==='typescript');
      if (python && typescriptIndex !== -1) {
        if (homeSkills.includes(python)) {
          homeSkills.splice(typescriptIndex,1);
          const next=visible.find((skill)=>!homeSkills.includes(skill) && (skill.title||'').trim().toLowerCase()!=='typescript');
          if (next) homeSkills.push(next);
        } else homeSkills[typescriptIndex]=python;
      }
      home.replaceChildren();homeSkills.forEach((s)=>{const card=el('div','home-skill');const image=safeUrl(s.logoUrl)||(/^[a-z0-9-]+\.svg$/i.test(s.localLogo||'')?`/assets/tech-logos/${s.localLogo}`:'');if(image){const img=el('img');img.src=image;img.alt='';img.width=30;img.height=30;card.append(img);}card.append(el('strong','',s.title||'Skill'),el('span','',groupOf(s)==='learning'?'LEARNING':(s.footer||'')));home.append(card);});
    }
  }
  function notes(items) {
    if (!Array.isArray(items)) return;
    const cards = one('.blog-grid'), articles = one('.article-grid');
    if (!cards || !articles) return;
    cards.replaceChildren(); articles.replaceChildren();
    items.forEach((n, i) => {
      const id = slug(n.anchor, i), label = `NOTE ${String(i + 1).padStart(2, '0')} · ${n.category || 'NOTE'}`;
      const card = el('article', `blog-card ${i % 2 ? 'blog-card--white' : 'blog-card--yellow'}`); card.append(el('span', 'blog-label', label), el('h3', '', n.title || 'Untitled'), el('p', '', n.summary || ''), link('READ THE NOTE ↘', `#${id}`, 'blog-link')); cards.append(card);
      const article = el('article'); article.id = id; article.append(el('span', '', label), el('h3', '', n.title || 'Untitled')); (n.paragraphs || []).forEach((p) => article.append(el('p', '', p))); articles.append(article);
    });
    set('.route-intro-note', `${items.length} NOTES / MORE QUESTIONS THAN ANSWERS`);
    if (location.hash) { const target = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (target) target.scrollIntoView(); }
  }
  const request = tursoEnabled ? window.PortfolioData.loadTurso() : window.PortfolioData.loadPublic(sb.url, sb.anonKey);
  request.then((result) => {
    if (!result || window.portfolioLoadState?.timedOut) return; profile(result.profile); testimonials(result.testimonials); contact(result.contact); projects(result.projects); skills(result.skills); notes(result.notes);
  }).catch((error) => { console.warn('Portfolio content unavailable; showing local content.', error); finishLoading('unavailable'); }).finally(() => finishLoading());
})();
