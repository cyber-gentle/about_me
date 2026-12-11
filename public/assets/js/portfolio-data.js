/* Map the existing Supabase tables to the website's content format. */
window.PortfolioData = (() => {
  const clean = (v) => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  const pick = (value, key, fallback) => Object.prototype.hasOwnProperty.call(value, key) && value[key] != null ? value[key] : (fallback || '');
  const matching = (items, title) => (items || []).find((item) => (item.title || '').toLowerCase().replace(/s$/, '') === (title || '').toLowerCase().replace(/s$/, '')) || {};
  function compose(settings, projects, skills, testimonials, seed) {
    settings = clean(settings); seed = clean(seed);
    const projectMeta = clean(settings.projectMeta), skillMeta = clean(settings.skillMeta);
    return {
      profile: settings.profile || seed.profile || {}, contact: settings.contact || seed.contact || {}, notes: settings.notes || seed.notes || [],
      projects: (projects || []).map((row) => { const fallback=matching(seed.projects,row.title), meta=clean(projectMeta[row.id]); return {id:row.id,title:row.title,description:row.description,tags:row.tech||[],github:row.github_url||'',demo:row.url||'',imageUrl:row.image||'',category:pick(meta,'category',fallback.category),eyebrow:pick(meta,'eyebrow',fallback.eyebrow),details:pick(meta,'details',fallback.details),imageAlt:pick(meta,'imageAlt',fallback.imageAlt)}; }),
      // Once saved in this admin, the portfolio skill list is isolated from the shared tech_stack table.
      skills: Array.isArray(settings.portfolioSkills) ? settings.portfolioSkills : (skills || []).map((row) => { const fallback=matching(seed.skills,row.name), meta=clean(skillMeta[row.id]); const status=meta.status || (typeof meta.learning==='boolean' ? (meta.learning ? 'learning' : 'learned') : (fallback.status || (fallback.learning ? 'learning' : 'learned'))); return {id:row.id,title:row.name,abbreviation:row.short||'',category:pick(meta,'category',fallback.category||'infra'),description:pick(meta,'description',fallback.description),footer:pick(meta,'footer',fallback.footer),status,learning:status !== 'learned',logoUrl:pick(meta,'logoUrl',''),localLogo:pick(meta,'localLogo',fallback.localLogo)}; }).concat(seed.additionalSkills || []),
      testimonials: (testimonials || []).map((row) => ({id:row.id, quote:row.quote, name:row.name, role:row.role, relationship:row.relationship || '', sortOrder:row.sort_order})),
    };
  }
  async function loadWithClient(client) {
    const [setting,projects,skills,testimonials,seed] = await Promise.all([
      client.from('site_settings').select('value,updated_at').eq('key','portfolio_v2').maybeSingle(),
      client.from('projects').select('id,title,description,tech,image,url,github_url,sort_order').order('sort_order'),
      client.from('tech_stack').select('id,name,short,icon,sort_order').order('sort_order'),
      client.from('testimonials').select('id,quote,name,role,relationship,sort_order').eq('approved',true).order('sort_order').order('id'),
      fetch('/portfolio-seed.json').then((r)=>{if(!r.ok)throw new Error('Portfolio seed unavailable');return r.json();}),
    ]);
    for(const result of [setting,projects,skills,testimonials]) if(result.error) throw result.error;
    if(!setting.data) throw new Error('Portfolio database setup has not been completed.');
    return {content:compose(setting.data.value,projects.data,skills.data,testimonials.data,seed),updatedAt:setting.data.updated_at};
  }
  async function loadPublic(url,key) {
    const base=url.replace(/\/$/,''); const headers=key.startsWith('sb_publishable_')?{apikey:key}:{apikey:key,Authorization:`Bearer ${key}`};
    const get=async(path)=>{const r=await fetch(`${base}/rest/v1/${path}`,{headers});if(!r.ok)throw new Error(`Supabase request failed (${r.status})`);return r.json();};
    const [settings,projects,skills,testimonials,seed] = await Promise.all([
      get('site_settings?key=eq.portfolio_v2&select=value,updated_at'),
      get('projects?select=id,title,description,tech,image,url,github_url,sort_order&order=sort_order.asc'),
      get('tech_stack?select=id,name,short,icon,sort_order&order=sort_order.asc'),
      get('testimonials?select=id,quote,name,role,relationship,sort_order&approved=eq.true&order=sort_order.asc,id.asc'),
      fetch('/portfolio-seed.json').then((r)=>{if(!r.ok)throw new Error('Portfolio seed unavailable');return r.json();}),
    ]);
    if(!settings.length)throw new Error('Portfolio database setup has not been completed');
    return compose(settings[0].value,projects,skills,testimonials,seed);
  }
  async function loadTurso() {
    const [response,seedResponse] = await Promise.all([fetch('/api/turso-content'), fetch('/portfolio-seed.json')]);
    if (!response.ok || !seedResponse.ok) throw new Error('Portfolio content unavailable');
    const data = await response.json(), seed = await seedResponse.json();
    if (!data || !data.settings || !Array.isArray(data.projects) || !Array.isArray(data.skills) || !Array.isArray(data.testimonials)) throw new Error('Invalid portfolio content');
    return compose(data.settings,data.projects,data.skills,data.testimonials,seed);
  }
  async function loadTursoAdmin(call) {
    const [data, seed] = await Promise.all([call('load'),fetch('/portfolio-seed.json').then(r=>{if(!r.ok)throw new Error('Portfolio seed unavailable');return r.json();})]);
    return {content:compose(data.settings,data.projects,data.skills,data.testimonials,seed),updatedAt:data.updatedAt};
  }
  return {compose,loadWithClient,loadPublic,loadTurso,loadTursoAdmin};
})();
