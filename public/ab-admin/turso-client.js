/* Turso admin adapter. Firebase ID and refresh tokens stay in memory only. */
window.TursoAdmin = (() => {
  function createClient() {
    let session=null,apiKey='';
    async function key(){if(apiKey)return apiKey;const r=await fetch('/api/turso-auth-config',{cache:'no-store'});if(!r.ok)throw new Error('Admin sign-in is not configured.');const v=await r.json();if(!v.apiKey)throw new Error('Admin sign-in is not configured.');return apiKey=v.apiKey;}
    async function freshToken(){
      if(!session)throw new Error('Please sign in again.');
      if(Date.now()<session.expiresAt-60000)return session.idToken;
      const k=await key();const r=await fetch(`https://securetoken.googleapis.com/v1/token?key=${encodeURIComponent(k)}`,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'refresh_token',refresh_token:session.refreshToken})});
      const data=await r.json();if(!r.ok||!data.id_token){session=null;throw new Error('Your session expired. Please sign in again.');}
      session.idToken=data.id_token;session.refreshToken=data.refresh_token;session.expiresAt=Date.now()+Number(data.expires_in)*1000;return session.idToken;
    }
    async function call(action,params={}){
      const token=await freshToken();const response=await fetch('/api/turso-admin',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},body:JSON.stringify({action,...params})});
      const json=await response.json().catch(()=>({}));if(!response.ok)throw new Error(json.error||'The request failed.');return json.data;
    }
    async function result(action,params){try{return {data:await call(action,params),error:null}}catch(error){return {data:null,error}}}
    const auth={
      async signInWithPassword({email,password}){
        try{const k=await key();const response=await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(k)}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password,returnSecureToken:true})});
          const data=await response.json();if(!response.ok||!data.idToken||!data.refreshToken)throw new Error('Sign-in failed.');
          session={idToken:data.idToken,refreshToken:data.refreshToken,expiresAt:Date.now()+Number(data.expiresIn)*1000,user:{email:data.email}};
          return {data:{session:{user:session.user}},error:null};
        }catch(error){session=null;return {data:null,error};}
      },
      async getSession(){return {data:{session:session?{user:session.user}:null},error:null};},
      async signOut(){session=null;return {error:null};},
    };
    function from(table){
      let op='select',filters={},payload={};const q={
        select(){return q;},eq(name,value){filters[name]=value;return q;},order(){return q;},
        delete(){op='delete';return q;},update(v){op='update';payload=v;return q;},
        async limit(){if(table==='testimonials')return result('pending');return result('listMessages',{table});},
        async maybeSingle(){
          if(table==='testimonials'&&(op==='update'||op==='delete'))return result('review',{id:filters.id,approve:op==='update'&&payload.approved===true});
          if(op==='delete')return result('deleteMessage',{table,id:filters.id});
          return {data:null,error:new Error('Unsupported operation.')};
        },
      };return q;
    }
    async function rpc(name,args={}){
      if(name==='is_admin'){const r=await result('session');return {data:!r.error,error:r.error};}
      if(name==='save_portfolio_admin_v3'){const r=await result('save',{data:args.p_data,deleted:args.p_deleted,expected:args.p_expected});return {data:r.data?.updatedAt,error:r.error};}
      return {data:null,error:new Error('Unsupported operation.')};
    }
    const uploaded=new Map();
    const storage={from:()=>({
      async upload(path,file,options){
        try { if(typeof window.PortfolioBlobUpload!=='function')throw new Error('Media uploads are unavailable.');
          const token=await freshToken();
          const blob=await window.PortfolioBlobUpload(path,file,{access:'public',handleUploadUrl:'/api/turso-upload',headers:{Authorization:`Bearer ${token}`},contentType:options.contentType});
          if(!blob || typeof blob.url!=='string' || !/^https:\/\//.test(blob.url))throw new Error('Upload failed.');
          uploaded.set(path,blob.url);return {data:{path},error:null};
        } catch(error) {return {data:null,error};}
      },
      getPublicUrl(path){return {data:{publicUrl:uploaded.get(path)||''}};},
    })};
    return {auth,from,rpc,storage,call};
  }
  return {createClient};
})();
