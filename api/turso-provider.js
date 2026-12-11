'use strict';
// Public configuration only: never send credentials to the browser.
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','application/javascript; charset=utf-8');res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).send('');}
 return res.status(200).send(process.env.PORTFOLIO_BACKEND==='turso' ? "window.PORTFOLIO_PROVIDER='turso';" : "window.PORTFOLIO_PROVIDER='supabase';");
};
