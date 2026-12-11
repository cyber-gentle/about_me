'use strict';
// Firebase web API keys identify a project and are intentionally public.
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 if(process.env.PORTFOLIO_BACKEND!=='turso')return res.status(503).json({error:'Admin is unavailable.'});
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'Method not allowed.'})}
 const key=process.env.FIREBASE_WEB_API_KEY||'';
 if(!/^[A-Za-z0-9_-]{20,100}$/.test(key))return res.status(503).json({error:'Admin is not configured.'});
 return res.status(200).json({apiKey:key});
};
