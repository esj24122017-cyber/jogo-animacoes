
/* @@JS_V12 — v11: conta que não se perde, online verdadeiro, aviso de tag na hora, barra verde na call normal */
(()=>{
const LSg=k=>{try{return localStorage.getItem(k)}catch(e){return null}},LSs=(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}};
const qs=new URLSearchParams(location.search),HOSTQ=['127.0.0.1','localhost'].includes(location.hostname)&&!!(qs.get('prox')&&qs.get('k'));
/* guia host embutida no MineHost (http://127.0.0.1:PORTA/resenha/): ninguém digita nada nela */
const EMB=HOSTQ&&(location.hostname=='127.0.0.1'||location.hostname=='localhost');

/* ===== 1. CONTA QUE NÃO SE PERDE =====
   O perfil agora é guardado em 3 lugares (localStorage, IndexedDB e cookie) e é pedido ao navegador
   armazenamento permanente. Ao abrir, se um deles falhar, os outros restauram a conta sem pedir cadastro. */
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
const IDBN='resenha-conta';
const idb=(mode,val)=>new Promise(ok=>{try{const q=indexedDB.open(IDBN,1);q.onupgradeneeded=()=>q.result.createObjectStore('p');q.onerror=()=>ok(null);
 q.onsuccess=()=>{try{const db=q.result,s=db.transaction('p',mode=='set'?'readwrite':'readonly').objectStore('p'),r=mode=='set'?s.put(val,'perfil'):s.get('perfil');
  r.onsuccess=()=>{ok(r.result||null);try{db.close()}catch(e){}};r.onerror=()=>{ok(null);try{db.close()}catch(e){}}}catch(e){ok(null)}}}catch(e){ok(null)}});
const ckGet=()=>{const m=document.cookie.match(/(?:^|; )mc_pc=([^;]*)/);if(!m)return null;try{return JSON.parse(decodeURIComponent(m[1]))}catch(e){return null}};
const ckSet=p=>{try{const o={user:p.user,nome:p.nome,mc:p.mc,mcB:p.mcB,mcJ:p.mcJ,edition:p.edition,tags:p.tags,theme:p.theme};
 document.cookie='mc_pc='+encodeURIComponent(JSON.stringify(o))+'; max-age=31536000; path=/; SameSite=Lax'}catch(e){}};
const ckDel=()=>{try{document.cookie='mc_pc=; max-age=0; path=/'}catch(e){}};
const okP=p=>!!p&&typeof p=='object'&&typeof p.user=='string'&&p.user.length>=2;
let lastJ='';
window.mirrorNow=()=>{lastJ='';mirror()};
function mirror(){if(typeof S=='undefined'||!S||!okP(S.p))return;let j;try{j=JSON.stringify(S.p)}catch(e){return}if(j===lastJ)return;lastJ=j;LSs('mc_p',j);idb('set',j);ckSet(S.p)}
/* todo save() também espelha o perfil na hora (antes só o mc2 era salvo, 600 ms depois) */
const save0=save;save=function(){const r=save0.apply(this,arguments);try{mirror()}catch(e){}return r};
addEventListener('pagehide',()=>{try{mirror()}catch(e){}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){try{mirror()}catch(e){}}});
setInterval(()=>{try{mirror()}catch(e){}},5000);

/* perfil automático da guia host embutida: sem tela de cadastro, entra na hora */
function autoHost(){const n=String(qs.get('n')||'Servidor').slice(0,24),u=((typeof slug=='function'?slug(n):n.toLowerCase().replace(/[^a-z0-9]/g,''))||'servidor').slice(0,14)+'_host';
 S.p={nome:n,user:u,mc:'',mcB:'',mcJ:'',edition:'Java',tags:['player'],theme:'dark',btn:'lado',teste:'0',avatar:(typeof defAv=='function'?defAv(u):''),auto:1};
 try{theme('dark')}catch(e){}save();start()}

/* quem pediria cadastro primeiro tenta restaurar de qualquer um dos 3 lugares */
const tut1=tut;let restoring=0;
tut=function(...a){
 if(S.p)return tut1.apply(this,a);
 if(restoring)return;restoring=1;
 (async()=>{let p=null;
  try{const j=LSg('mc_p');if(j){const o=JSON.parse(j);if(okP(o))p=o}}catch(e){}
  if(!p){try{const j=await idb('get');if(j){const o=JSON.parse(j);if(okP(o))p=o}}catch(e){}}
  if(!p){const c=ckGet();if(okP(c))p={...c,avatar:(typeof defAv=='function'?defAv(c.user):'')}}
  restoring=0;
  if(S.p)return;
  if(p){S.p=window.migrateProfile?migrateProfile(p):p;try{theme(p.theme)}catch(e){}save();return start()}
  if(EMB)return autoHost();
  tut1.apply(this,a)})()};
/* "Refazer cadastro" precisa apagar os 3 lugares, senão a conta voltaria sozinha */
const more1=moreAct;moreAct=async function(i){if(i&&i.id=='redo'){lastJ='';ckDel();await idb('set',null)}return more1.apply(this,arguments)};

/* ===== 2. ONLINE VERDADEIRO =====
   - cada aparelho manda um "estou aqui" (hb) a cada 10 s; quem some por mais de 150 s sai da lista (antes ficava para sempre
     quando o aparelho dormia/desligava sem avisar a sala)
   - a guia host embutida (fantasma) não aparece como pessoa online */
const HBMS=150000;
const alive=p=>{if(!p)return false;if(p.isMe)return true;const q=p.presence||{};if(q.call||q.srvh)return true;const h=q.hb;return !h||Date.now()-h<HBMS};
let RAW=null;const onP1=onPeers;
onPeers=function(c){RAW=c;return onP1.call(this,{...c,peers:(c.peers||[]).filter(alive)})};
setInterval(()=>{try{if(RAW&&typeof PEERS!='undefined'&&PEERS.length!==(RAW.peers||[]).filter(alive).length)onPeers(RAW)}catch(e){}},15000);
setInterval(()=>{try{if(RM&&RM.presence&&S&&S.p)RM.presence({hb:Date.now()})}catch(e){}},10000);
Promise.resolve(NET).then(()=>{try{if(!RM||RM._v12)return;RM._v12=1;
 if(S.p&&S.p.auto&&EMB){const p0=RM.presence.bind(RM);RM.presence=function(p){if(p&&typeof p=='object'&&'u' in p)p={...p,u:null};return p0(p)};RM.presence({u:null,ghost:1})}
 RM.presence({hb:Date.now()})}catch(e){}});

/* ===== 3. AVISO DE TAG NA HORA =====
   Quando o admin dá (ou tira) uma tag, aparece no chat de todos, no mesmo instante: "@fulano recebeu a tag X de @admin" */
const MKG='\u2063GRT:',done=new Set();
/* cada aviso tem um ID (pessoa + tag): o mais novo substitui o antigo */
const tagInfo=m=>{const x=m&&m.type=='text'&&typeof m.x=='string'?m.x:'';
 if(x.startsWith(MKG)){const [tag,on,who,to]=x.slice(MKG.length).split('|');return{tag,on:on=='1',who,adm:m.u,k:(to||who)+'|'+tag}}
 if(x.startsWith('\u2063TAG:')){const tag=x.slice(5);return{tag,on:true,who:m.u,adm:'spoofzinho',k:(m.pid||m.u)+'|'+tag}}};
const el2=el;el=function(m,p){
 const i=tagInfo(m);if(!i)return el2(m,p);
 const d=el2({...m,u:i.adm,tags:['admin'],x:'.',re:null},null);d.dataset.k=i.k;
 if(S.m.some(o=>o!==m&&o.t>m.t&&(tagInfo(o)||{}).k==i.k)){d.style.display='none';return d}
 document.querySelectorAll('#list [data-k]').forEach(o=>{if(o.dataset.k==i.k&&o.dataset.id!=m.id)o.style.display='none'});
 const b=d.querySelector('.bub');if(b){const c=document.createElement('div');c.className='tagmsg';
  c.innerHTML=`<span><b>@${esc(i.who||'?')}</b> ${i.on?'recebeu':'perdeu'} a tag</span>`;const t=CFG.tags.find(x=>x.id==i.tag);
  if(t)c.append(tagCv(t.id),Object.assign(document.createElement('b'),{textContent:t.nome}));b.replaceChildren(c)}
 return d};
/* tags atuais também nas mensagens antigas */
const tagsDe=window.tagsDe=u=>{if(S.p&&u==S.p.user)return S.p.tags;const q=(PEERS||[]).find(x=>x.presence&&x.presence.u==u);return (q&&q.presence.tags)||(U[u]&&U[u].tags)};
const el3=el;el=function(m,p){const t=tagsDe(m.u);return el3(t?{...m,tags:t.slice(0,1)}:m,p)};
let sig='';setInterval(()=>{try{if(!S.p||document.hidden)return;const n=JSON.stringify([...new Set(S.m.map(m=>m.u))].map(u=>[u,tagsDe(u)]));
 if(sig&&n!=sig){const l=$('#list'),y=l.scrollTop,fim=l.scrollHeight-y-l.clientHeight<60;draw();l.scrollTop=fim?l.scrollHeight:y}sig=n}catch(e){}},2000);
function announce(list){
 (Array.isArray(list)?list:[]).forEach(g=>{try{
  if(!g||!g.ts||Date.now()-g.ts>8000||!CFG.tags.some(x=>x.id==g.tag))return;
  const k=g.to+'|'+g.tag+'|'+g.ts;if(done.has(k))return;done.add(k);
  const me=window._ID;if(g.to==me)return;const who=(((PEERS||[]).find(p=>p.presence&&p.presence.pid==g.to)||{}).presence||{}).u;
  if(!who)return;
  send({type:'text',x:MKG+g.tag+'|'+(g.on?1:0)+'|'+who+'|'+g.to})}catch(e){}})}
Promise.resolve(NET).then(()=>{try{if(!RM||RM._g12)return;RM._g12=1;const e0=RM.emit.bind(RM);
 RM.emit=function(t,d){const r=e0(t,d);if(t=='grant'&&window.dono&&window.dono())announce(d);return r}}catch(e){}});

/* ===== 4. BARRA VERDE NA CALL NORMAL (azul fica só para o servidor / proximidade) ===== */
document.head.insertAdjacentHTML('beforeend','<style>#cbar.g{background:#3ba55d}</style>');
setInterval(()=>{const b=document.getElementById('cbar');if(b)b.classList.toggle('g',!/proximidade/i.test(b.textContent||''))},1500);

})();
