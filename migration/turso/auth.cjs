'use strict';
// Firebase ID tokens are signed by Google's securetoken service. Verify the
// signature and claims server-side before ANY private API operation.
const {createRemoteJWKSet,jwtVerify} = require('jose');
const keys = createRemoteJWKSet(new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'));

function authVerifier({env=process.env,keySource=keys,verify=jwtVerify}={}) {
  return async function authorize(request) {
    const project=env.FIREBASE_PROJECT_ID || '', adminUid=env.PORTFOLIO_ADMIN_FIREBASE_UID || '';
    if(!/^[a-z0-9][a-z0-9-]{3,61}[a-z0-9]$/.test(project) || !adminUid || adminUid.length>128) throw new Error('Admin authentication is not configured');
    const authorization=request.headers?.authorization || '';
    if(typeof authorization!=='string' || !/^Bearer [A-Za-z0-9._-]+$/.test(authorization) || authorization.length>8192) throw new Error('Unauthorized');
    let payload;
    try {
      ({payload}=await verify(authorization.slice(7),keySource,{algorithms:['RS256'],issuer:`https://securetoken.google.com/${project}`,audience:project,maxTokenAge:'1h',requiredClaims:['sub','exp','iat','auth_time','iss','aud']}));
    } catch (_) { throw new Error('Unauthorized'); }
    if(typeof payload.sub!=='string' || payload.sub!==adminUid || !Number.isInteger(payload.auth_time) || payload.auth_time>Math.floor(Date.now()/1000)+60) throw new Error('Unauthorized');
    return {uid:payload.sub,authTime:payload.auth_time};
  };
}
module.exports={authVerifier};
