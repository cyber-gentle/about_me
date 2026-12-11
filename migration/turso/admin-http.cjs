'use strict';
const {authorize:localAuthorize}=require('./local-auth-runtime.cjs');
const admin=require('./admin-store.cjs');const {createTursoClient}=require('./store.cjs');
let cached;function database(){return cached||(cached=createTursoClient())}
function createAdminHandler({authorize=localAuthorize,getDb=database,isEnabled=()=>process.env.PORTFOLIO_BACKEND==='turso'}={}){
 return async(req,res)=>{
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
  const send=(status,value)=>res.status(status).json(value);
  if(!isEnabled())return send(503,{error:'Admin is unavailable.'});
  if(req.method!=='POST'){res.setHeader('Allow','POST');return send(405,{error:'Method not allowed.'})}
  try{await authorize(req)}catch{return send(401,{error:'Sign in with an approved administrator account.'})}
  let body=req.body;
  try{if(typeof body==='string'){if(Buffer.byteLength(body)>500000)throw 0;body=JSON.parse(body)}if(!body||typeof body!=='object'||Array.isArray(body)||Buffer.byteLength(JSON.stringify(body))>500000)throw 0}catch{return send(400,{error:'Invalid request.'})}
  try{
   const db=getDb();let value;
   switch(body.action){
    case 'session': value={ok:true};break;
    case 'load': value=await admin.readAdmin(db);break;
    case 'save': value={updatedAt:await admin.saveAdmin(db,{data:body.data,deleted:body.deleted,expected:body.expected})};break;
    case 'listMessages': value=await admin.listMessages(db,body.table);break;
    case 'deleteMessage': if(!await admin.deleteMessage(db,body.table,body.id))return send(404,{error:'Message unavailable.'});value={ok:true};break;
    case 'pending': value=await admin.listPending(db);break;
    case 'review': value=await admin.reviewTestimonial(db,body.id,body.approve);break;
    default:return send(400,{error:'Unknown request.'});
   }
   return send(200,{data:value});
  }catch(e){
   const safe = e?.message==='Content changed elsewhere. Reload before saving.' ? e.message : 'Request could not be completed. Check the content and try again.';
   return send(safe.startsWith('Content changed')?409:400,{error:safe});
  }
 };
}
module.exports={createAdminHandler};
