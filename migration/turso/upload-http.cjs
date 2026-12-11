'use strict';
const {authorize:localAuthorize}=require('./local-auth-runtime.cjs');
const {handleUpload}=require('@vercel/blob/client');
const PATH=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|png|webp|pdf)$/i;
function createUploadHandler({authorize=localAuthorize,handler=handleUpload,isEnabled=()=>process.env.PORTFOLIO_BACKEND==='turso'}={}){
 return async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  if(!isEnabled())return res.status(503).json({error:'Uploads are unavailable.'});
  if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({error:'Method not allowed.'})}
  try{await authorize(req)}catch{return res.status(401).json({error:'Sign in with an approved administrator account.'})}
  let body=req.body;try{if(typeof body==='string'){if(Buffer.byteLength(body)>16000)throw 0;body=JSON.parse(body)}if(!body||typeof body!=='object'||Array.isArray(body)||Buffer.byteLength(JSON.stringify(body))>16000)throw 0}catch{return res.status(400).json({error:'Invalid request.'})}
  try{
   const result=await handler({body,request:req,onBeforeGenerateToken:async pathname=>{
    if(!PATH.test(pathname))throw new Error('Invalid upload path');
    return {allowedContentTypes:['image/jpeg','image/png','image/webp','application/pdf'],maximumSizeInBytes:10485760,validUntil:Date.now()+5*60*1000,addRandomSuffix:false,allowOverwrite:false};
   }});
   return res.status(200).json(result);
  }catch{return res.status(400).json({error:'Upload could not be authorized.'})}
 };
}
module.exports={createUploadHandler};
