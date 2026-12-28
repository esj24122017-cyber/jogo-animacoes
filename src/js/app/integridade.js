
/* @@JS_V10 — v10: atualização automática + chave/integridade, call como página (PC), volume, som de @, tela compartilhada, foto de perfil */
(()=>{
const D=document,q=s=>D.querySelector(s),isPC=()=>matchMedia('(min-width:900px)').matches;
const meta=n=>(q('meta[name="'+n+'"]')||{}).content||'';
const VER=+meta('app-version')||0,KEY=meta('app-key');
const SITE='https://resenhaax.github.io/app/',APK='https://github.com/resenhaax/resenhaax.github.io/releases/latest/download/Resenha.apk';
const V10=window.V10={ver:VER,hash:'',bk:'',bad:0,newer:0,latest:null};
V10.orig='';
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const sha=async t=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)));
const norm=t=>t.replace(/\r\n/g,'\n').replace(/(<meta name="app-hash" content=")[0-9a-f]*(")/,'$1$2');
const T=(m)=>{try{toast(m)}catch(e){}};
const inApp=()=>!!window.ResenhaApp;
/* ---------- ORIGEM: só o site oficial e o APK entram na sala ----------
   'site' = https://resenhaax.github.io  |  'app' = APK  |  'host' = guia do MineHost em 127.0.0.1 (?prox=&k=, sem usuário)
   'x'    = localhost, arquivo salvo, outro domínio, fork. Esse é barrado e também não vê nem fala com ninguém. */
const OFICIAL=['resenhaax.github.io'];
const ORIG=(()=>{try{
 if(location.protocol=='https:'&&OFICIAL.includes(location.hostname))return'site';
 if(location.hostname=='appassets.androidplatform.net'&&inApp())return'app';
 if(['127.0.0.1','localhost'].includes(location.hostname)&&/[?&]prox=/.test(location.search)&&/[?&]k=/.test(location.search))return'host';
}catch(e){}return'x'})();
const base=()=>inApp()?SITE:location.origin+location.pathname;
V10.orig=ORIG;

/* limpa o ?_u= que o reinício deixa na barra (mantém o resto: ?prox=, #sala) */
try{const u=new URL(location.href);if(u.searchParams.has('_u')){u.searchParams.delete('_u');history.replaceState(null,'',u.pathname+u.search+u.hash)}}catch(e){}

/* ---------- 1) lê o PRÓPRIO código e gera a assinatura desta cópia ---------- */
async function measure(){
 if(location.protocol=='file:'||!(window.crypto&&crypto.subtle))return;
 try{
  const t=await(await fetch(location.origin+location.pathname,{cache:'force-cache'})).text();
  const fv=+((/name="app-version" content="(\d+)"/.exec(t)||[])[1]||0),fk=(/name="app-key" content="([\w-]*)"/.exec(t)||[])[1]||'',st=(/name="app-hash" content="([0-9a-f]*)"/.exec(t)||[])[1]||'';
  V10.hash=await sha(norm(t));
  /* mesma versão e mesma chave, mas código diferente do carimbado = alguém mexeu no arquivo */
  V10.bad=(fv==VER&&fk==KEY&&st&&st!==V10.hash)?1:0;
  V10.bk=await sha(KEY+':'+V10.hash);
  announce();
  if(V10.bad)bar('Esta cópia do app foi alterada. Baixe a versão oficial.',()=>update(true));
 }catch(e){}
}
/* ---------- 2) versão + assinatura na presença; compara com os outros ---------- */
const origOk=p=>p.o=='site'||p.o=='app'||(p.o=='host'&&!p.u);
const state=p=>{if(!p||!p.v)return'old';if(p.v>VER)return'newer';if(p.v<VER)return'old';if(!origOk(p))return'bad';if(p.k&&p.k!==KEY)return'ok';return(V10.bk&&p.bk&&p.bk!==V10.bk)?'bad':'ok'};
const vistos=new Set();
V10.rejects=pid=>{try{const p=RM.peers().find(x=>x.peer==pid);return !!p&&!p.isMe&&p.presence&&(s=>s=='old'||s=='bad')(state(p.presence))}catch(e){return false}};
function announce(){try{RM&&RM.presence(V10.bk?{v:VER,k:KEY,bk:V10.bk,o:ORIG}:{v:VER,k:KEY,o:ORIG})}catch(e){}}
let hooked=0;
setInterval(()=>{
 if(typeof RM=='undefined'||!RM||!RM.onPeers)return;
 if(ORIG=='x'&&!hooked){hooked=1;try{block('Este endereço não é o do Resenha. Abra pelo site oficial: https://resenhaax.github.io/app/')}catch(e){}return}
 if(!hooked){hooked=1;announce();
  RM.onPeers(()=>{try{
   let mx=0;(RM.peers()||[]).forEach(p=>{if(!p.isMe&&p.presence&&p.presence.v>mx)mx=p.presence.v});
   /* esconde quem está em versão antiga/alterada: não aparece online, não entra na call, não manda mensagem */
   PEERS=PEERS.filter(p=>p.isMe||(s=>s=='ok'||s=='newer')(state(p.presence)));
   if(mx>VER&&mx>V10.newer){V10.newer=mx;check(1)}
   (RM.peers()||[]).forEach(p=>{const k=p.presence&&String(p.presence.k||'');if(p.isMe||!/^\d{8}$/.test(k)||k===KEY||vistos.has(p.peer+k))return;vistos.add(p.peer+k);T('@'+(p.presence.u||'alguém')+' está em outra versão (chave '+k+')');check(1)});
  }catch(e){}})}
},700);
setInterval(announce,30000);

/* ---------- 3) atualizar: busca, avisa e reinicia já na versão nova ---------- */
async function latest(){
  /* GET simples (sem Range): no APK é outro domínio. Lê só o começo; 15 s de limite para nunca travar o verificador */
  const c=new AbortController(),to=setTimeout(()=>c.abort(),15000);
  try{
   const r=await fetch(base()+'?_='+Date.now(),{cache:'no-store',signal:c.signal});
   if(!r.ok)throw 0;const rd=r.body.getReader(),d=new TextDecoder();let t='';
   while(t.length<4096){const x=await rd.read();if(x.done)break;t+=d.decode(x.value,{stream:true})}
   rd.cancel().catch(()=>{});
   return{f:+((/name="app-force" content="(\d+)"/.exec(t)||[])[1]||0),m:+((/name="app-min" content="(\d+)"/.exec(t)||[])[1]||0),v:+((/name="app-version" content="(\d+)"/.exec(t)||[])[1]||0),k:(/name="app-key" content="([\w-]*)"/.exec(t)||[])[1]||''};
  }finally{clearTimeout(to)}
}
const isNew=L=>L&&(L.v>VER||(L.v==VER&&L.k&&KEY&&L.k!==KEY));
const safe=()=>{try{return !INCALL&&!R&&!(q('#inp')&&q('#inp').value.trim())}catch(e){return true}};
function bar(txt,fn){
 let b=q('#v10bar');if(!b){b=D.createElement('div');b.id='v10bar';b.innerHTML='<span></span><button>Atualizar agora</button>';D.body.append(b)}
 b.firstChild.textContent=txt;b.lastChild.onclick=fn;
}
function overlay(){
 if(q('#v10up'))return;const o=D.createElement('div');o.id='v10up';
 let lg='';try{lg=logo(64)}catch(e){}o.innerHTML=lg+'<b>Atualizando…</b><small>O app reinicia já na versão nova</small>';D.body.append(o);
}
let OTA=0,depois=0;
/* página de aviso de atualização; durante a call vira só a faixa, para não atrapalhar */
function pagina(L,fn){
 if(q('#v10up')||Date.now()<depois)return;let c=0;try{c=!!INCALL}catch(e){}if(c)return bar('Nova versão disponível.',fn);
 const o=D.createElement('div');o.id='v10up';o.setAttribute('role','dialog');o.style.padding='24px';let lg='';try{lg=logo(64)}catch(e){}
 o.innerHTML=lg+'<b>Tem versão nova do Resenha</b><small>'+(L&&L.v>VER?'Versão '+VER+' → '+L.v:'Melhorias prontas para instalar')+'</small><small>1. Toque em Atualizar agora<br>2. Espere alguns segundos<br>3. O app abre sozinho, com sua conta salva</small><button class="btn pr">Atualizar agora</button><button class="btn">Depois</button>';
 D.body.append(o);const b=o.querySelectorAll('button');b[0].onclick=()=>{MANUAL=1;o.remove();fn()};b[1].onclick=()=>{depois=Date.now()+6e5;o.remove()};
}
/* ATUALIZAÇÃO OBRIGATÓRIA: quando app-min (no index) é maior que a versão desta cópia, não há botão "Depois".
   Tela cheia, contagem de 6 s e atualiza sozinho (sai da call e volta depois). Para exigir uma versão no futuro, suba o app-min em src/pagina.html. */
let FORCED=0;
function forcada(L,auto){
 const velho=q('#v10up');if(velho&&velho.dataset.f&&(velho.dataset.auto||!auto))return;if(velho)velho.remove();
 const o=D.createElement('div');o.id='v10up';o.dataset.f='1';if(auto)o.dataset.auto='1';o.setAttribute('role','dialog');o.style.padding='24px';o.style.zIndex='2147483200';let lg='';try{lg=logo(64)}catch(e){}
 o.innerHTML=lg+'<b>Atualização obrigatória</b><small>Saiu uma versão nova. Todos precisam dela para continuar conversando.</small><small>Versão '+VER+' → '+(L&&L.v||'nova')+'</small><button class="btn pr">Atualizar agora</button><small id="v10c"></small>';
 D.body.append(o);const go=()=>{o.remove();apply(L)};o.querySelector('button').onclick=go;
 if(auto){let n=6;const c=o.querySelector('#v10c'),iv=setInterval(()=>{if(!o.isConnected)return clearInterval(iv);c.textContent='Atualizando sozinho em '+n+' s';if(--n<0){clearInterval(iv);go()}},1000)}
}
async function apply(L){
 /* a call só é encerrada quando os arquivos novos já chegaram: se o download falhar, ninguém fica fora dela */
 /* APK: o app nativo baixa os arquivos novos e avisa (__otaPronta); aí reinicia já trocado. Sem a ponte nova, cai no download do APK */
 if(inApp()&&!OTA){
  try{sessionStorage.setItem('v10t',JSON.stringify({v:L?L.v:0,k:L?L.k:'',t:Date.now()}))}catch(e){}
  if(!QUIETO)T('Baixando a nova versão do app…');
  try{if(window.ResenhaApp.baixarAtualizacao){window.ResenhaApp.baixarAtualizacao();return}}catch(e){}
  try{window.open(APK,'_blank')}catch(e){location.href=APK}return}
 if(!QUIETO)overlay();try{save();sessionStorage.setItem('rs_atualizou','1')}catch(e){}
 sairDaCall();
 try{await Promise.race([window.flushAll?window.flushAll():0,new Promise(r=>setTimeout(r,3500))])}catch(e){}
 try{sessionStorage.setItem('v10t',JSON.stringify({v:L?L.v:0,k:L?L.k:'',t:Date.now()}))}catch(e){}
 try{if('caches' in window)await Promise.all((await caches.keys()).map(k=>caches.delete(k)))}catch(e){}
 try{if(navigator.serviceWorker)await Promise.all((await navigator.serviceWorker.getRegistrations()).map(r=>r.unregister()))}catch(e){}
 setTimeout(()=>{try{const u=new URL(location.href);u.searchParams.set('_u',Date.now());location.replace(u.href)}catch(e){location.reload()}},500);
}
/* atualizando no meio da call: guarda onde estava, sai (fica em silêncio) e volta sozinho depois de reiniciar */
const VK='rs_volta';
function sairDaCall(){try{if(!INCALL)return;sessionStorage.setItem(VK,JSON.stringify({m:CM,mudo:MUTED?1:0,t:Date.now()}));hang()}catch(e){console.warn('atualização: call',e)}}
function voltarCall(){let v=null;try{v=JSON.parse(sessionStorage.getItem(VK)||'null');sessionStorage.removeItem(VK)}catch(e){}
 if(!v||Date.now()-v.t>180000)return;let n=0;
 const mudar=()=>{if(!v.mudo)return;let k=0;const i=setInterval(()=>{if(++k>150)return clearInterval(i);if(INCALL&&q('#mu')){clearInterval(i);if(!MUTED)q('#mu').click()}},100)};
 const entrar=()=>{const b=q('#v10bar');b&&b.remove();mudar();window.conectar(v.m)};
 const iv=setInterval(async()=>{n++;let ok=0;try{ok=!!(S.p&&!q('#app').hidden&&RM&&RM.ok!==0&&window.conectar&&(v.m!='p'||srvOn()))}catch(e){}
  if(!ok){if(n>60){clearInterval(iv);T('Não consegui voltar à call. Entre de novo.')}return}
  clearInterval(iv);if(INCALL)return;
  /* o navegador pode exigir um toque para liberar o áudio: nesse caso mostra o botão */
  try{AC=AC||novoAC();await Promise.race([AC.resume(),new Promise(r=>setTimeout(r,800))])}catch(e){}
  if(AC&&AC.state=='running')entrar();else{bar('Atualizado! Toque para voltar à call.',entrar);q('#v10bar button').textContent='Voltar à call'}},500)}
voltarCall();
let ult=Date.now(),QUIETO=0,MANUAL=0,pend=null,baixou={k:'',t:0};
['pointerdown','keydown','touchstart','wheel','input'].forEach(ev=>addEventListener(ev,()=>{ult=Date.now()},{passive:true,capture:true}));
const parado=()=>safe()&&(D.hidden||Date.now()-ult>20000);
function aplicarQuieto(){if(!pend||!parado())return;const L=pend;pend=null;QUIETO=1;apply(L)}
function silencioso(L){
 if(inApp()&&!OTA){if(!window.ResenhaApp.baixarAtualizacao)return pagina(L,()=>apply(L));
  if(baixou.k!==L.k||Date.now()-baixou.t>3e5){baixou={k:L.k,t:Date.now()};window.ResenhaApp.baixarAtualizacao()}return}
 pend=L;aplicarQuieto()}
setInterval(aplicarQuieto,3000);D.addEventListener('visibilitychange',aplicarQuieto);
try{if(sessionStorage.getItem('rs_atualizou')){sessionStorage.removeItem('rs_atualizou');setTimeout(()=>T('Resenha atualizado · chave '+KEY),4000)}}catch(e){}
let busy=0;
async function check(auto,manual){
 if(busy||location.protocol=='file:')return;busy=1;
 try{
  const L=V10.latest=await latest();
  if(isNew(L)){
   let tried=null;try{tried=JSON.parse(sessionStorage.getItem('v10t')||'null')}catch(e){}
   const loop=tried&&tried.v==L.v&&tried.k==L.k&&Date.now()-tried.t<90000; /* já tentou há pouco: não entra em loop se o cache da hospedagem atrasar */
   if(manual){MANUAL=1;QUIETO=0;await apply(L)}
   else if(L.m>VER||L.f>=L.v){FORCED=1;forcada(L,!loop)}
   else if(!loop)silencioso(L);
  }else if(manual){T('Você já está na versão mais recente (v'+VER+').');try{if(inApp()&&window.ResenhaApp.verificarAtualizacao)window.ResenhaApp.verificarAtualizacao()}catch(e){}}
 }catch(e){if(manual)T('Não consegui verificar agora. Tente de novo.')}
 finally{busy=0}
}
function update(manual){return check(1,!!manual)}
V10.update=update;V10.check=check;
/* o app Android chama isto quando os arquivos novos já estão no aparelho */
let otaT=0;
window.__otaPronta=V10.otaPronta=()=>{OTA=1;if(FORCED)return apply(V10.latest);clearTimeout(otaT);
 (function tenta(){let ocupado=false;ocupado=!MANUAL&&!parado();if(!ocupado){QUIETO=MANUAL?0:1}
  if(ocupado){otaT=setTimeout(tenta,3000);return}
  try{save()}catch(e){}otaT=setTimeout(()=>apply(V10.latest),700)})()};
setTimeout(()=>check(1),2000);setTimeout(measure,2500);
setInterval(()=>{if(!D.hidden)check(1)},30000);
D.addEventListener('visibilitychange',()=>{if(!D.hidden)check(1)});addEventListener('online',()=>check(1));

/* ---------- 4) PC: a call é uma PÁGINA (não uma camada por cima). Tocar em canal/menu troca na hora ---------- */
const tog=()=>{const c=q('#call');D.body.classList.toggle('v-call',!!c&&!c.hidden&&isPC());let on=0;try{on=INCALL?1:0}catch(e){}D.body.classList.toggle('v-incall',!!on);try{D.body.dataset.cm=on?CM:''}catch(e){}};
if(q('#call'))new MutationObserver(tog).observe(q('#call'),{attributes:true,attributeFilter:['hidden']});
setInterval(tog,1500);
const _min=minCall,_open=openCall;
minCall=function(){if(!isPC())return _min();const c=q('#call');c.hidden=true;c.classList.remove('out');const m=q('#mini');m&&m.remove();tog()};
openCall=function(){if(!isPC())return _open();const m=q('#mini');m&&m.remove();q('#call').hidden=false;tog()};
/* clicou em Geral/Servidor/jogador no menu: a call sai da frente NA HORA (continua ativa, com bolinha verde no menu) */
D.addEventListener('click',e=>{
 if(!isPC())return;const b=e.target.closest&&e.target.closest('#pcs [data-a]');if(!b)return;
 const c=q('#call');if(b.dataset.a!='call'&&c&&!c.hidden)minCall();
},true);

/* ---------- 5) volume: Mínimo / Médio / Máximo + limitador contra estouro ---------- */
const LVL={min:.35,med:.7,max:1},NAME={min:'Mínimo',med:'Médio',max:'Máximo'};
const vol=()=>{try{return LVL[localStorage.getItem('rs_vol')]?localStorage.getItem('rs_vol'):'med'}catch(e){return'med'}};
const F=()=>LVL[vol()];
V10.vol=vol;V10.volName=()=>NAME[vol()];
const ACS=new Set;
const mpl=HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play=function(...a){try{if(!this.muted)this.volume=F()}catch(e){}return mpl.apply(this,a)};
/* tudo que vai para a caixa de som passa por: ganho do volume -> limitador (nada passa de -3 dB) */
const oc=AudioNode.prototype.connect,od=AudioNode.prototype.disconnect;
const master=ac=>{if(ac._v10)return ac._v10;const g=new GainNode(ac,{gain:F()}),l=new DynamicsCompressorNode(ac,{threshold:-8,knee:4,ratio:20,attack:.003,release:.12});oc.call(g,l);oc.call(l,ac.destination);ACS.add(ac);return ac._v10=g};
AudioNode.prototype.connect=function(d,...r){try{if(window.AudioDestinationNode&&d instanceof AudioDestinationNode&&this.context===d.context){oc.call(this,master(this.context),...r);return d}}catch(e){}return oc.call(this,d,...r)};
AudioNode.prototype.disconnect=function(d,...r){try{if(window.AudioDestinationNode&&d instanceof AudioDestinationNode&&d.context._v10){return od.call(this,d.context._v10,...r)}}catch(e){}return od.call(this,d,...r)};
function setVol(k){
 try{localStorage.setItem('rs_vol',k)}catch(e){}
 ACS.forEach(ac=>{try{ac._v10.gain.value=F()}catch(e){}});
 D.querySelectorAll('audio,video').forEach(m=>{try{if(!m.muted)m.volume=F()}catch(e){}});
 try{S.p.vol=k;save()}catch(e){}
}
V10.volNext=()=>{const o=['min','med','max'],k=o[(o.indexOf(vol())+1)%3];setVol(k);ping();return k};

/* ---------- 6) som quando alguém te marca com @ ---------- */
let pingUrl='';
function mkWav(){
 const sr=22050,n=Math.floor(sr*.55),b=new DataView(new ArrayBuffer(44+n*2)),w=(o,s)=>[...s].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt(0)));
 w(0,'RIFF');b.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,sr,true);b.setUint32(28,sr*2,true);b.setUint16(32,2,true);b.setUint16(34,16,true);w(36,'data');b.setUint32(40,n*2,true);
 for(let i=0;i<n;i++){const t=i/sr,f=t<.17?1318.5:1760,tt=t<.17?t:t-.17,env=Math.exp(-tt*(t<.17?12:8))*Math.min(1,t*500),s=(Math.sin(2*Math.PI*f*t)+.25*Math.sin(4*Math.PI*f*t))*env*.45;b.setInt16(44+i*2,Math.max(-1,Math.min(1,s))*32767,true)}
 return URL.createObjectURL(new Blob([b.buffer],{type:'audio/wav'}));
}
function ping(){try{if(!pingUrl)pingUrl=mkWav();const a=new Audio(pingUrl);a.play().catch(()=>{})}catch(e){}}
V10.ping=ping;
const mentions=m=>{try{if(!S.p||!m||m.u===S.p.user||typeof m.x!='string')return false;const u=S.p.user.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');return new RegExp('(^|[^\\w.])@'+u+'(?![\\w.])','i').test(m.x)}catch(e){return false}};
const _inc=incoming;
incoming=m=>{
 try{if(m&&m.pid&&V10.rejects(m.pid))return}catch(e){}
 const novo=!!m&&!S.m.some(x=>x.id==m.id)&&Date.now()-m.t<15000&&mentions(m);
 _inc(m);if(novo&&S.p&&S.p.sons!='0')setTimeout(ping,160);
};

/* ---------- 7) tela compartilhada: nítida, sem esticar, taxa de bits alta ---------- */
function tune(){
 try{
  if(typeof PC=='undefined')return;
  const mobile=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent),eco=!!window.ECO;
  /* cada amigo recebe uma cópia separada (P2P): o limite de vídeo é um TOTAL dividido entre eles, senão o envio entope e a voz corta junto */
  const n=Math.max(1,Object.values(PC).filter(pc=>pc.connectionState=='connected').length);
  Object.values(PC).forEach(pc=>{try{pc.getSenders().forEach(se=>{
   const tr=se.track;if(!tr)return;
   const p=se.getParameters(),video=tr.kind=='video',fraca=!!pc._fraca;
   if(!video){ /* voz: prioridade máxima; teto menor na economia ou com a rede ruim */
    const e=p.encodings&&p.encodings[0],teto=eco?56000:fraca||pc._nivel==1?72000:128000; /* o teto inclui a cópia anti-corte (RED), que dobra o tamanho */if(!e||(se._voz&&e.maxBitrate==teto))return;se._voz=1;e.priority=e.networkPriority='high';
    if(teto)e.maxBitrate=teto;else delete e.maxBitrate;se.setParameters(p).catch(()=>{});return}
   if(!XS.some(s=>s.getTracks().includes(tr)))return;
   const cam=!!(VID.cam&&VID.cam.getTracks().includes(tr)); /* câmera: movimento fluido; tela: texto nítido */
   try{tr.contentHint=cam?'motion':'detail'}catch(e){}
   if(!p.encodings||!p.encodings.length)p.encodings=[{}];
   const e=p.encodings[0];
   const total=cam?(mobile?25e5:6e6):(mobile?25e5:6e6),max=cam?(mobile?18e5:35e5):(mobile?2e6:35e5);
   let taxa=Math.round(Math.max(cam?25e4:6e5,Math.min(max,total/n)));
   if(eco)taxa=Math.min(taxa,6e5);else if(fraca)taxa=Math.min(taxa,cam?35e4:9e5);
   const pref=eco||fraca?'balanced':cam?'maintain-framerate':'maintain-resolution',escala=eco?2:fraca?1.5:1;
   if(e.maxBitrate==taxa&&p.degradationPreference==pref&&e.scaleResolutionDownBy==escala)return;
   e.maxBitrate=taxa;e.maxFramerate=eco?15:30;e.scaleResolutionDownBy=escala;p.degradationPreference=pref;
   se.setParameters(p).catch(()=>{});
  })}catch(e){}});
 }catch(e){}
}
window.ajustaEnvio=tune;setInterval(tune,2000);

/* ---------- 8) foto de perfil: funciona em celular fraco, foto grande, HEIC/EXIF e navegadores sem WebP ---------- */
avMake=function(src,cb){
 const N=128;let fin=0;
 const done=c=>{if(fin)return;fin=1;try{
  let ty='image/jpeg';try{if(c.toDataURL('image/webp',.8).startsWith('data:image/webp'))ty='image/webp'}catch(e){}
  let qv=.84,o=c.toDataURL(ty,qv);while(o.length>9000&&qv>.3){qv-=.08;o=c.toDataURL(ty,qv)}
  if(o.length>14000)o=c.toDataURL('image/jpeg',.6);
  cb(o)}catch(e){T('Não consegui usar essa foto. Tente outra.')}};
 const draw=(im,w,h)=>{const m=Math.min(w,h),c=D.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,N,N);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(im,(w-m)/2,(h-m)/2,m,m,0,0,N,N);done(c)};
 const viaImg=(url,rev,next)=>{const i=new Image();i.onload=()=>{try{draw(i,i.naturalWidth||i.width,i.naturalHeight||i.height)}catch(e){next&&next()}finally{rev&&URL.revokeObjectURL(url)}};i.onerror=()=>{rev&&URL.revokeObjectURL(url);next&&next()};i.src=url};
 const fail=()=>{if(!fin){fin=1;T('Esse formato de foto não é aceito. Use JPG ou PNG.')}};
 if(typeof src=='string')return viaImg(src,0,fail);
 const rd=()=>{const r=new FileReader();r.onload=()=>viaImg(r.result,0,fail);r.onerror=fail;try{r.readAsDataURL(src)}catch(e){fail()}};
 const img=()=>{let u;try{u=URL.createObjectURL(src)}catch(e){return rd()}viaImg(u,1,rd)};
 if(window.createImageBitmap){
  /* decodifica já reduzida (não estoura a memória com foto de 50 MP) e respeita a rotação da câmera */
  const t2=()=>createImageBitmap(src,{resizeWidth:512,resizeQuality:'high'}).then(b=>{draw(b,b.width,b.height);b.close&&b.close()}).catch(img);
  createImageBitmap(src,{imageOrientation:'from-image'}).then(b=>{if(Math.max(b.width,b.height)>4096){b.close&&b.close();return t2()}draw(b,b.width,b.height);b.close&&b.close()}).catch(t2);
 }else img();
};
})();
