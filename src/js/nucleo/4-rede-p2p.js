/* @@JS_NET */
function loadPeer(){return new Promise((ok,no)=>{if(window.Peer)return ok();const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';s.integrity='sha384-nlUQ8ZqCbvStErob+biJNzSgltf6urV3VGqhfIfzhmg9RXmpeRm76ELw0pYnKlTR';s.crossOrigin='anonymous';s.onload=ok;s.onerror=()=>{const c=document.createElement('script');c.src='https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';c.integrity='sha384-nlUQ8ZqCbvStErob+biJNzSgltf6urV3VGqhfIfzhmg9RXmpeRm76ELw0pYnKlTR';c.crossOrigin='anonymous';c.onload=ok;c.onerror=no;document.head.append(c)};document.head.append(s)})}
/* P2P em estrela: o 1º a abrir vira "host" e repassa tudo; se ele sair, os outros elegem outro. Mesma API do room.
   v5: cada tentativa tem seu Peer; eventos de Peer antigo são ignorados; Peer ainda conectando só é destruído depois de abrir (evita
   "WebSocket is closed before the connection is established"); backoff com limite; vigia (watchdog) de abertura; X.ok só é 1 com conexão real. */
function p2p(){const snd=(c,m)=>{if(c.open)try{c.send(m)}catch(e){console.warn('p2p',e)}};const H={},PL=[],HID=CFG.ui.sala+'-'+h53(GL.base).toString(36)+'-host';let dx={},v2=0;/* dx = canais diretos entre quem não é o centro; v2 = o centro sabe não repetir o que já foi direto */
const DIR=new Set(['m','r','lp','typ','hist','avs']),conhecido=id=>{const q=tb[id]&&tb[id].presence;return !!(q&&(q.uid||q.srvh))},pronto=id=>{const e=dx[id];return !!(e&&e.c.open&&Date.now()-e.rx<13000&&conhecido(id))};
const fila=[];let peer,me,hc,hp,cx={},host=0,cn={},tb={},pres={},rt,hbT,openT,softT,lastRx=0,sig=0;
/* o 1º a abrir vira o centro da sala; celular minimizado é um centro ruim (o sistema congela a página), então ele tenta entrar como cliente antes */
const CEL=!/[?&]prox=/.test(location.search)&&(/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||matchMedia('(pointer:coarse)').matches);let clFirst=CEL;const PO=()=>({config:{iceServers:ICE.iceServers}});
const txt=(v,n)=>typeof v=='string'&&v.length<=n&&!/[<>"'&`]/.test(v),limpa=()=>Object.values(tb).map(e=>{if(e.isMe)return e;const p={...e.presence};if(!txt(p.uid,128)||!p.uid||!txt(p.u,24)){delete p.uid;delete p.u;delete p.call}if(p.mc!=null&&!txt(p.mc,24))delete p.mc;if(p.ed!=null&&!txt(p.ed,12))delete p.ed;if(p.av!=null&&!(typeof p.av=='string'&&p.av.length<60000&&/^data:image\/(webp|jpeg|png|gif);base64,[A-Za-z0-9+\/=]+$/.test(p.av)))delete p.av;if(p.tags!=null)p.tags=Array.isArray(p.tags)?p.tags.filter(t=>txt(t,24)).slice(0,20):[];return{...e,presence:p}}),fire=()=>PL.forEach(f=>{try{f({peers:limpa(),joined:[],left:[]})}catch(e){console.warn('onPeers',e)}}),deliver=(t,d,from)=>(H[t]||[]).forEach(f=>{try{f({topic:t,data:d,peer:from,isMe:false})}catch(e){console.warn('evento '+t,e)}}),semHb=p=>JSON.stringify({...(p||{}),hb:0}),vivo=(id,hb)=>{Object.values(cn).forEach(c=>snd(c,{t:'hb1',id,hb}));fire()},pub=()=>{Object.values(cn).forEach(c=>snd(c,{t:'tbl',tb,v:2}));fire()};
const upd=()=>{X.ok=host?((sig||Object.values(cn).some(c=>c.open))?1:0):((hc&&hc.open)?1:0)};
/* destrói com segurança: Peer que ainda está abrindo o WebSocket só é fechado depois de abrir (ou em 4 s) */
const kill=pr=>{if(!pr||pr.destroyed)return;const d=()=>{try{pr.destroy()}catch(e){}};if(pr.open||pr.disconnected)return d();const t=setTimeout(d,4000),f=()=>{clearTimeout(t);d()};try{pr.once('open',f);pr.once('error',f)}catch(e){f()}};
const drop=()=>{const o=peer;peer=null;hc=null;hp=null;cx={};dx={};v2=0;me=null;sig=0;clearInterval(hbT);clearTimeout(openT);clearTimeout(softT);kill(o)};
/* a sala (conexões diretas) sobrevive à queda do servidor de sinalização: só ele fica tentando voltar, sem derrubar ninguém */
const live=()=>host?Object.values(cn).some(c=>c.open):!!(hc&&hc.open),sigErr=e=>['network','socket-error','socket-closed','server-error'].includes(e&&e.type);
const soft=pr=>{sig=0;upd();clearTimeout(softT);const go=()=>{if(peer!==pr||pr.destroyed||sig)return;try{if(pr.disconnected)pr.reconnect()}catch(e){}softT=setTimeout(go,5000)};softT=setTimeout(go,3000)};
const oi=c=>{if(conhecido(c.peer))snd(c,{t:'oi'})};
const liga=(c)=>{const e=dx[c.peer]={c,rx:0,ini:Date.now()};const fora=()=>{if(dx[c.peer]===e)delete dx[c.peer]};c.on('open',()=>oi(c));c.on('close',fora);c.on('error',fora);
 c.on('data',d=>{if(!d||dx[c.peer]!==e||!conhecido(c.peer))return;if(d.t=='oi'){const novo=!e.rx;e.rx=Date.now();if(novo)oi(c)}else if(d.t=='ev'&&DIR.has(d.topic))deliver(d.topic,d.data,c.peer)})};
/* quem tem o id menor disca; um canal por par. Se não abrir em 20 s, desiste e tenta de novo depois (enquanto isso vai pelo centro) */
const malha=()=>{if(host||!me||!v2||!peer||!peer.open)return;Object.entries(dx).forEach(([id,e])=>{if(!tb[id]||(!e.c.open&&Date.now()-e.ini>20000)){try{e.c.close()}catch(x){}delete dx[id]}else oi(e.c)});
 Object.keys(tb).forEach(id=>{const q=tb[id].presence;if(id==me||id==HID||dx[id]||!(me<id)||!q||!q.dx||!conhecido(id))return;try{liga(peer.connect(id,{reliable:true,label:'d'}))}catch(x){console.warn('direto',x)}})};
setInterval(malha,4000);
const X={p2p:1,ok:0,fails:0,err:'',st:'',diretos:()=>Object.keys(dx).filter(pronto).length,on(t,f){(H[t]=H[t]||[]).push(f)},onPeers(f){PL.push(f)},peers:()=>limpa(),
async presence(p){let mud=0;Object.entries(p).forEach(([k,v])=>{if(JSON.stringify(pres[k]??null)===JSON.stringify(v))return;mud=1;v===null?delete pres[k]:pres[k]=v});if(!me||!mud)return;if(host){const so=tb[me]&&semHb(tb[me].presence)===semHb(pres);tb[me]={peer:me,presence:{...pres},isMe:true};so?vivo(me,pres.hb):pub()}else if(hc&&hc.open)hc.send({t:'pres',p:pres})},
async emit(t,d){if(host)Object.entries(cn).forEach(([id,c])=>snd((t=='px'||t=='px3')&&cx[id]&&cx[id].open?cx[id]:c,{t:'ev',topic:t,data:d,from:me}));else if(hc&&hc.open){const ja=v2&&DIR.has(t)?Object.keys(dx).filter(pronto):[];ja.forEach(id=>snd(dx[id].c,{t:'ev',topic:t,data:d}));hc.send({t:'ev',topic:t,data:d,skip:ja})}else if((t=='m'||t=='r'||t=='rtc')&&!host){fila.push([t,d]);if(fila.length>50)fila.shift()}}};
pres.dx=1;
/* e = erro do PeerJS. "Normais" (sem centro na sala, centro caiu, id já ocupado) são eleição e não contam como falha */
function retry(e){const ty=e&&e.type||'erro',norm=ty=='peer-unavailable'||ty=='unavailable-id'||ty=='close';X.ok=0;X.err=norm?'':ty;if(!norm)X.fails++;drop();tb={};cn={};clearTimeout(rt);
const d=norm?(ISH?80+Math.random()*220:300+Math.random()*1200):Math.min(10000,1200*Math.pow(2,Math.min(X.fails,4)))+Math.random()*600;rt=setTimeout(join,d)}
const wd=(pr,ms)=>{clearTimeout(openT);openT=setTimeout(()=>{if(peer===pr&&!pr.open&&!live())retry({type:'timeout'})},ms)};
const lost=pr=>{if(peer!==pr||pr.destroyed)return;if(live())return soft(pr);sig=0;upd();wd(pr,20000);try{pr.reconnect()}catch(e){retry({type:'network'})}};
function join(){if(clFirst){clFirst=0;return cl()}host=0;cn={};cx={};tb={};sig=0;X.ok=0;const pr=peer=new Peer(HID,PO());wd(pr,15000);
pr.on('disconnected',()=>lost(pr));
pr.on('open',id=>{if(peer!==pr)return;clearTimeout(openT);clearTimeout(softT);X.fails=0;X.err='';sig=1;me=id;if(!host){host=1;tb={};clearInterval(hbT);hbT=setInterval(()=>Object.values(cn).forEach(c=>snd(c,{t:'hb'})),3000)}tb[me]={peer:me,presence:{...pres},isMe:true};upd();fire()});
pr.on('connection',c=>{if(peer!==pr)return;if(c.label=='px'){cx[c.peer]=c;const rx=()=>{if(cx[c.peer]===c)delete cx[c.peer]};c.on('close',rx);c.on('error',rx);return}const o=cn[c.peer];if(o&&o!==c){try{o.close()}catch(x){}}cn[c.peer]=c;upd();
const bye=()=>{if(cn[c.peer]===c){delete cn[c.peer];const x=cx[c.peer];if(x){try{x.close()}catch(e){}delete cx[c.peer]}delete tb[c.peer];upd();pub()}};
c.on('data',d=>{if(!d||cn[c.peer]!==c)return;if(d.t=='bye'){bye();try{c.close()}catch(x){}return}if(d.t=='pres'&&d.p&&typeof d.p=='object'&&JSON.stringify(d.p)!==JSON.stringify(tb[c.peer]&&tb[c.peer].presence)){const so=tb[c.peer]&&semHb(tb[c.peer].presence)===semHb(d.p);tb[c.peer]={peer:c.peer,presence:d.p};so?vivo(c.peer,d.p.hb):pub()}if(d.t=='ev'&&(q=>q&&(q.uid||q.srvh))(tb[c.peer]&&tb[c.peer].presence)){deliver(d.topic,d.data,c.peer);Object.entries(cn).forEach(([id,o])=>o!=c&&!(Array.isArray(d.skip)&&d.skip.includes(id))&&snd(o,{t:'ev',topic:d.topic,data:d.data,from:c.peer}))}});c.on('close',bye);c.on('error',bye);setTimeout(()=>{if(host&&c.open)fila.splice(0).forEach(([a,b])=>X.emit(a,b))},2500)});
pr.on('error',e=>{if(peer!==pr)return;if(e.type=='unavailable-id'){drop();cl()}else if(sigErr(e)&&live())soft(pr);else retry(e)})}
/* CLIENTE: o Peer (sinalização) é reaproveitado. Se só a conexão com o host falhar (ICE lento, host recarregando), disca de novo no MESMO Peer
   (até 3 vezes, 20 s a 1ª) em vez de destruir tudo e recomeçar; só refaz a eleição se o host sumiu de vez. */
const dial=(pr,n)=>{if(peer!==pr||pr.destroyed||!pr.open)return;X.st=n?'conectando ao host (tentativa '+(n+1)+')':'conectando ao host';
 const c=hc=pr.connect(HID,{reliable:true});let was=0;
 const miss=why=>{clearTimeout(ot);if(peer!==pr||hc!==c)return;hc=null;hp=null;try{c.close()}catch(e){}clearInterval(hbT);X.st='host não respondeu';
  if(was||n>=2||!pr.open||pr.disconnected)return retry({type:was?'close':why||'timeout'});setTimeout(()=>dial(pr,n+1),600+Math.random()*900)};
 const ot=setTimeout(()=>{if(!c.open)miss('timeout')},n?12000:20000);
 c.on('open',()=>{clearTimeout(ot);if(peer!==pr||hc!==c)return;was=1;X.fails=0;X.err='';X.st='';clFirst=CEL;lastRx=Date.now();upd();c.send({t:'pres',p:pres});
 try{const p2=hp=pr.connect(HID,{reliable:false,label:'px'});const gone=()=>{if(hp===p2)hp=null};p2.on('data',d=>{if(hp!==p2||!d)return;lastRx=Date.now();if(d.t=='ev')deliver(d.topic,d.data,d.from)});p2.on('close',gone);p2.on('error',gone)}catch(e){hp=null}
 clearInterval(hbT);hbT=setInterval(()=>{if(document.hidden)return;if(Date.now()-lastRx>45000)retry({type:'close'})},5000)});
 c.on('error',()=>miss('close'));
 c.on('data',d=>{if(hc!==c)return;lastRx=Date.now();if(!d)return;if(d.t=='hb1'){const e=tb[d.id];if(e){tb[d.id]={...e,presence:{...e.presence,hb:d.hb}};fire()}return}if(d.t=='hostbye'){retry({type:'close'});return}if(d.t=='tbl'&&d.tb){tb={};Object.entries(d.tb).forEach(([k,v])=>tb[k]={...v,isMe:k==me});v2=d.v==2;fire();malha();fila.splice(0).forEach(([a,b])=>X.emit(a,b))}if(d.t=='ev')deliver(d.topic,d.data,d.from)});
 c.on('close',()=>{if(peer===pr&&hc===c)miss('close')})};
function cl(){host=0;sig=0;cn={};X.ok=0;X.st='procurando o host';const pr=peer=new Peer(undefined,PO());wd(pr,15000);
pr.on('disconnected',()=>lost(pr));
pr.on('open',id=>{if(peer!==pr)return;clearTimeout(openT);clearTimeout(softT);sig=1;if(hc&&hc.open)return;me=id;dial(pr,0)});
pr.on('connection',c=>{if(peer===pr&&c.label=='d')liga(c)});
pr.on('error',e=>{if(peer!==pr)return;if(sigErr(e)&&live())return soft(pr);if(CEL&&e.type!='peer-unavailable')clFirst=1;/* sem centro na sala: aí sim vira o centro */retry(e)})}
/* HOST PRINCIPAL: a guia do MineHost (?prox=) é o centro ideal (PC, sempre aberta). Se outro vira centro antes (amigo abriu primeiro),
   ele cede assim que vê o host na sala (fora de call) e o host reassume o endereço da sala; todos reconectam sozinhos. */
const ISH=/[?&]prox=/.test(location.search);let yl=0;
setInterval(()=>{if(!host||ISH||yl||(typeof INCALL!='undefined'&&INCALL))return;if(!Object.values(tb).some(t=>!t.isMe&&t.presence&&t.presence.srvh))return;yl=1;
 Object.values(cn).forEach(c=>snd(c,{t:'hostbye'}));setTimeout(()=>{yl=0;clFirst=1;clearTimeout(rt);drop();tb={};cn={};X.st='cedendo a sala ao host';rt=setTimeout(join,2500+Math.random()*1500)},150)},2000);
/* centro em celular minimizado congela e ninguém mais se fala: passa a vez (fora de call) */
let ht;document.addEventListener('visibilitychange',()=>{clearTimeout(ht);if(!CEL||!document.hidden)return;ht=setTimeout(()=>{if(!document.hidden||!host||(typeof INCALL!='undefined'&&INCALL)||!Object.values(cn).some(c=>c.open))return;
 Object.values(cn).forEach(c=>snd(c,{t:'hostbye'}));setTimeout(()=>{clFirst=1;clearTimeout(rt);drop();tb={};cn={};X.ok=0;fire();rt=setTimeout(join,6000)},150)},3000)});
join();
/* a internet voltou: tenta já, sem esperar o backoff */
addEventListener('online',()=>{if(X.ok)return;X.fails=0;clearTimeout(rt);drop();rt=setTimeout(join,300)});
addEventListener('pagehide',()=>{try{if(host)Object.values(cn).forEach(c=>snd(c,{t:'hostbye'}));else if(hc&&hc.open)hc.send({t:'bye'});clearTimeout(rt);peer&&peer.destroy()}catch(e){}});
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
/* voltou do segundo plano: o sistema congelou os timers, então dá um tempo para a conexão se recuperar antes de achar que o host caiu */
document.addEventListener('visibilitychange',()=>{if(!document.hidden)lastRx=Date.now()});
return X}
async function net(){const c=window.claude;if(c&&c.use){const g=n=>c.use(n).catch(()=>null);[RM,DB]=await Promise.all([g('room'),g('db')]);const us=await g('user');try{uid=us?await us.id():null}catch(e){}}
/* fora do claude.ai não há login: usa a identidade do aparelho. Sem uid a sala descarta mensagens, áudios e chamadas */
if(!uid){uid=localStorage.getItem('mc_id');if(!uid){uid=crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2);Guarda.gravar('mc_id',uid)}}
if(!RM){for(let i=0;i<3&&!RM;i++){try{await loadPeer();RM=p2p()}catch(e){console.warn('PeerJS',e);if(i<2)await new Promise(r=>setTimeout(r,1500*(i+1)))}}if(!RM)addEventListener('online',()=>location.reload(),{once:true});if(!RM)setTimeout(()=>toast('Não consegui carregar o P2P (internet ou bloqueio). Verifique a conexão e recarregue.'),1500)}}
let KNOWN={},live=0;
function histPack(){const L=S.m.slice(-50),ix=f=>{for(let i=S.m.length-1;i>=0;i--){const x=S.m[i];if(f(x))return i}return -1},tx=(x,k)=>x&&x.type=='text'&&typeof x.x=='string'&&x.x.startsWith(k);
const c=ix(x=>tx(x,'\u2063SRV:')),o=ix(x=>tx(x,'\u2063SRVOFF:')),mo=ix(x=>x.type=='file'&&x.mod),pin=[];
[c,o>c?o:-1,mo].forEach(i=>{const x=i>=0&&S.m[i];if(x&&!L.includes(x))pin.push(x)});
let v=6e5;return pin.concat(L).reverse().map(m=>{if(!m.src||m.src.length<=3e4)return m;if(m.src.length<=v){v-=m.src.length;return m}return{...m,src:null}}).reverse()}
function avPack(){const o={};let n=0,z=0;for(let i=S.m.length-1;i>=0&&n<12;i--){const u=S.m[i].u;if(o[u]||!S.p||u==S.p.user)continue;const a=U[u]&&U[u].av;if(avOk(a)&&a.length<16000&&z+a.length<120000){o[u]=a;n++;z+=a.length}}return o}
function avRx(e){if(e.isMe||!e.data||typeof e.data!='object')return;let c=0;Object.entries(e.data).slice(0,12).forEach(([u,a])=>{if(/^[a-z0-9_.]{2,20}$/.test(u)&&avOk(a)&&a.length<16000&&!(U[u]&&U[u].av)){U[u]={...(U[u]||{}),av:a};c=1}});if(c){document.querySelectorAll('img.av[data-u]').forEach(i=>{const a=av(i.dataset.u);if(i.getAttribute('src')!=a)i.src=a});save()}}
/* ESTADO DO SERVIDOR: uma fonte só (SRVST.on). SRV_ON é apenas um espelho de leitura. */
function srvOn(){return !!(window.SRVST&&SRVST.on)}
/* tipo de call do canal aberto: canal Servidor = proximidade (p); Geral = normal (n) */
function callKind(){return window.CHN=='mc'?'p':'n'}
/* pessoas (sem mim) numa call do tipo k; proximidade só conta com o servidor ligado */
function callPeers(k){if(k=='p'&&!srvOn())return[];return(PEERS||[]).filter(p=>!p.isMe&&p.presence&&p.presence.call==k)}
function callCount(k){return callPeers(k).length+(typeof INCALL!='undefined'&&INCALL&&CM==k?1:0)}
function online(){if(RM&&RM.p2p){if(RM.ok===0&&RM.fails>=2&&!window._dn){window._dn=1;toast('Sem conexão com a sala. Tentando reconectar…')}else if(RM.ok&&window._dn){window._dn=0;toast('Reconectado à sala')}}const on=new Set(),cn=callCount(callKind());PEERS.forEach(p=>p.presence&&p.presence.u&&on.add(p.presence.u));if(S.p.teste=='1')BOTS.forEach(b=>on.add(b.u));$('#sub').textContent=(RM?(RM.ok===0?(RM.fails>=2?'Sem conexão. Tentando de novo…':'Conectando…'):on.size+' online'):'Offline')+(cn?' · '+cn+' na chamada':'')}
function onPeers(c){PEERS=c.peers;setTimeout(()=>window.refRows&&refRows(),0);PEERS.forEach(p=>{const q=p.presence;if(q&&q.u&&q.av&&avOk(q.av))U[q.u]={av:q.av,mc:q.mc,ed:q.ed,tags:q.tags}});document.querySelectorAll('img.av[data-u]').forEach(i=>{const a=av(i.dataset.u);if(i.getAttribute('src')!=a)i.src=a});const me=PEERS.find(p=>p.isMe);let nw=0;
if(me&&me.presence&&me.presence.u&&!(window.Conta&&Conta.ses&&Conta.ses.u===S.p.user)&&PEERS.some(p=>!p.isMe&&p.presence&&p.presence.u==S.p.user&&!sameAcc(p.presence,me.presence)&&(p.presence.t<me.presence.t||(p.presence.t==me.presence.t&&p.peer<me.peer))))return block('Seu @ já está conectado em outra guia ou aparelho.');
const now={};PEERS.forEach(p=>{const u=p.presence&&p.presence.u;if(u&&!p.isMe){now[p.peer]=u;if(!KNOWN[p.peer])nw=1}});
/* Reconexão gera um peer novo para o mesmo @: o aviso é por @ e só sai se a pessoa sumir por mais de 25 s */
const LEFT=(window.__LEFT=window.__LEFT||{}),antes=new Set(Object.values(KNOWN)),agora=new Set(Object.values(now));
agora.forEach(u=>{if(antes.has(u))return;if(LEFT[u]){clearTimeout(LEFT[u]);delete LEFT[u];return}if(live)note('@'+u+' entrou')});
antes.forEach(u=>{if(agora.has(u)||LEFT[u])return;LEFT[u]=setTimeout(()=>{delete LEFT[u];if(!Object.values(KNOWN).includes(u)&&live)note('@'+u+' saiu')},25000)});
if(nw&&RM.p2p&&me&&Object.keys(KNOWN).every(k=>me.peer<k)){setTimeout(()=>RM.emit('hist',histPack()),800);setTimeout(()=>RM.emit('avs',avPack()),1300)}
KNOWN=now;online();if(INCALL)callUi()}
async function netStart(){await NET;if(DB){const d=DB.collection('users').doc(S.p.user);try{const s=await d.get();if(s.exists&&s.data().uid&&s.data().uid!==(uid||localStorage.getItem('mc_id')))return block('O @ '+S.p.user+' pertence a outra conta.')}catch(e){}
d.set({uid:uid||localStorage.getItem('mc_id'),av:S.p.avatar,mc:S.p.mc,ed:S.p.edition,tags:S.p.tags}).catch(()=>{});
DB.collection('users').onSnapshot(s=>{s.docs.forEach(x=>U[x.id]=x.data());window.refRows&&refRows();document.querySelectorAll('img.av[data-u]').forEach(i=>{const a=av(i.dataset.u);if(i.getAttribute('src')!=a)i.src=a})},e=>console.warn('sincronização:',e.code||e.message));
DB.collection('chat').orderBy('t','desc').limit(60).onSnapshot(s=>s.docChanges().forEach(c=>{const m={id:c.doc.id,...c.doc.data()};if(c.type=='added')incoming(m);if(c.type=='modified'){const o=S.m.find(x=>x.id==m.id);if(o){if(m.lp&&!o.lp){const l=cleanLp(m.lp);l&&setLp(o,l)}o.rx=m.rx||{};const d=document.querySelector(`[data-id="${m.id}"]`);d&&rx(d,o);save()}}}),e=>console.warn('sincronização:',e.code||e.message))}
if(RM){const autor=(e,u)=>{const p=RM.peers().find(x=>x.peer==e.peer);return !!(u&&p&&p.presence&&p.presence.u===u)},doSrv=(e,d)=>{const p=RM.peers().find(x=>x.peer==e.peer),q=p&&p.presence;return !!(q&&q.srvh&&q.srvu===d.u&&((d.type=='file'&&d.mod)||(d.type=='text'&&String(d.x).startsWith('\u2063SRV'))))};RM.on('m',e=>{if(!e.isMe&&e.data&&(autor(e,e.data.u)||doSrv(e,e.data)))incoming(e.data)});RM.on('r',e=>{if(e.isMe)return;const d=e.data||{},m=S.m.find(x=>x.id==d.id);if(m&&typeof d.e=='string'&&d.e.length<=8&&autor(e,d.u))react(m,d.e,d.u)});RM.on('rtc',rtc);RM.on('hist',e=>{if(!e.isMe&&Array.isArray(e.data))e.data.slice(0,40).forEach(incoming)});RM.on('lp',e=>{if(e.isMe||!e.data)return;const m=S.m.find(x=>x.id==e.data.id);if(m&&!m.lp&&autor(e,m.u)){const l=cleanLp(e.data.lp);l&&setLp(m,l)}});RM.on('typ',typRx);RM.on('avs',avRx);setInterval(online,2000);RM.onPeers(onPeers);
await RM.presence({u:S.p.user,uid,t:Date.now(),tags:S.p.tags,mc:S.p.mc,ed:S.p.edition,av:S.p.avatar});onPeers({peers:RM.peers(),joined:[],left:[]});setTimeout(()=>live=1,2500)}else online()}


/* @@REDE_AVISO: mostra quando a conexão caiu e testa o que está bloqueando */
(()=>{let desde=0,bar=null;
async function testar(out){out.textContent='Testando…';const tipos=new Set();let pc;
 try{pc=new RTCPeerConnection(ICE);pc.createDataChannel('t');pc.onicecandidate=e=>{if(e.candidate)tipos.add((/ typ (\w+)/.exec(e.candidate.candidate)||[])[1])};
  await pc.setLocalDescription(await pc.createOffer());await new Promise(r=>setTimeout(r,6000))}catch(e){}finally{pc&&pc.close()}
 out.textContent=!navigator.onLine?'Sem internet.':tipos.has('relay')?'Sua rede está OK (direta e retransmissor).':tipos.has('srflx')?'Sem retransmissor (TURN): pode falhar entre redes diferentes.':'Sua rede está bloqueando a voz. Tente outro Wi-Fi ou dados móveis.'}
setInterval(()=>{const caiu=typeof RM!='undefined'&&RM&&RM.p2p&&!RM.ok;if(!caiu){desde=0;if(bar){bar.remove();bar=null}return}
 desde=desde||Date.now();if(bar||Date.now()-desde<6000)return;
 bar=document.createElement('div');bar.id='redebar';bar.setAttribute('role','status');
 bar.style.cssText='position:fixed;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top,0px));z-index:10050;display:flex;gap:10px;align-items:center;justify-content:space-between;padding:8px 12px;border-radius:10px;background:#3a2f12;color:#ffe7a3;font-size:13px';
 bar.innerHTML='<span>Reconectando… suas mensagens serão enviadas ao voltar.</span><button class="btn">Testar</button>';
 bar.lastChild.onclick=()=>testar(bar.firstChild);document.body.append(bar)},1000)})();
