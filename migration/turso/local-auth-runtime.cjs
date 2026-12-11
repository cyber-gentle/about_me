'use strict';
const {createTursoClient}=require('./store.cjs');
let db,instances=new Map();
function allowedOrigin(req,env=process.env){
 const origin=req.headers?.origin;const host=req.headers?.host;
 if(typeof origin!=='string'||typeof host!=='string')throw new Error('Unauthorized');
 let u;try{u=new URL(origin)}catch{throw new Error('Unauthorized')}
 if(u.protocol!=='https:'||u.host!==host||u.origin!==origin)throw new Error('Unauthorized');
 const allowed=[env.PORTFOLIO_SITE_URL,env.VERCEL_PROJECT_PRODUCTION_URL,env.VERCEL_BRANCH_URL,env.VERCEL_URL].filter(Boolean).map(x=>{try{return new URL(x.startsWith('http')?x:'https://'+x).origin}catch{return ''}});
 if(!allowed.includes(origin))throw new Error('Unauthorized');return origin;
}
async function runtime(req){
 const origin=allowedOrigin(req);const secret=process.env.BETTER_AUTH_SECRET||'',email=process.env.PORTFOLIO_ADMIN_EMAIL||'';
 if(!db)db=createTursoClient();
 if(!instances.has(origin)){
  const {createLocalAuth}=await import('./local-auth.mjs');
  instances.set(origin,createLocalAuth({client:db,secret,baseURL:origin,adminEmail:email,initialPassword:process.env.PORTFOLIO_INITIAL_ADMIN_PASSWORD}));
 }
 return instances.get(origin);
}
async function authorize(req){const auth=await runtime(req);return auth.authorize(req)}
module.exports={runtime,authorize,allowedOrigin};
