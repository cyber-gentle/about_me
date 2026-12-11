// Public contact endpoint for Vercel. Secrets are server-side environment variables only.
module.exports = async function handler(req, res) {
  // Keep the existing /api/contact path so its existing WAF rule can still apply.
  if (process.env.PORTFOLIO_BACKEND === 'turso') return require('../migration/turso/http.cjs').handlers().contact(req, res);
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({error: 'Method not allowed.'}); }
  const url = process.env.SUPABASE_URL || '';
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  const captchaSecret = process.env.TURNSTILE_SECRET_KEY || '';
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url) || !key || !captchaSecret) return res.status(503).json({error: 'Contact form is not configured. Please use email instead.'});
  let data = req.body;
  if (typeof data === 'string') { if (data.length > 16000) return res.status(413).json({error: 'Message too large.'}); try { data = JSON.parse(data); } catch { return res.status(400).json({error: 'Invalid request.'}); } }
  if (!data || typeof data !== 'object' || Array.isArray(data) || JSON.stringify(data).length > 16000) return res.status(400).json({error: 'Invalid request.'});
  const {name, email, message, token, website} = data;
  if (website) return res.status(200).json({ok: true});
  if (![name,email,message,token].every((x) => typeof x === 'string') || !name.trim() || name.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || email.length > 254 || !message.trim() || message.length > 5000 || !token || token.length > 2048) return res.status(400).json({error: 'Check the form and complete the spam check.'});
  try {
    const verification = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {method:'POST', headers:{'Content-Type':'application/x-www-form-urlencoded'}, body:new URLSearchParams({secret:captchaSecret,response:token})});
    const check = await verification.json();
    if (!verification.ok || !check.success) return res.status(400).json({error: 'Spam check failed. Please try again.'});
    const result = await fetch(`${url.replace(/\/$/,'')}/rest/v1/portfolio_inquiries`, {method:'POST', headers:{apikey:key,...(!key.startsWith('sb_secret_') ? {Authorization:`Bearer ${key}`} : {}),'Content-Type':'application/json',Prefer:'return=minimal'}, body:JSON.stringify({name:name.trim(),email:email.trim(),message:message.trim()})});
    if (!result.ok) throw new Error('Message storage rejected the request');
    return res.status(200).json({ok:true});
  } catch (error) { console.error('Contact delivery failed:', error.message); return res.status(503).json({error:'Message could not be sent. Please use email instead.'}); }
};
