'use strict';
// Firebase signature verification plus a live account-status check. Fail closed.
const crypto=require('node:crypto');
const {authVerifier}=require('./auth.cjs');
const GOOGLE_TOKEN='https://oauth2.googleapis.com/token';
const GOOGLE_LOOKUP='https://identitytoolkit.googleapis.com/v1/accounts:lookup';
const SCOPE='https://www.googleapis.com/auth/identitytoolkit';
const b64=x=>Buffer.from(typeof x==='string'?x:JSON.stringify(x)).toString('base64url');
function makeGoogleStatusLookup({env=process.env,fetcher=(...args)=>fetch(...args),now=()=>Date.now()}={}){
 let cachedToken='',validUntil=0;
 return async (uid)=>{
  const project=env.FIREBASE_PROJECT_ID || '';let credentials;
  try{credentials=JSON.parse(env.FIREBASE_SERVICE_ACCOUNT_JSON || '')}catch{throw new Error('Authentication unavailable')}
  if(!/^[a-z0-9][a-z0-9-]{3,61}[a-z0-9]$/.test(project)||credentials.project_id!==project||typeof credentials.client_email!=='string'||!credentials.client_email.endsWith('.gserviceaccount.com')||typeof credentials.private_key!=='string') throw new Error('Authentication unavailable');
  if(!cachedToken||now()>=validUntil){
   const seconds=Math.floor(now()/1000), header=b64({alg:'RS256',typ:'JWT'}),claims=b64({iss:credentials.client_email,scope:SCOPE,aud:GOOGLE_TOKEN,iat:seconds,exp:seconds+3600});
   let signature;try{signature=crypto.sign('RSA-SHA256',Buffer.from(`${header}.${claims}`),credentials.private_key).toString('base64url')}catch{throw new Error('Authentication unavailable')}
   const r=await fetcher(GOOGLE_TOKEN,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:`${header}.${claims}.${signature}`}),signal:AbortSignal.timeout(6000)});
   const v=await r.json();if(!r.ok||typeof v.access_token!=='string'||!v.access_token||!Number.isFinite(Number(v.expires_in))||Number(v.expires_in)<60)throw new Error('Authentication unavailable');
   cachedToken=v.access_token;validUntil=now()+(Number(v.expires_in)-30)*1000;
  }
  const r=await fetcher(GOOGLE_LOOKUP,{method:'POST',headers:{Authorization:`Bearer ${cachedToken}`,'Content-Type':'application/json'},body:JSON.stringify({localId:[uid],targetProjectId:project}),signal:AbortSignal.timeout(6000)});
  if(!r.ok){if(r.status===401)validUntil=0;throw new Error('Authentication unavailable')}
  const body=await r.json(),user=Array.isArray(body.users)&&body.users.length===1?body.users[0]:null;
  if(!user||user.localId!==uid||user.disabled===true||user.disabled!=null&&typeof user.disabled!=='boolean')throw new Error('Unauthorized');
  // An absent boundary means there has never been a revocation; reject malformed boundaries.
  const raw=user.validSince??'0';if(!/^\d+$/.test(String(raw))||!Number.isSafeInteger(Number(raw)))throw new Error('Authentication unavailable');
  return {uid:user.localId,validSince:Number(raw)};
 };
}
function privilegedVerifier({verifyToken=authVerifier(),lookup=makeGoogleStatusLookup()}={}){
 return async request=>{
  const principal=await verifyToken(request);const status=await lookup(principal.uid);
  if(status.uid!==principal.uid||!Number.isSafeInteger(status.validSince)||!Number.isSafeInteger(principal.authTime)||principal.authTime<status.validSince)throw new Error('Unauthorized');
  return {uid:principal.uid};
 };
}
module.exports={makeGoogleStatusLookup,privilegedVerifier};
