'use strict';
const {test}=require('node:test');const assert=require('node:assert/strict');const crypto=require('node:crypto');const {makeGoogleStatusLookup,privilegedVerifier}=require('../migration/turso/admin-auth.cjs');
const {privateKey}=crypto.generateKeyPairSync('rsa',{modulusLength:2048});
const env={FIREBASE_PROJECT_ID:'test-project',FIREBASE_SERVICE_ACCOUNT_JSON:JSON.stringify({project_id:'test-project',client_email:'admin@test-project.iam.gserviceaccount.com',private_key:privateKey.export({type:'pkcs8',format:'pem'})})};
test('checks live Firebase account status, revocation and caches OAuth tokens',async()=>{
 let calls=[],user={localId:'my-uid',validSince:'100'};
 const lookup=makeGoogleStatusLookup({env,fetcher:async(url,opts)=>{calls.push({url,opts});if(url.includes('oauth2.googleapis.com'))return {ok:true,json:async()=>({access_token:'fake-token',expires_in:3600})};return {ok:true,json:async()=>({users:[user]})}}});
 const verify=privilegedVerifier({verifyToken:async()=>({uid:'my-uid',authTime:101}),lookup});assert.equal((await verify({})).uid,'my-uid');await verify({});assert.equal(calls.length,3);assert.equal(JSON.parse(calls[1].opts.body).targetProjectId,'test-project');assert.equal(calls[1].opts.headers.Authorization,'Bearer fake-token');
 user.validSince='102';await assert.rejects(verify({}));user.validSince='100';user.disabled=true;await assert.rejects(verify({}));user={localId:'another',validSince:'100'};await assert.rejects(verify({}));user={localId:'my-uid',validSince:'not-a-time'};await assert.rejects(verify({}));
});
test('private account lookup fails closed for missing config, failure and bad principal',async()=>{
 await assert.rejects(makeGoogleStatusLookup({env:{}})('x'));
 let reached=false;const denied=privilegedVerifier({verifyToken:async()=>{throw Error('bad signature')},lookup:async()=>{reached=true}});await assert.rejects(denied({}));assert.equal(reached,false);
 const lookup=makeGoogleStatusLookup({env,fetcher:async()=>({ok:false,json:async()=>({})})});await assert.rejects(lookup('my-uid'));
});
