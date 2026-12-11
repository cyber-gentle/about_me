import {migrationSQL} from './auth-schema.mjs';
import {createPortfolioAuth} from './better-auth.mjs';
const schema=migrationSQL.split(';').map(s=>s.trim()).filter(Boolean);
function emailValid(value){return typeof value==='string'&&value.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)}
export function createLocalAuth({client,secret,baseURL,adminEmail,initialPassword}){
 if(!emailValid(adminEmail))throw new Error('Admin login is not configured');
 const auth=createPortfolioAuth({client,secret,baseURL});const bootstrapAuth=createPortfolioAuth({client,secret,baseURL,allowSignUp:true});let ready;
 async function init(){
  if(ready)return ready;
  ready=(async()=>{
   await client.batch(schema,'write');
   const owners=await client.execute('SELECT user_id FROM portfolio_auth_owner WHERE id=1');if(owners.rows.length)return;
   // An existing orphaned user requires operator attention rather than automatic promotion.
   const existing=await client.execute('SELECT count(*) AS n FROM portfolio_auth_user');if(Number(existing.rows[0].n)!==0)throw new Error('Admin setup needs attention');
   if(typeof initialPassword!=='string'||initialPassword.length<12||initialPassword.length>128)throw new Error('Admin login is not configured');
   const lock=await client.execute('INSERT OR IGNORE INTO portfolio_auth_setup_lock(id) VALUES(1)');if(lock.rowsAffected!==1)throw new Error('Admin setup in progress');
   try{
    const owner=await client.execute('SELECT user_id FROM portfolio_auth_owner WHERE id=1');if(owner.rows.length)return;
    const users=await client.execute('SELECT count(*) AS n FROM portfolio_auth_user');if(Number(users.rows[0].n)!==0)throw new Error('Admin setup needs attention');
    const result=await bootstrapAuth.api.signUpEmail({body:{name:'Portfolio Admin',email:adminEmail,password:initialPassword}});
    if(!result?.user?.id)throw new Error('Admin setup failed');
    await client.execute({sql:'INSERT INTO portfolio_auth_owner(id,user_id) VALUES(1,?)',args:[result.user.id]});
   }finally{await client.execute('DELETE FROM portfolio_auth_setup_lock WHERE id=1')}
  })();
  try{return await ready}catch(e){ready=undefined;throw e}
 }
 async function handle(request,action,body){
  await init();
  if(!['sign-in/email','sign-out','get-session'].includes(action))return new Response(JSON.stringify({error:'Not found'}),{status:404,headers:{'Content-Type':'application/json'}});
  const headers=new Headers(request.headers);headers.delete('host');headers.delete('content-length');headers.set('content-type','application/json');
  const isGet=action==='get-session';
  return auth.handler(new Request(`${baseURL}/api/portfolio-auth/${action}`,{method:isGet?'GET':'POST',headers,...(!isGet?{body:JSON.stringify(body||{})}:{})}));
 }
 async function authorize(request){
  await init();const headers=new Headers();if(request.headers?.cookie)headers.set('cookie',request.headers.cookie);
  const current=await auth.api.getSession({headers});if(!current?.user?.id)throw new Error('Unauthorized');
  const owner=await client.execute('SELECT user_id FROM portfolio_auth_owner WHERE id=1');if(owner.rows[0]?.user_id!==current.user.id)throw new Error('Unauthorized');
  return {uid:current.user.id};
 }
 return {init,handle,authorize};
}
