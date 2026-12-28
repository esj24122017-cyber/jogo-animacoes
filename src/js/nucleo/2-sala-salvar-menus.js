/* ===================== fim @@JS_PROX ===================== */

// Chamada com PeerJS. Use: peer.call(id, mic.stream, opcoesChamada) e call.answer(mic.stream, opcoesChamada)
const opcoesChamada = { sdpTransform: OPUS };

/* @@JS_CORE */
const $=s=>document.querySelector(s),J=id=>JSON.parse(document.getElementById(id).textContent),TAB=Math.random().toString(36).slice(2);
const CFG={ti:J('cfg-tags').icons,set:J('cfg-settings'),ic:J('cfg-icons'),tags:J('cfg-tags').list,menus:J('cfg-menus'),tut:J('cfg-tutorial'),ui:J('cfg-ui')},LM=CFG.ui.lim;
const ic=(n,s=20)=>CFG.ic[n]?`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="${n=='stop'?'currentColor':'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${CFG.ic[n]}"/></svg>`:'';
let S={p:null,m:[]},replyTo=null,R=null,shown=0,U={},PEERS=[],RM=null,DB=null,uid=null,BLK=0,NET=null;
/* @@JS_SEED — o Geral tem uma semente. Quem não tem o link da sala cai em OUTRO Geral (mesmo site, mesmo endereço base).
   A semente é derivada do código da sala + o "dia" da sala (24h desde a criação) e muda sozinha: o chat zera junto. */
const DAYMS=864e5;
const h53=(s,k=0)=>{let a=0xdeadbeef^k,b=0x41c6ce57^k;for(let i=0,c;i<s.length;i++){c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return 4294967296*(2097151&b)+(a>>>0)};
const GL=(()=>{const ok=b=>/^[a-z0-9]{4,24}$/.test(b||'');let base='',t0=0,def=0;
try{const hs=(location.hash||'').slice(1).split('~~~~')[0],m=/^([a-z0-9]{4,24})(?:\.([a-z0-9]{4,10}))?$/.exec(hs),o=JSON.parse(localStorage.getItem('mc_geral')||'null')||{};
if(m){base=m[1];t0=m[2]?parseInt(m[2],36)*1000:(o.b==base?(+o.t||0):0)}}catch(e){}
/* LINK ÚNICO: sem sala no link = todo mundo cai no mesmo Geral fixo (o dia vira à meia-noite de Brasília) */
if(!ok(base)){base='resenha';t0=1735700400000;def=1}
if(!def)try{localStorage.setItem('mc_geral',JSON.stringify({b:base,t:t0}))}catch(e){}
const tok=base+(t0?'.'+Math.floor(t0/1000).toString(36):'');
if(!def)try{const pk=location.hash.split('~~~~')[1]||'';if(location.hash.slice(1).split('~~~~')[0]!=tok)history.replaceState(null,'',location.pathname+location.search+'#'+tok+(pk?'~~~~'+pk:''))}catch(e){}
const k=(n=Date.now())=>Math.max(0,Math.floor((n-t0)/DAYMS));
return{tok,base,t0,def,k,seed:n=>h53(base+':'+k(n)).toString(36),start:n=>t0+k(n)*DAYMS}})();
const SEED=GL.seed();
const ch=(()=>{try{return new BroadcastChannel('minechat-geral-'+SEED)}catch(e){return{postMessage(){}}}})();
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function toast(t){const e=document.createElement('div');e.id='toast';e.textContent=t;document.body.append(e);setTimeout(()=>e.remove(),2400)}
function theme(t){document.documentElement.dataset.theme=t}
theme(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');
/* foto de perfil otimizada: recorte quadrado 128px (nítida em telas 3x), WebP (ou JPEG) com no máximo ~9 KB, assim ela viaja leve para todo mundo */
const avOk=a=>typeof a=='string'&&a.length<60000&&/^data:image\/(webp|jpeg|png|gif);base64,/.test(a);
function avMake(src,cb){const i=new Image();i.onload=()=>{try{const N=128,w=i.naturalWidth||i.width,h=i.naturalHeight||i.height,m=Math.min(w,h),c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(i,(w-m)/2,(h-m)/2,m,m,0,0,N,N);const wp=c.toDataURL('image/webp',.8).startsWith('data:image/webp'),ty=wp?'image/webp':'image/jpeg';let q=.84,o=c.toDataURL(ty,q);while(o.length>9000&&q>.3){q-=.08;o=c.toDataURL(ty,q)}cb(o)}catch(e){toast('Imagem inválida')}};i.onerror=()=>toast('Imagem inválida');i.src=typeof src=='string'?src:URL.createObjectURL(src)}
function shrink(file,max,cb,q=.7){const i=new Image();i.onload=()=>{const k=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',q))};i.src=URL.createObjectURL(file)}
const DAV={};function defAv(n,k){const key=n+'|'+k;if(DAV[key])return DAV[key];const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle=k||'#1f6bff';x.fillRect(0,0,64,64);x.fillStyle='#fff';x.font='bold 34px sans-serif';x.textAlign='center';x.fillText((n||'?')[0].toUpperCase(),32,45);return DAV[key]=c.toDataURL()}
const AVC=new Map();function avUrl(a){if(typeof a!='string'||a.length<1500||!a.startsWith('data:'))return a;let b=AVC.get(a);if(!b){try{const i=a.indexOf(','),bin=atob(a.slice(i+1)),r=new Uint8Array(bin.length);for(let j=0;j<bin.length;j++)r[j]=bin.charCodeAt(j);b=URL.createObjectURL(new Blob([r],{type:a.slice(5,a.indexOf(';'))||'image/png'}))}catch(e){b=a}AVC.set(a,b)}return b}
const okImg=a=>typeof a=='string'&&/^(data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+\/=]+|blob:[^\s"'<>]+|https:\/\/[^\s"'<>]+)$/.test(a)?a:'';const okSrc=a=>typeof a=='string'&&/^(data:|blob:|https:\/\/)[^\s"'<>]*$/i.test(a)&&!/^data:(text\/html|image\/svg|application\/(xhtml|xml))/i.test(a)?a:'';
const av=u=>avUrl(okImg(S.p&&u==S.p.user&&S.p.avatar)||okImg(U[u]&&U[u].av)||defAv(u));

/* @@JS_SAVE */
async function zip(o){const s=new Blob([JSON.stringify(o)]).stream().pipeThrough(new CompressionStream('gzip'));const u=new Uint8Array(await new Response(s).arrayBuffer());let t='';for(let i=0;i<u.length;i+=8192)t+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(t)}
async function unzip(t){const u=Uint8Array.from(atob(t),c=>c.charCodeAt(0));return JSON.parse(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text())}
let st;function save(){clearTimeout(st);st=setTimeout(async()=>{S.m=S.m.slice(-CFG.ui.max);S.U=U;for(let n=0;n<4;n++){try{localStorage.setItem('mc2',await zip({...S,m:S.m.filter(m=>!m.bot)}));return}catch(e){S.m.slice(0,Math.ceil(S.m.length/2)).forEach(m=>{if(m.src)m.src=null})}}
 console.warn('Armazenamento cheio: conversa não salva neste aparelho');window.toast&&toast('Memória cheia: a conversa não foi salva');},1500)}

/* @@JS_MENU */
function closeMenu(){document.querySelectorAll('.menu,.bk').forEach(e=>e.remove())}
function menu(items,pos,fn,cls=''){closeMenu();const b=document.createElement('div');b.className='bk';b.onclick=closeMenu;const m=document.createElement('div');m.className='menu '+pos+' '+cls;
items.forEach(i=>{i=typeof i=='string'?{id:i,label:i}:i;const x=document.createElement('button');x.innerHTML=cls=='em'?esc(i.label):ic(i.icon,18)+esc(i.label);x.onclick=()=>{closeMenu();fn(i)};m.append(x)});document.body.append(b,m)}
function sheet(t,c){const s=$('#sheet');s.hidden=false;s.innerHTML=`<div class="sh"><div class="top"><h1>${t}</h1><button class="ib" id="sx">${ic('x')}</button></div><div class="bd"></div></div>`;$('#sx').onclick=()=>s.hidden=true;s.onclick=e=>{if(e.target==s)s.hidden=true};$('.sh .bd').append(c)}
addEventListener('keydown',e=>{if(e.key!='Escape')return;const s=$('#sheet'),c=$('#cfg25');if($('.menu'))closeMenu();else if(s&&!s.hidden)s.hidden=true;else if(c)c.remove()});
function header(){$('#hh').innerHTML=logo(22);$('#repn').innerHTML=ic('x',16);$('#plus').innerHTML=ic('plus',24);$('#emo').innerHTML=ic('smile',24);$('#emo').onclick=()=>emojiPicker();$('#sendtop').innerHTML='Enviar '+ic('send',16);$('#hdr').innerHTML='';
CFG.menus.header.filter(i=>i.id=='call').forEach(i=>{const b=document.createElement('button');b.className='ib';b.innerHTML=ic(i.icon,22);b.title=i.label;if(i.id=='prox')b.classList.add('pxonly');b.onclick=()=>i.id=='call'?(document.body.classList.contains('srv-on')?menu([{id:'n',icon:'phone',label:'Call'},{id:'p',icon:'radar',label:'Proximidade'}],'top col',o=>callPick(o.id),'col'):callPick('n')):i.id=='prox'?callPick('p'):menu(CFG.menus.more,'top col',moreAct,'col');$('#hdr').append(b)})}
function moreAct(i){if(i.id=='redo'){S.p=null;save();return location.reload()}if(i.id=='settings'){const d=S.p,w=document.createElement('div');w.append(field({type:'settings'},d,k=>{theme(d.theme);ui();if(k=='teste')bots(d.teste=='1');save()}));sheet('Configurações',w)}if(i.id=='profile')tut();if(i.id=='clear'){S.m=[];shown=0;draw();save()}if(i.id=='rules')sheet('Regras',rulesNode());if(i.id=='members')members()}
function rulesNode(){const d=document.createElement('div');d.innerHTML=CFG.ui.regras.map(r=>`<p style="margin-bottom:8px">• ${esc(r)}</p>`).join('');return d}
function members(){const on=new Set(PEERS.map(p=>p.presence&&p.presence.u).filter(Boolean));if(S.p.teste=='1')BOTS.forEach(b=>on.add(b.u));const all=[...new Set([...Object.keys(U),...on,S.p.user])].sort((a,b)=>on.has(b)-on.has(a)),w=document.createElement('div');w.style.cssText='display:flex;flex-direction:column;gap:12px';
all.forEach(u=>{const d=U[u]||{},r=document.createElement('div');r.className='mb';r.innerHTML=`<img class="av" src="${esc(av(u))}"><i class="dot${on.has(u)?' on':''}"></i><div style="flex:1"><b>@${esc(u)}</b><small>${esc(d.mc||'')} ${d.ed?'· '+esc(d.ed):''}</small></div>`;(d.tags||[]).forEach(t=>{const g=tagCv(t);g&&r.append(g)});w.append(r)});sheet(on.size+' online',w)}

