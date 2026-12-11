'use strict';
const {runtime}=require('../migration/turso/local-auth-runtime.cjs');
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 if(process.env.PORTFOLIO_BACKEND!=='turso')return res.status(503).json({error:'Admin is unavailable.'});
 if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({error:'Method not allowed.'})}
 let input=req.body;try{if(typeof input==='string'){if(Buffer.byteLength(input)>5000)throw 0;input=JSON.parse(input)}if(!input||typeof input!=='object'||Array.isArray(input)||Buffer.byteLength(JSON.stringify(input))>5000)throw 0}catch{return res.status(400).json({error:'Invalid request.'})}
 const actions={signIn:'sign-in/email',signOut:'sign-out',session:'get-session'};const action=actions[input.action];if(!action)return res.status(404).json({error:'Not found.'});
 try{
  const auth=await runtime(req);const result=await auth.handle(req,action,input.action==='signIn'?{email:input.email,password:input.password}:{});
  const cookies=result.headers.getSetCookie ? result.headers.getSetCookie() : [result.headers.get('set-cookie')].filter(Boolean);if(cookies.length)res.setHeader('Set-Cookie',cookies);
  let value;try{value=await result.json()}catch{value={}}return res.status(result.status).json(value);
 }catch{return res.status(503).json({error:'Admin login is unavailable.'})}
};
