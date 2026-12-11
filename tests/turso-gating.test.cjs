'use strict';
const {test}=require('node:test');const assert=require('node:assert/strict');
const content=require('../api/turso-content.js'), testimonial=require('../api/turso-testimonials.js');
function response(){return {headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},json(v){this.body=v;return this}}}
test('migration endpoints are disabled until explicitly enabled',async()=>{
 const old=process.env.PORTFOLIO_BACKEND;delete process.env.PORTFOLIO_BACKEND;
 try{for(const [handler,method] of [[content,'GET'],[testimonial,'POST']]){const res=response();await handler({method,body:{}},res);assert.equal(res.code,503);assert.equal(res.headers['Cache-Control'],'no-store');}}
 finally{if(old!==undefined)process.env.PORTFOLIO_BACKEND=old}
});
