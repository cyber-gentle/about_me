'use strict';
const store = require('./store.cjs');
let cached;
function database() { return cached || (cached = store.createTursoClient()); }
function response(res, status, value) { res.setHeader('Cache-Control','no-store'); return res.status(status).json(value); }
function only(res,method) { res.setHeader('Allow',method); return response(res,405,{error:'Method not allowed.'}); }
function bodyOf(req) {
  let body=req.body;
  if(typeof body==='string') {
    if(Buffer.byteLength(body,'utf8')>16000) throw new Error('invalid body');
    body=JSON.parse(body);
  }
  if(!body || typeof body!=='object' || Array.isArray(body) || Buffer.byteLength(JSON.stringify(body),'utf8')>16000) throw new Error('invalid body');
  return body;
}
function validString(x,max) { return typeof x==='string' && x.length<=max && Boolean(x.trim()); }
function validContact(b) { return validString(b.name,150) && validString(b.email,254) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email.trim()) && validString(b.message,5000) && validString(b.token,2048); }
function validTestimonial(b) { return validString(b.name,150) && validString(b.role,150) && validString(b.quote,5000) && ['client','colleague','collaborator','other'].includes(b.relationship); }

function handlers({ getDb=database, fetcher=(...args)=>fetch(...args), getCaptchaSecret=()=>process.env.TURNSTILE_SECRET_KEY || '' } = {}) {
  return {
    content: async (req,res) => {
      if(req.method!=='GET') return only(res,'GET');
      try { return response(res,200,await store.readPublicSnapshot(getDb())); }
      catch (_) { return response(res,503,{error:'Portfolio content is unavailable.'}); }
    },
    contact: async (req,res) => {
      if(req.method!=='POST') return only(res,'POST');
      let body;
      try { body=bodyOf(req); } catch (_) { return response(res,400,{error:'Invalid request.'}); }
      if(body.website) return response(res,200,{ok:true});
      if(!validContact(body)) return response(res,400,{error:'Check the form and complete the spam check.'});
      const secret=getCaptchaSecret();
      if(!secret) return response(res,503,{error:'Contact form is not configured. Please use email instead.'});
      try {
        const result=await fetcher('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({secret,response:body.token})});
        const check=await result.json();
        if(!result.ok || !check.success) return response(res,400,{error:'Spam check failed. Please try again.'});
        await store.insertInquiry(getDb(),body);
        return response(res,200,{ok:true});
      } catch (_) { return response(res,503,{error:'Message could not be sent. Please use email instead.'}); }
    },
    testimonial: async (req,res) => {
      if(req.method!=='POST') return only(res,'POST');
      let body;
      try { body=bodyOf(req); } catch (_) { return response(res,400,{error:'Invalid request.'}); }
      if(body.website) return response(res,200,{ok:true});
      if(!validTestimonial(body)) return response(res,400,{error:'Please complete all testimonial fields.'});
      try { await store.insertTestimonial(getDb(),body);return response(res,200,{ok:true}); }
      catch (_) { return response(res,503,{error:'Testimonial could not be sent.'}); }
    },
  };
}
module.exports={handlers};
