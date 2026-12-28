
/* @@JS_NUVEM — login com usuário e senha (Firebase REST) e sincronização entre aparelhos. Sem chave em dados/nuvem.json, fica desligado. */
(()=>{
const inp=document.getElementById('inp'),LS=localStorage;
/* melhoria: o texto digitado e não enviado não se perde */
if(inp){const g=()=>LS.setItem('mc_draft',inp.value);if(LS.getItem('mc_draft')){inp.value=LS.getItem('mc_draft');inp.dispatchEvent(new Event('input'))}
inp.addEventListener('input',g);const s0=send;send=o=>{const r=s0(o);setTimeout(g,50);return r}}
let C={};try{C=JSON.parse(document.getElementById('cfg-nuvem').textContent)}catch(e){}
if(/[?&]prox=/.test(location.search))return;
const NUVEM=!!(C.apiKey&&C.projectId);
const J=(k,d)=>{try{return JSON.parse(LS.getItem(k))||d}catch(e){return d}};
let ses=J('mc_s',null);if(ses&&NUVEM==!!ses.local)ses=null;let tok='',exp=0,busy=0,env=0;
const api=async(u,o)=>{const r=await fetch(u,o),j=await r.json().catch(()=>({}));if(!r.ok){const e=new Error((j.error&&j.error.message)||r.status);e.st=r.status;throw e}return j};
const post=b=>({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
async function token(){if(tok&&Date.now()<exp)return tok;const j=await api('https://securetoken.googleapis.com/v1/token?key='+C.apiKey,post({grant_type:'refresh_token',refresh_token:ses.r}));exp=Date.now()+3e6;return tok=j.id_token}
const doc=async(o,q='')=>api(`https://firestore.googleapis.com/v1/projects/${C.projectId}/databases/(default)/documents/contas/${ses.id}${q}`,{...o,headers:{Authorization:'Bearer '+await token(),'Content-Type':'application/json'}});
const slim=m=>m.src&&m.src.length>3e4?{...m,src:null}:m;
const order=a=>a.filter(m=>m&&m.id&&!m.bot&&m.t>+(LS.getItem('mc_clr')||0)).sort((a,b)=>a.t-b.t||(a.id<b.id?-1:1)).slice(-100);
function pack(){const d={p:S.p,id:LS.getItem('mc_id'),g:J('mc_g',[]),seed:SEED,m:order(S.m).map(slim)};let s=JSON.stringify(d);while(s.length>7e5&&d.m.length){d.m.splice(0,5);s=JSON.stringify(d)}return s}
async function apply(d){const novo=!S.p||d.id!==LS.getItem('mc_id');S.p=d.p;
 if(d.seed===SEED){const by=new Map(S.m.map(m=>[m.id,m]));for(const m of d.m){const a=by.get(m.id);by.set(m.id,a&&a.src&&!m.src?{...m,src:a.src}:m)}S.m=order([...by.values()])}
 const g=new Map();for(const x of [...J('mc_g',[]),...d.g]){const k=x.to+'|'+x.tag,a=g.get(k);if(!a||x.ts>a.ts)g.set(k,x)}LS.setItem('mc_g',JSON.stringify([...g.values()]));
 LS.setItem('mc_id',d.id);LS.setItem('mc_p',JSON.stringify(S.p));save();
 if(novo)return 1;theme(S.p.theme);window._sync&&_sync();window.refRows&&refRows()}
async function sync(forca){if(!NUVEM||!ses||busy)return;busy=1;try{
 let r=null;try{r=await doc({},'?mask.fieldPaths=t')}catch(e){if(e.st!=404)throw e}
 let t=r&&r.fields&&r.fields.t?+r.fields.t.integerValue:0;
 if(t>+(LS.getItem('mc_t')||0)){const f=await doc({});t=+f.fields.t.integerValue;const s=f.fields.d.stringValue,reload=await apply(JSON.parse(s));LS.setItem('mc_t',t);LS.setItem('mc_h',s);if(reload){await flushAll();location.reload()}}
 else if(S.p&&(forca||(!(typeof INCALL!='undefined'&&INCALL)&&Date.now()-env>60000))){const s=pack();if(s!==LS.getItem('mc_h')){const n=Date.now();await doc({method:'PATCH',body:JSON.stringify({fields:{d:{stringValue:s},t:{integerValue:String(n)}}})});LS.setItem('mc_t',n);LS.setItem('mc_h',s);env=n}}
}catch(e){console.warn('nuvem',e.message)}finally{busy=0}}
async function sair(){if(!NUVEM){LS.removeItem('mc_s');return location.reload()}while(busy)await new Promise(r=>setTimeout(r,200));await sync(1);ses=null;S.p=null;S.m=[];clearTimeout(st);['mc_s','mc_t','mc_h','mc_clr','mc_id','mc_p','mc_g','mc_u','mc2','mc_draft'].forEach(k=>LS.removeItem(k));document.cookie='mc_pc=; max-age=0; path=/';try{indexedDB.deleteDatabase('resenha-conta')}catch(e){}location.reload()}
const m0=moreAct;moreAct=i=>{if(i.id=='senha')return ses?telaSenha():toast('Crie uma conta ou entre primeiro');if(i.id=='conta')return ses?toast('Você já está na conta @'+ses.u):tela();if(i.id=='sair')return ask('Sair da conta neste aparelho?',sair);if(i.id=='clear')LS.setItem('mc_clr',Date.now());return m0(i)};
async function local(u,p,criar){let a=J('mc_conta',null);if(criar&&a&&a.u===u)throw new Error('EXISTS');if(criar)a=null;const s=a?a.s:Math.random().toString(36).slice(2),h=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s+u+':'+p)))).join('.');
 if(!a)LS.setItem('mc_conta',JSON.stringify({u,h,s}));else if(a.u!==u||a.h!==h)throw new Error('INVALID');return{local:1,u}}
async function nuvem(u,p,criar){const b=post({email:u+'@resenha.app',password:p,returnSecureToken:true}),url=op=>`https://identitytoolkit.googleapis.com/v1/accounts:${op}?key=${C.apiKey}`;let j;
 if(criar)j=await api(url('signUp'),b);else j=await api(url('signInWithPassword'),b);
 tok=j.idToken;exp=Date.now()+3e6;LS.removeItem('mc_t');LS.removeItem('mc_h');return{id:j.localId,r:j.refreshToken,u}}
function tela(){if(document.getElementById('login'))return;let criar=0;const d=document.createElement('div');d.id='login';d.style.cssText='position:fixed;inset:0;z-index:10001;background:var(--bg);color:var(--tx);display:flex;justify-content:center;overflow:auto';
 const I=p=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">${p}</svg>`,cad=I('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),olho='<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>';
 d.innerHTML=`<form><header><h2 id="lt"></h2><p id="lsub"></p></header><label>${I('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-9 15-9 16 0"/>')}<input id="lu" autocomplete="username" autocapitalize="none" maxlength="60"></label><label>${cad}<input id="ls" type="password" placeholder="Senha" aria-label="Senha"><button type="button" id="lv" aria-label="Mostrar senha" aria-pressed="false">${I(olho)}</button></label><label id="l2">${cad}<input id="ls2" type="password" placeholder="Repita a senha" aria-label="Repita a senha" autocomplete="new-password"></label><small id="lm" role="alert"></small><footer><button id="lb"></button><div><button type="button" id="lm2"></button><button type="button" id="lx">Continuar sem conta</button></div></footer></form>`;
 document.body.append(d);const $d=s=>d.querySelector(s),msg=t=>$d('#lm').textContent=t;
 const modo=()=>{$d('#lt').textContent=criar?'Chame a sua galera':'Bora pra resenha?';$d('#lsub').textContent=criar?'Crie sua conta e entre na conversa.':'Sua galera está a um toque de distância.';$d('#lb').textContent=criar?'Criar conta':'Entrar';$d('#lm2').textContent=criar?'Já tenho conta':'Criar conta';$d('#l2').hidden=!criar;$d('#lu').placeholder=criar?'Usuário':'Usuário ou e-mail';$d('#lu').setAttribute('aria-label',$d('#lu').placeholder);$d('#ls').autocomplete=criar?'new-password':'current-password';msg(NUVEM?'':'Sincronização desligada: a conta vale só neste aparelho.')};modo();
 $d('#lm2').onclick=()=>{criar=!criar;modo()};
 $d('#lv').onclick=()=>{const t=$d('#ls').type=='password';$d('#ls').type=t?'text':'password';$d('#ls2').type=t?'text':'password';$d('#lv').setAttribute('aria-label',t?'Ocultar senha':'Mostrar senha');$d('#lv').setAttribute('aria-pressed',t)};
 $d('#lx').onclick=()=>{LS.setItem('mc_skip','1');d.remove()};
 $d('form').onsubmit=async e=>{e.preventDefault();const u=$d('#lu').value.trim().toLowerCase().replace(/^@/,''),p=$d('#ls').value,email=!criar&&NUVEM&&u.includes('@');
  if(!email&&!/^[a-z0-9_]{3,20}$/.test(u))return msg('Usuário: 3 a 20 letras, números ou _');if(p.length<6)return msg('A senha precisa de 6 caracteres ou mais');if(criar&&p!==$d('#ls2').value)return msg('As senhas não são iguais');msg('Aguarde…');
  try{if(email)await window.Conta.entrar(u,p,false);else ses=await(NUVEM?nuvem:local)(u,p,criar);LS.setItem('mc_s',JSON.stringify(ses));LS.removeItem('mc_skip');if(!criar){msg('Carregando sua conta…');await sync()}d.remove();if(criar)sync();toast(criar?'Conta criada':'Você entrou');if(criar&&S.p&&window.boasVindas)boasVindas()}
  catch(x){const m=x.message;msg(/EXISTS/.test(m)?'Esse usuário já existe. Toque em Já tenho conta':/INVALID|NOT_FOUND/.test(m)?'Usuário ou senha incorretos':/NOT_ALLOWED/.test(m)?'Ative o login por e-mail/senha no Firebase':/TOO_MANY/.test(m)?'Muitas tentativas. Espere um pouco':'Não consegui conectar')}}}
/* alterar a senha (a senha em si nunca é guardada: só um hash; por isso dá para trocar, mas não para "ver" a antiga) */
function telaSenha(){if(document.getElementById('pwd'))return;const d=document.createElement('div');d.id='pwd';d.style.cssText='position:fixed;inset:0;z-index:10001;background:var(--bg);color:var(--tx);display:flex;align-items:center;justify-content:center;padding:20px';
 d.innerHTML='<form style="width:min(340px,100%);display:flex;flex-direction:column;gap:12px"><h2>Alterar senha</h2><input class="in" id="p0" type="password" placeholder="Senha atual" autocomplete="current-password"><input class="in" id="p1" type="password" placeholder="Nova senha" autocomplete="new-password"><input class="in" id="p2" type="password" placeholder="Repita a nova senha" autocomplete="new-password"><button class="btn" type="button" id="pv">Mostrar senha</button><button class="btn pr" id="ps">Salvar nova senha</button><button class="btn" type="button" id="pc">Cancelar</button><small class="mu" id="pm" role="alert"></small></form>';
 document.body.append(d);const $d=s=>d.querySelector(s),msg=t=>$d('#pm').textContent=t;
 $d('#pc').onclick=()=>d.remove();
 $d('#pv').onclick=()=>{const t=$d('#p0').type=='password';['#p0','#p1','#p2'].forEach(k=>$d(k).type=t?'text':'password');$d('#pv').textContent=t?'Ocultar senha':'Mostrar senha'};
 $d('form').onsubmit=async e=>{e.preventDefault();const a=$d('#p0').value,b=$d('#p1').value;
  if(b.length<6)return msg('A nova senha precisa de 6 caracteres ou mais');if(b!==$d('#p2').value)return msg('As senhas novas não são iguais');if(a===b)return msg('A nova senha é igual à atual');msg('Aguarde…');
  try{
   if(NUVEM){const url=op=>`https://identitytoolkit.googleapis.com/v1/accounts:${op}?key=${C.apiKey}`;
    const j=await api(url('signInWithPassword'),post({email:ses.em||ses.u+'@resenha.app',password:a,returnSecureToken:true}));
    const k=await api(url('update'),post({idToken:j.idToken,password:b,returnSecureToken:true}));
    ses={...ses,r:k.refreshToken||ses.r};tok=k.idToken||'';exp=Date.now()+3e6;LS.setItem('mc_s',JSON.stringify(ses))}
   else{await local(ses.u,a,0);LS.removeItem('mc_conta');await local(ses.u,b,1)}
   d.remove();toast('Senha alterada')}
  catch(x){const m=x.message;msg(/INVALID|WRONG|PASSWORD|CREDENTIAL/.test(m)&&!/WEAK/.test(m)?'Senha atual incorreta':/WEAK/.test(m)?'Senha fraca demais':/TOO_MANY/.test(m)?'Muitas tentativas. Espere um pouco':'Não consegui alterar agora')}}}
const U_=op=>`https://identitytoolkit.googleapis.com/v1/accounts:${op}?key=${C.apiKey}`;
window.Conta={on:NUVEM,get ses(){return ses},
 async denunciar(alvo,texto){if(!NUVEM||!ses)throw new Error('SEM_CONTA');const t=await token(),s=v=>({stringValue:v});
  const r=await fetch(`https://firestore.googleapis.com/v1/projects/${C.projectId}/databases/(default)/documents/denuncias`,{method:'POST',headers:{Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify({fields:{uid:s(ses.id),alvo:s(alvo),texto:s(texto),t:{integerValue:String(Date.now())}}})});if(!r.ok)throw new Error('FALHOU')},
 async entrar(x,p,criar){const em=x.includes('@')?x:x+'@resenha.app',j=await api(U_(criar?'signUp':'signInWithPassword'),post({email:em,password:p,returnSecureToken:true}));
  tok=j.idToken;exp=Date.now()+3e6;ses={id:j.localId,r:j.refreshToken,u:em.split('@')[0],em};LS.removeItem('mc_t');LS.removeItem('mc_h');LS.removeItem('mc_skip');LS.setItem('mc_s',JSON.stringify(ses));if(!criar)await sync()},
 async enviar(){await api(U_('sendOobCode'),post({requestType:'VERIFY_EMAIL',idToken:await token()}))},
 async verificado(){const j=await api(U_('lookup'),post({idToken:await token()}));const ok=!!(j.users&&j.users[0].emailVerified);if(ok)exp=0;return ok}};
if(ses)sync();else setTimeout(()=>{if(S.p&&!LS.getItem('mc_skip')&&!document.getElementById('bv'))tela()},2500);
setInterval(()=>{if(!document.hidden)sync()},20000);document.addEventListener('visibilitychange',()=>sync(document.hidden&&!(typeof INCALL!='undefined'&&INCALL)));
})();
