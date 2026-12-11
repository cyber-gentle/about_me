import {betterAuth} from 'better-auth';
import {drizzleAdapter} from 'better-auth/adapters/drizzle';
import {drizzle} from 'drizzle-orm/libsql';
import {schema} from './auth-schema.mjs';
export function createPortfolioAuth({client,secret,baseURL,allowSignUp=false}){
 if(!client||typeof secret!=='string'||secret.length<32||typeof baseURL!=='string')throw new Error('Authentication is not configured');
 const parsed=new URL(baseURL);if(!['https:','http:'].includes(parsed.protocol)||parsed.pathname!=='/'||parsed.search||parsed.hash)throw new Error('Invalid authentication origin');
 if(parsed.protocol==='http:'&&!['localhost','127.0.0.1'].includes(parsed.hostname))throw new Error('HTTPS is required');
 const database=drizzle(client,{schema});
 return betterAuth({
  appName:'Portfolio Admin',baseURL:parsed.origin,basePath:'/api/portfolio-auth',secret,
  database:drizzleAdapter(database,{provider:'sqlite',schema}),
  emailAndPassword:{enabled:true,disableSignUp:!allowSignUp,minPasswordLength:12,maxPasswordLength:128,autoSignIn:false},
  session:{expiresIn:60*60*12,updateAge:60*60},
  rateLimit:{enabled:true,storage:'database',window:60,max:60,customRules:{'/sign-in/email':{window:60,max:5}}},
  advanced:{useSecureCookies:parsed.protocol==='https:',ipAddress:{ipAddressHeaders:[]}},
 });
}
