/* Turso admin adapter. The session is kept in a secure, HttpOnly cookie. */
window.TursoAdmin = (() => {
  function createClient() {
    let session=null;
    async function authRequest(action,values={}){
      const response=await fetch('/api/turso-auth',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({action,...values})});
      const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error('Sign-in request failed.');return data;
    }
    async function call(action,params={}){
      const response=await fetch('/api/turso-admin',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...params})});
      const json=await response.json().catch(()=>({}));if(!response.ok)throw new Error(json.error||'The request failed.');return json.data;
    }
    async function result(action,params){try{return {data:await call(action,params),error:null}}catch(error){return {data:null,error}}}
    const auth={
      async signInWithPassword({email,password}){
        try { const data=await authRequest('signIn',{email,password});if(!data.user)throw new Error('Sign-in failed.');session={user:{email:data.user.email}};return {data:{session},error:null}; }
        catch(error){session=null;return {data:null,error};}
      },
      async getSession(){try{const data=await authRequest('session');session=data?.user?{user:{email:data.user.email}}:null;return {data:{session},error:null};}catch(error){return {data:{session:null},error};}},
      async signOut(){try{await authRequest('signOut');session=null;return {error:null}}catch(error){return {error}}},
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
          const blob=await window.PortfolioBlobUpload(path,file,{access:'public',handleUploadUrl:'/api/turso-upload',contentType:options.contentType});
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
