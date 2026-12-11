'use strict';
// These functions MUST only be called after server-side admin authorization.
const {mapMedia}=require('./media.cjs');
const SECTIONS=new Set(['profile','contact','notes','skills','projects','testimonials']);
const STATUSES=new Set(['planned','learning','used_learning','learned']);
const RELATIONSHIPS=new Set(['','client','colleague','collaborator','other']);
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isObj=x=>x && typeof x==='object' && !Array.isArray(x);
function str(x,required=false,max=10000){if(typeof x!=='string'||x.length>max||(required&&!x.trim()))throw new Error('Invalid content');return x;}
function id(x){if(typeof x!=='string'||!UUID.test(x))throw new Error('Invalid identifier');return x;}
function list(x){if(!Array.isArray(x)||x.length>500)throw new Error('Invalid list');return x;}
function object(x){if(!isObj(x))throw new Error('Invalid content');return x;}
function parse(x){try{return JSON.parse(x)}catch{throw new Error('Invalid stored content')}}
function uniqueIds(items){const ids=items.map(x=>id(object(x).id));if(new Set(ids).size!==ids.length)throw new Error('Duplicate identifier');}
function versionAfter(value){const old=Date.parse(value);return new Date(Math.max(Date.now(),Number.isFinite(old)?old+1:0)).toISOString();}

async function readAdmin(client){
 const [settings,projects,skills,testimonials]=await client.batch([
  {sql:'SELECT value,updated_at FROM site_settings WHERE key=?',args:['portfolio_v2']},
  'SELECT id,title,description,tech,image,url,github_url,sort_order FROM projects ORDER BY sort_order,id',
  'SELECT id,name,short,icon,sort_order FROM tech_stack ORDER BY sort_order,id',
  'SELECT id,quote,name,role,relationship,sort_order FROM testimonials WHERE approved=1 ORDER BY sort_order,id',
 ],'read');
 if(settings.rows.length!==1)throw new Error('Portfolio settings unavailable');
 const values=object(parse(settings.rows[0].value));
 return {settings:mapMedia(values),updatedAt:settings.rows[0].updated_at,projects:projects.rows.map(r=>({...r,image:mapMedia(r.image),tech:parse(r.tech)})),skills:skills.rows.map(r=>({...r})),testimonials:testimonials.rows.map(r=>({...r}))};
}
async function saveAdmin(client,{data,deleted,expected}){
 object(data);object(deleted);str(expected,true,128);const changes=list(data._changedSections);
 if(new Set(changes).size!==changes.length||changes.some(x=>!SECTIONS.has(x)))throw new Error('Invalid changed sections');
 const tx=await client.transaction('write');
 try {
  const found=await tx.execute({sql:'SELECT value,updated_at FROM site_settings WHERE key=?',args:['portfolio_v2']});
  if(found.rows.length!==1||found.rows[0].updated_at!==expected)throw new Error('Content changed elsewhere. Reload before saving.');
  const settings=object(parse(found.rows[0].value)), now=new Date().toISOString();
  for(const key of ['profile','contact'])if(changes.includes(key))settings[key]=object(data[key]);
  if(changes.includes('notes')){
   const notes=list(data.notes),seen=new Set();for(const n of notes){object(n);str(n.title,true,300);str(n.anchor,true,120);if(!/^[a-z0-9-]+$/.test(n.anchor)||seen.has(n.anchor))throw new Error('Invalid note anchor');seen.add(n.anchor);list(n.paragraphs).forEach(p=>str(p,false,10000));}settings.notes=notes;
  }
  if(changes.includes('skills')){
   const skills=list(data.skills);uniqueIds(skills);for(const x of skills){str(x.title,true,300);if(!STATUSES.has(x.status))throw new Error('Invalid skill status');}settings.portfolioSkills=skills;
  }
  if(changes.includes('projects')){
   const projects=list(data.projects);uniqueIds(projects);const meta={};
   for(const [order,p] of projects.entries()){
    const pid=id(p.id);str(p.title,true,300);const tags=list(p.tags);tags.forEach(t=>str(t,true,150));
    const get=(k,max=10000)=>str(p[k]??'',false,max);
    const r=await tx.execute({sql:`INSERT INTO projects(id,title,description,tech,stars,image,url,sort_order,created_at,github_url) VALUES(?,?,?,?,0,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,description=excluded.description,tech=excluded.tech,image=excluded.image,url=excluded.url,sort_order=excluded.sort_order,github_url=excluded.github_url`,args:[pid,p.title,get('description'),JSON.stringify(tags),get('imageUrl',2048),get('demo',2048),order,now,get('github',2048)]});
    if(!r.rowsAffected)throw new Error('Project save failed');
    meta[pid]={category:get('category',300),eyebrow:get('eyebrow',1000),details:get('details'),imageAlt:get('imageAlt',1000)};
   }
   for(const x of list(deleted.projects??[]))await tx.execute({sql:'DELETE FROM projects WHERE id=?',args:[id(x)]});
   settings.projectMeta=meta;
  }
  if(changes.includes('testimonials')){
   const testimonials=list(data.testimonials);uniqueIds(testimonials);
   for(const [order,t] of testimonials.entries()){
    const tid=id(t.id),quote=str(t.quote,true,5000),name=str(t.name,true,150),role=str(t.role,true,150),relationship=t.relationship??'';
    if(!RELATIONSHIPS.has(relationship))throw new Error('Invalid relationship');
    const r=await tx.execute({sql:`INSERT INTO testimonials(id,quote,name,role,sort_order,created_at,approved,relationship) VALUES(?,?,?,?,?,?,1,?) ON CONFLICT(id) DO UPDATE SET quote=excluded.quote,name=excluded.name,role=excluded.role,sort_order=excluded.sort_order,relationship=excluded.relationship WHERE testimonials.approved=1`,args:[tid,quote,name,role,order,now,relationship||null]});
    if(r.rowsAffected!==1)throw new Error('A testimonial is pending review; reload before saving.');
   }
   for(const x of list(deleted.testimonials??[]))await tx.execute({sql:'DELETE FROM testimonials WHERE id=? AND approved=1',args:[id(x)]});
  }
  const next=versionAfter(expected);
  const updated=await tx.execute({sql:'UPDATE site_settings SET value=?,updated_at=? WHERE key=? AND updated_at=?',args:[JSON.stringify(settings),next,'portfolio_v2',expected]});
  if(updated.rowsAffected!==1)throw new Error('Content changed elsewhere. Reload before saving.');
  await tx.commit();return next;
 }catch(e){try{await tx.rollback()}catch{}throw e}finally{tx.close()}
}
async function listMessages(client,table){if(!['portfolio_inquiries','messages'].includes(table))throw new Error('Invalid inbox');const r=await client.execute({sql:`SELECT id,created_at,name,email,message FROM ${table} ORDER BY created_at DESC LIMIT 100`,args:[]});return r.rows.map(x=>({...x}));}
async function deleteMessage(client,table,messageId){if(!['portfolio_inquiries','messages'].includes(table))throw new Error('Invalid inbox');const r=await client.execute({sql:`DELETE FROM ${table} WHERE id=?`,args:[id(messageId)]});return r.rowsAffected===1;}
async function listPending(client){const r=await client.execute('SELECT id,quote,name,role,relationship,created_at FROM testimonials WHERE approved=0 ORDER BY created_at DESC LIMIT 100');return r.rows.map(x=>({...x}));}
async function reviewTestimonial(client,reviewId,approve){
 id(reviewId);if(typeof approve!=='boolean')throw new Error('Invalid decision');
 const tx=await client.transaction('write');try{
  let r;if(approve){r=await tx.execute({sql:"UPDATE testimonials SET approved=1,sort_order=(SELECT COALESCE(MAX(sort_order),-1)+1 FROM testimonials WHERE approved=1) WHERE id=? AND approved=0 AND length(trim(name))>0 AND length(trim(role))>0 AND length(trim(quote))>0 RETURNING id,quote,name,role,relationship,sort_order",args:[reviewId]});}
  else r=await tx.execute({sql:'DELETE FROM testimonials WHERE id=? AND approved=0 RETURNING id',args:[reviewId]});
  if(r.rows.length!==1)throw new Error('Submission unavailable or incomplete');await tx.commit();return {...r.rows[0]};
 }catch(e){try{await tx.rollback()}catch{}throw e}finally{tx.close()}
}
module.exports={readAdmin,saveAdmin,listMessages,deleteMessage,listPending,reviewTestimonial};
