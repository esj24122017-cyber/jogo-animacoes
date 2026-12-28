
/* @@JS_SRV — servidor ligou, IPs, proximidade sem porta */
(()=>{const MK='\u2063SRV:',q=new URLSearchParams(location.search),K='mc_srv';
const cfg=()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return{}}};
if(q.get('j')||q.get('b'))Guarda.gravar(K,JSON.stringify({n:q.get('n')||'Servidor',j:q.get('j')||'',b:q.get('b')||''}));
const AUTO=q.get('ligou')=='1',HOST=AUTO||!!(q.get('prox')&&q.get('k'));Object.defineProperty(window,'SRV_ON',{get:()=>srvOn()?1:0,set(v){},configurable:true});
/*ASSIN*/
const FIXA=(()=>{try{const k=String(JSON.parse(document.getElementById('cfg-rede').textContent).chaveServidor||'').trim();return/^[\w-]{80,100}$/.test(k)?k:''}catch(e){return''}})();
const assin=new Map,chv=m=>PK+'|'+m.sg+'|'+m.x;
const conferir=async m=>{const c=chv(m);if(assin.has(c))return assin.get(c);let ok=false;try{const k=await vkey();if(k&&m.sg)ok=await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},k,b64u(m.sg),new TextEncoder().encode('SRV|'+m.x))}catch(e){}assin.set(c,ok);if(ok&&(FIXA||localStorage.getItem('mc_pk_link')===PK))try{localStorage.setItem('mc_pk_ok',PK)}catch(e){}return ok};
const estrito=()=>!!FIXA||(!!PK&&localStorage.getItem('mc_pk_ok')===PK);
setTimeout(()=>{if(HOST)return;const dentro=incoming;incoming=m=>{if(isSrvMsg(m)){if(m.x.startsWith(MK+'ST|'))return;const v=assin.get(chv(m));if(v===undefined){conferir(m).then(()=>incoming(m));return}if(!v&&estrito())return}dentro(m)}},0);
/*FIM-ASSIN*/
const cp=(t,b)=>{navigator.clipboard?.writeText(t).then(()=>{toast('Copiado: '+t);if(b){const o=b.textContent;b.textContent='Copiado!';setTimeout(()=>b.textContent=o,1500)}})};
const split=s=>{const m=String(s).trim().match(/^\[?([^\]]+?)\]?(?::(\d+))?$/);return m?[m[1],m[2]]:[s,'']};
const MKO='\u2063SRVOFF:';
const srvInfo=m=>{const i=S.m.indexOf(m);for(let j=i+1;j<S.m.length;j++){const x=S.m[j];if(x.type=='text'&&typeof x.x=='string'&&x.x!==m.x&&(x.x.startsWith(MK)||x.x.startsWith(MKO)))return{ended:1,t:x.t}}return window.SRVST&&SRVST.on?{ended:0}:{ended:1,t:0}};
const srvRefresh=()=>document.querySelectorAll('#list .row.srvrow').forEach(d=>{const m=S.m.find(x=>x.id==d.dataset.id);if(!m)return;const i=S.m.indexOf(m);d.replaceWith(el(m,S.m[i-1]))});
const hasOpen=()=>{for(let j=S.m.length-1;j>=0;j--){const x=S.m[j];if(x.type=='text'&&typeof x.x=='string'){if(x.x.startsWith(MKO))return 0;if(x.x.startsWith(MK))return Date.now()-x.t<180000?1:0}}return 0};
function card(d,m){if(!HOST&&!assin.has(chv(m)))conferir(m).then(()=>srvRefresh());const w=document.createElement('div');w.className='srvc';const si=srvInfo(m),nome=esc(d.n||'Servidor');
const head=(sub,st)=>`<div class="srv-hd"><img src="${SRV_LOGO}" alt=""><div><b>${nome}</b><small>${sub}</small></div><span class="st">${st}</span></div>`;
if(si.ended){w.classList.add('end');w.innerHTML=head(si.t?'Aberto de '+hm(m.t)+' até '+hm(si.t):'Aviso das '+hm(m.t),'Offline');return w}
w.innerHTML=head(esc(d.m||'Servidor aberto, pode entrar')+(HOST||assin.get(chv(m))?'':' · não verificado'),'Online')+'<div class="sbd"></div><div class="sf"></div>';
w.querySelector('.sf').dataset.t=m.t;const bd=w.querySelector('.sbd');
const row=(lb,ip,add)=>{if(!ip)return;const r=document.createElement('div');r.className='sr';const c=document.createElement('button');c.className='ip';c.title='Copiar endereço';c.innerHTML=`<small>${lb}</small><code>${esc(ip)}</code><em>Copiar</em>`;
c.onclick=e=>{e.stopPropagation();const t=c.querySelector('em');navigator.clipboard?.writeText(ip).then(()=>{t.textContent='Copiado ✓';setTimeout(()=>t.textContent='Copiar',1500)},()=>toast(ip))};r.append(c);
const b=document.createElement('button');b.className='btn';b.textContent='Adicionar';b.onclick=e=>{e.stopPropagation();add()};r.append(b);bd.append(r)};
row('Java',d.j,()=>{cp(d.j);sheet('Adicionar no Java',Object.assign(document.createElement('div'),{innerHTML:`<p>O IP <b>${esc(d.j)}</b> foi copiado.</p><p class="mu">No Minecraft Java: Multijogador → Adicionar servidor → cole o endereço → Concluído.</p>`}))});
row('Bedrock',d.b,()=>{const[ho,po]=split(d.b);location.href='minecraft://?addExternalServer='+encodeURIComponent(d.n||'Servidor')+'|'+ho+':'+(po||19132)});
if(d.px!==0){const go=document.createElement('button');go.className='btn pr';go.innerHTML=ic('radar',18)+' Entrar na call por proximidade';go.onclick=e=>{e.stopPropagation();callPick('p')};bd.append(go)}return w}
/* rodapé vivo: há quanto tempo está aberto e quantos estão na call */
setInterval(()=>document.querySelectorAll('.srvc .sf').forEach(f=>{const min=Math.max(0,Math.floor((Date.now()-f.dataset.t)/60000)),n=(PEERS||[]).filter(p=>p.presence&&p.presence.call=='p').length,t='Aberto há '+(min<60?min+' min':Math.floor(min/60)+' h '+min%60+' min')+' · '+(n?n+' na call':'ninguém na call');if(f.textContent!=t)f.textContent=t}),2000);
const el2=el;
window.srvRow=(m,c,nome)=>{const d=el2(Object.assign({},m,{type:'text',x:' ',tags:[],lp:null,re:null}),null),b=d.querySelector('.bub');d.classList.remove('me');
const i=d.querySelector('img.av');i.removeAttribute('data-u');i.src=SRV_LOGO;d.querySelector('.nm span').textContent=nome||cfg().n||'Servidor';d.querySelector('.tgs').remove();
[...b.childNodes].forEach(n=>{if(!(n.nodeType==1&&n.matches('.nm,.ft')))n.remove()});b.insertBefore(c,b.querySelector('.ft'));return d};
const repetido=m=>{for(let j=S.m.indexOf(m)-1;j>=0;j--){const x=S.m[j];if(x.type=='text'&&typeof x.x=='string'&&(x.x.startsWith(MK)||x.x.startsWith(MKO)))return x.x===m.x&&m.t-x.t<600000}return false};
el=(m,p)=>{if(m.type=='text'&&typeof m.x=='string'&&m.x.startsWith(MK)&&repetido(m)){const n=document.createElement('div');n.dataset.id=m.id;n.hidden=true;return n}if(m.type=='text'&&typeof m.x=='string'&&m.x.startsWith(MKO)){let o={};try{o=JSON.parse(m.x.slice(MKO.length))}catch(e){}const n=document.createElement('div');n.className='sys srvoff';n.dataset.id=m.id;n.textContent='● '+(o.n||'Servidor')+' ficou offline às '+hm(m.t);return n}if(m.type=='text'&&typeof m.x=='string'&&m.x.startsWith(MK)){try{const o=JSON.parse(m.x.slice(MK.length)),d=srvRow(m,card(o,m),o.n);d.classList.add('srvrow');return d}catch(e){}}return el2(m,p)};
/* quem é o dono do servidor: quem publica srvh na sala (lembrado entre visitas) */
const HU='mc_hostu',hostUsers=()=>{let a=[];try{a=JSON.parse(localStorage.getItem(HU))||[]}catch(e){}if(!Array.isArray(a))a=[];const v=(PEERS||[]).filter(p=>p.presence&&p.presence.srvh&&(p.presence.srvu||p.presence.u)).map(p=>p.presence.srvu||p.presence.u);const n=[...new Set([...v,...a])].slice(0,5);if(v.some(u=>!a.includes(u)))try{localStorage.setItem(HU,JSON.stringify(n))}catch(e){}return n};
const fromHost=m=>HOST?m.u==(S.p&&S.p.user):hostUsers().includes(m.u);
const isSrvMsg=m=>m&&m.type=='text'&&typeof m.x=='string'&&(m.x.startsWith(MK)||m.x.startsWith(MKO));
const pend=new Map;setInterval(()=>pend.forEach((v,id)=>{if(fromHost(v.m)){pend.delete(id);incoming(v.m)}else if(Date.now()-v.t>60000)pend.delete(id)}),1000);
const inc2=incoming;incoming=m=>{if(isSrvMsg(m)&&!fromHost(m)){if(pend.size<10)pend.set(m.id,{m,t:Date.now()});return}inc2(m);if(m&&typeof m.x=='string'&&(m.x.startsWith(MK)||m.x.startsWith(MKO)))setTimeout(srvRefresh,60);if(m&&typeof m.x=='string'&&m.x.startsWith(MK)){try{const d=JSON.parse(m.x.slice(MK.length));localStorage.setItem(K,JSON.stringify(d))}catch(e){}}};
const poda=()=>{let achou=0,n=0;for(let i=S.m.length-1;i>=0;i--){const m=S.m[i];if(!isSrvMsg(m))continue;if(!achou){achou=1;continue}S.m.splice(i,1);n++;document.querySelector('#list [data-id="'+CSS.escape(String(m.id))+'"]')?.remove()}if(n){save();srvRefresh()}};
setInterval(poda,2000);
/* entrar: nome + versão; porta/chave só no host */
callPick=function(m){if(INCALL){if(CM==m)return openCall();hang()}if(m=='n')return go('n');
const w=document.createElement('div');w.className='cpk';const ed=S.p.edition||'Java';
w.innerHTML=`<label><small class="mu">Seu nome no jogo</small><input class="in" id="pnk" value="${esc(S.p.mc||'')}" maxlength="16"></label><small class="mu">Versão que você está jogando</small><div class="opts" id="pvr">${['Java','Bedrock'].map(v=>`<button class="btn${v==ed?' on':''}" data-v="${v}">${v}</button>`).join('')}</div><button class="btn pr" id="pgo">${ic('radar',18)} Entrar na proximidade</button>`;
sheet('Call por proximidade',w);let v=ed;w.querySelectorAll('#pvr .btn').forEach(b=>b.onclick=()=>{v=b.dataset.v;w.querySelectorAll('#pvr .btn').forEach(x=>x.classList.toggle('on',x==b))});
$('#pgo').onclick=()=>{let n=$('#pnk').value.trim();if(!/^[\w .]{3,16}$/.test(n))return toast('Digite seu nome do jogo');n=n.replace(/ /g,'_');S.p.mc=n.replace(/^\./,'');S.p.edition=v;save();PN=n;
if(!HOST&&window.SRVST&&!SRVST.on&&Date.now()-(SRVST.at||0)>1500)return toast('O servidor está desligado');go('p',null)}};
/* o Chrome só deixa um site falar com 127.0.0.1 com permissão: espera por ela e mostra como liberar */
const lnaWait=B=>new Promise(done=>{LNA.base=B;let ok=0,tm=0;
async function tryIt(){if(ok)return;clearTimeout(tm);try{const r=await LNA.fetch(B+'/api/info',{cache:'no-store'});if(!r.ok)throw 0;ok=1;done()}
catch(e){tm=setTimeout(tryIt,e&&e.lna?2000:Math.max(1500,LNA.wait()))}}
LNA.on(()=>{if(!ok){clearTimeout(tm);tryIt()}});tryIt()});
/* host: liga a call ao MineHost; servidor caiu = call cai na hora */
/* chave pública do MineHost (vem no link #sala~~~~CHAVE): pacote de posição sem assinatura válida é ignorado */
let PK=(()=>{if(FIXA)return FIXA;const h=(location.hash.split('~~~~')[1]||'').trim();try{if(/^[\w-]{80,100}$/.test(h)){localStorage.setItem('mc_pk',h);localStorage.setItem('mc_pk_link',h);return h}return localStorage.getItem('mc_pk')||''}catch(e){return h}})();
const b64u=s=>{s=String(s).replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return Uint8Array.from(atob(s),c=>c.charCodeAt(0))};
let VK=null,lastT=0,badSig=0;const vkey=()=>VK||(VK=PK&&crypto.subtle?crypto.subtle.importKey('raw',b64u(PK),{name:'ECDSA',namedCurve:'P-256'},false,['verify']).catch(()=>null):Promise.resolve(null));
async function rxPx0(e){if(HOST||!e||!e.data||px3Live())return;const d=e.data,host=(PEERS||[]).some(p=>p.peer==e.peer&&p.presence&&p.presence.srvh);
if(typeof d.p!='string'||d.p.length>30000)return;
if(d.sg){const k=await vkey();if(k){let ok=false;try{ok=await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},k,b64u(d.sg),new TextEncoder().encode(d.p))}catch(x){}
if(!ok){if(host&&++badSig==20)toast('Posições do servidor recusadas: peça o link novo da call ao dono do servidor');return}badSig=0}else if(!host)return}
else if(PK||!host)return;
const j=pxParse(d.p);if(!j||j.t<lastT)return;lastT=j.t;PX=j;try{proxTick()}catch(x){}}
let rxT=0,rxL=null,rxM=0;const rxPx=e=>{if(!MOB){rxPx0(e).catch(()=>{});return}const n=Date.now();if(n-rxT>=220){rxT=n;rxPx0(e).catch(()=>{});return}rxL=e;if(!rxM)rxM=setTimeout(()=>{rxM=0;rxT=Date.now();const x=rxL;rxL=null;x&&rxPx0(x).catch(()=>{})},Math.max(30,220-(n-rxT)))};
const proxPeers=()=>(typeof PEERS!='undefined'&&PEERS||[]).filter(p=>!p.isMe&&p.presence&&p.presence.call=='p').length;
/* ===== v3 (estado cru): recepção, host, extrapolação e corte de áudio por alcance. Desligar: localStorage rs_px3='0' (e rs_px3gate='0' só para o corte de áudio) ===== */
const PX3={on:(()=>{try{return localStorage.getItem('rs_px3')!=='0'}catch(e){return true}})(),gate:(()=>{try{return localStorage.getItem('rs_px3gate')!=='0'}catch(e){return true}})(),R:null,rraw:null,F:null,F0:null,fraw:null,t1:0,seen:0,aT:0,hT:0,T:0,es:null,esT:0,esFail:0,esNext:0};
const px3Live=()=>PX3.on&&Date.now()-PX3.seen<3000,px3Reset=()=>{PX3.R=PX3.rraw=PX3.F=PX3.F0=PX3.fraw=null;PX3.seen=PX3.aT=PX3.hT=0};
const px3U8=f=>f instanceof Uint8Array?f:f instanceof ArrayBuffer?new Uint8Array(f):(f&&f.buffer instanceof ArrayBuffer?new Uint8Array(f.buffer,f.byteOffset||0,f.byteLength):null);
const legacyPeers=()=>(PEERS||[]).some(p=>!p.isMe&&p.presence&&p.presence.call=='p'&&!p.presence.px3);
function px3Apply(F){const R=PX3.R;if(!R||R.rid!==F.rid||F.t<=PX3.aT)return false;PX3.aT=F.t;PX3.F0=PX3.F&&PX3.F.rid===F.rid?PX3.F:null;PX3.F=F;PX3.t1=Date.now();PX3.seen=Date.now();PX=px3Build(F,R,PN,null);try{proxTick()}catch(x){}return true}
async function px3Ok(e,sg,bytes){const host=(PEERS||[]).some(p=>p.peer==e.peer&&p.presence&&p.presence.srvh);
if(sg){const k=await vkey();if(k){let ok=false;try{ok=await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},k,b64u(sg),bytes)}catch(x){}if(!ok){if(host&&++badSig==20)toast('Posições do servidor recusadas: peça o link novo da call ao dono do servidor');return false}badSig=0;return true}return host}
return !PK&&host}
function px3Roster0(r){try{const R=px3Roster(r);if(!R)return null;if(R.tags){const g={};for(const x of String(R.tags).split(',')){const i=x.indexOf('=');if(i>0)g[x.slice(0,i)]=x.slice(i+1).split('+').filter(Boolean)}try{window.gtAbsorb(g)}catch(e){}}return R}catch(e){return null}}
const rxr=async e=>{if(HOST||!PX3.on||!e||!e.data)return;const d=e.data;if(typeof d.r!='string'||d.r.length>20000)return;if(!await px3Ok(e,d.sg,new TextEncoder().encode(d.r)))return;const R=px3Roster0(d.r);if(R)PX3.R=R};
const rx3=async e=>{if(HOST||!PX3.on||!e||!e.data)return;const d=e.data,f=px3U8(d.f);if(!f||f.length>4096)return;if(MOB&&Date.now()-PX3.T<100)return;if(!await px3Ok(e,d.sg,f))return;PX3.T=Date.now();const F=px3Dec(f);if(F)px3Apply(F)};
/* entre dois quadros (100 ms) as posições seguem a velocidade dos dois últimos: o pan e o volume andam suaves em vez de em degraus */
setInterval(()=>{if(!px3Live()||!PX3.F||!PX3.R||CM!='p'||typeof INCALL=='undefined'||!INCALL)return;const F=PX3.F,F0=PX3.F0;if(!F0)return;const dt=(F.t-F0.t)/1000,el=Math.min(.25,(Date.now()-PX3.t1)/1000);if(dt<=.02||dt>.6||el<.03)return;
const m=new Map(F0.pl.map(p=>[p.id,p])),pos=F.pl.map(p=>{const o=m.get(p.id);if(!o||o.w!==p.w)return p;const vx=(p.x-o.x)/dt,vy=(p.y-o.y)/dt,vz=(p.z-o.z)/dt;if(Math.hypot(vx,vy,vz)>40)return p;return{x:p.x+vx*el,y:p.y+vy*el,z:p.z+vz*el}});
PX=px3Build(F,PX3.R,PN,pos);try{Object.entries(VR).forEach(([pid,v])=>v.atualizar(PX,PN,pres(pid).pn||''))}catch(x){}},MOB?100:50);
/* áudio só para quem está no alcance: o microfone deixa de ser enviado (e decodificado) a quem está longe; volta na hora ao se aproximar (histerese: sai a +6 blocos por 1,5 s, volta a +3) */
const px3Snd=(pc,on)=>{try{pc.getSenders().forEach(s=>{if(!s.track||s.track.kind!='audio'||!s.getParameters)return;const p=s.getParameters();if(!p.encodings||!p.encodings.length)return;p.encodings.forEach(e=>e.active=on);s.setParameters(p).catch(()=>{})})}catch(e){}};
const px3Act=pc=>{let r=null;try{pc.getSenders().forEach(s=>{if(!s.track||s.track.kind!='audio'||!s.getParameters)return;const e=s.getParameters().encodings;if(e&&e.length)r=(r!==false)&&e.every(x=>x.active!==false)})}catch(x){}return r};
setInterval(()=>{if(typeof INCALL=='undefined'||!PC)return;const ligado=INCALL&&CM=='p'&&PX3.gate&&px3Live()&&PX3.F&&PX3.R&&PX&&PX.players;let mi=null,me=null;
if(ligado){me=pxk(PX.players,PN);if(me)mi=PX3.F.pl.find(p=>PX3.R.names[p.id]===me)}
Object.keys(PC).forEach(pid=>{const pc=PC[pid];if(!pc)return;{const w=!pc._px3g,a=px3Act(pc);if(a!==null&&a!==w)px3Snd(pc,w)}/* conserta envio travado: o que está valendo tem de ser o que o gate quer */if(!mi){if(pc._px3g){pc._px3g=0;pc._px3far=0;px3Snd(pc,true)}return}
const pn=pres(pid).pn,k=pn&&pxk(PX.players,pn),o=k&&PX3.F.pl.find(p=>PX3.R.names[p.id]===k);if(!o||pc.connectionState!='connected'){if(pc._px3g){pc._px3g=0;px3Snd(pc,true)}return}
const same=(PX3.R.worlds[o.w]||{}).n===(PX3.R.worlds[mi.w]||{}).n,d=same?Math.hypot(o.x-mi.x,o.y-mi.y,o.z-mi.z):1e9,lim=PX3.F.voice,now=Date.now();
if(d<lim+3){pc._px3far=0;if(pc._px3g){pc._px3g=0;px3Snd(pc,true)}}else if(d>lim+6){pc._px3far=pc._px3far||now;if(!pc._px3g&&now-pc._px3far>1500){pc._px3g=1;px3Snd(pc,false)}}else if(!pc._px3g)pc._px3far=0})},500);
const srvOff=why=>{PX=null;lastT=0;px3Reset();window._pxz='';if(typeof INCALL!='undefined'&&INCALL&&CM=='p'){try{hang()}catch(e){}toast(why||'Servidor desligado: call encerrada')}};
const assinar=async x=>{try{const c=mhCfg(),r=await LNA.fetch('http://127.0.0.1:'+c.porta+'/api/sign?k='+encodeURIComponent(c.chave)+'&x='+encodeURIComponent(x),{cache:'no-store',signal:AbortSignal.timeout(3000)});return(await r.json()).sg||''}catch(e){return''}};
let indo=0;const publicar=async x=>{if(indo)return;indo=1;try{const sg=await assinar(x);send({type:'text',x,...(sg?{sg}:{})})}finally{indo=0}};
const AK='srv_ann_'+(q.get('k')||''),announce=()=>{if(hasOpen())return;const s=cfg();publicar(MK+JSON.stringify({n:s.n||'Servidor',j:s.j||'',b:s.b||'',...(AUTO?{px:0,m:(q.get('m')||'').slice(0,200)}:{})}))};
let offT=0;const srvOffMark=on=>{if(!HOST)return;clearTimeout(offT);if(on)return;offT=setTimeout(()=>{if(window.SRVST&&!SRVST.on&&hasOpen())publicar(MKO+JSON.stringify({n:cfg().n||'Servidor'}))},20000)};
/*ESTADO*/
/* o "desligado" é assinado já quando o servidor liga: continua válido mesmo se o MineHost for fechado */
const prontas={};let refOn=0;
const assinaSt=async x=>{if(prontas[x])return prontas[x];const s=await assinar(x);return prontas[x]=prontas[x]||s};
const emiteSrv=async()=>{const on=!!SRVST.on,since=SRVST.since,px=AUTO?0:1;if(on)refOn=since;const ref=refOn,st=v=>MK+'ST|'+v+'|'+ref+'|'+px,sg=await assinaSt(st(on?1:0));if(on)assinaSt(st(0));if(RM)RM.emit('srv',{px,on,since,ref,sg,pk:HOST?PK:''})};
/*FIM-ESTADO*/
const setSrv=(on,emit)=>{const was=window.SRVST&&SRVST.on;if(!!was!==!!on)rlog(on?'servidor ligado':'servidor desligado');window.SRVST={on,since:(was===on&&SRVST.since)||Date.now(),at:Date.now()};try{document.body.classList.toggle('srv-on',!!on)}catch(e){}if(on&&HOST&&!was){window._annDone=1;setTimeout(announce,100)}if(emit)emiteSrv();if(was&&!on)srvOff();if(was!==on)srvRefresh();srvOffMark(on)};
const st2=start;start=(...a)=>{const r=st2(...a);Promise.resolve(NET).then(async()=>{
let visto=0;const srvRx=window.srvRx=async e=>{if(HOST||!e||e.isMe||!e.data)return;/* só o host (quem publica srvh) pode ligar/desligar o servidor para os outros */if(!(PEERS||[]).some(p=>p.peer==e.peer&&p.presence&&p.presence.srvh))return;try{const k=String(e.data.pk||'').trim();if(/^[\w-]{80,100}$/.test(k)&&k!==PK&&!FIXA&&(!PK||(badSig>=8&&localStorage.getItem('mc_pk_ok')!==PK))){PK=k;VK=null;badSig=0;lastT=0;localStorage.setItem('mc_pk',k)}}catch(x){}if(estrito()){const r=+e.data.ref||0;if(r<visto||!await conferir({sg:e.data.sg,x:MK+'ST|'+(e.data.on?1:0)+'|'+r+'|'+(e.data.px===0?0:1)}))return;visto=r}document.body.classList.toggle('sem-px',e.data.px===0);setSrv(!!e.data.on,0);const sn=+e.data.since;SRVST.since=Number.isFinite(sn)&&sn>0?sn:SRVST.since};RM&&RM.on('srv',srvRx);
RM&&RM.on('px',e=>{rxPx(e)});RM&&RM.presence({px3:PX3.on?1:0});RM&&RM.on('px3',e=>{rx3(e)});RM&&RM.on('pxr',e=>{rxr(e)});
if(!HOST){/* host sumiu da sala (guia fechada/sem internet) = servidor fora */let miss=0;setInterval(()=>{if(!window.SRVST||!SRVST.on){miss=0;return}const h=(PEERS||[]).some(p=>!p.isMe&&p.presence&&p.presence.srvh);if(h){miss=0;SRVST.at=Date.now()}else if(++miss>=15)setSrv(false,0)},400);return}
if(AUTO){const id='mc_auto_'+q.get('j')+'|'+q.get('b'),ligar=()=>{Guarda.gravar(id,'1');document.body.classList.add('sem-px');RM&&RM.presence({srvh:1,srvu:S.p.user});setTimeout(()=>{setSrv(true,1);setInterval(()=>setSrv(true,1),10000)},6000)};
localStorage.getItem(id)?ligar():ask('Anunciar o servidor '+(q.get('j')||q.get('b'))+' no chat com a sua conta?',ligar);return}
const c=mhCfg();if(!c||!c.porta)return;RM&&RM.presence({srvh:1,srvu:S.p.user});
const src=`let b,k,on=1,go=0,who='',last='',fast=0,bad=0,pz=0,sse=0;const A={cache:'no-store',targetAddressSpace:'loopback'};onmessage=e=>{const d=e.data;if(d.stop){on=0;return}if('pause' in d)pz=d.pause;if('who' in d)who=d.who;if('fast' in d)fast=d.fast;if('sse' in d)sse=d.sse;if(d.b&&!go){go=1;b=d.b;k=d.k;loop();sp()}};
async function loop(){if(!on)return;if(pz){setTimeout(loop,1000);return}try{const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),1500);let r;try{r=await fetch(b+'/prox?k='+k,Object.assign({signal:ac.signal},A))}finally{clearTimeout(tm)}if(r.status==401){postMessage({err:'Chave inválida'});setTimeout(loop,5000);return}if(r.status==429){bad=0;postMessage({alive:1});setTimeout(loop,150);return}if(!r.ok)throw 0;bad=0;const t=await r.text();if(t!==last){last=t;postMessage({t})}else postMessage({alive:1})}catch(e){if(++bad>=6)postMessage({down:1})}setTimeout(loop,bad>=3?Math.min(10000,600*2**(bad-3)):sse?1000:fast?80:bad?300:400)}
async function sp(){if(!on)return;if(pz||bad>=3){setTimeout(sp,2000);return}if(who&&fast)try{await fetch(b+'/speak?k='+k+'&n='+encodeURIComponent(who),A)}catch(e){}setTimeout(sp,150)}`;
const B='http://127.0.0.1:'+c.porta,KK=encodeURIComponent(c.chave);
await lnaWait(B);rlog('conectado ao MineHost');
setInterval(async()=>{if(!RLQ.length||window._rls)return;window._rls=1;const l=RLQ.slice(0,20);try{const r=await LNA.fetch(B+'/api/log?k='+KK,{method:'POST',body:l.join('\n'),signal:AbortSignal.timeout(3000)});if(r.ok)for(const x of l){const i=RLQ.indexOf(x);i>=0&&RLQ.splice(i,1)}}catch(e){}window._rls=0},500);
RM&&RM.on('rlog',e=>{if(e.isMe||!e.data||!Array.isArray(e.data.l))return;const p=(PEERS||[]).find(p=>p.peer==e.peer),u=p&&p.presence&&p.presence.u||'amigo';e.data.l.slice(0,10).forEach(x=>{RLQ.push('['+String(u).slice(0,20)+'] '+String(x).slice(0,240));if(RLQ.length>100)RLQ.shift()})});
let w=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript;charset=utf-8'}))),wOk=0,mainMode=0;
const send1=()=>{window._pxl=Date.now();if(!RM)return;const v3=px3Live();if(window._pxLg&&(!v3||legacyPeers()))RM.emit('px',{p:window._pxLg.p,sg:window._pxLg.sg});if(v3){if(PX3.rraw)RM.emit('pxr',PX3.rraw);if(PX3.fraw)RM.emit('px3',PX3.fraw)}};
const px3B=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function px3HostR(r,sg){if(!PX3.on||typeof r!='string'||(PX3.rraw&&PX3.rraw.r===r))return;const R=px3Roster0(r);if(!R)return;PX3.R=R;PX3.rraw={r,sg:sg||''};if(RM&&proxPeers())RM.emit('pxr',PX3.rraw)}
function px3HostF(f,sg){if(!PX3.on||typeof f!='string')return;let u;try{u=px3B(f)}catch(e){return}const F=px3Dec(u);if(!F||F.t<=PX3.hT)return;PX3.hT=F.t;if(!PX3.R||PX3.R.rid!==F.rid)return;px3Apply(F);PX3.fraw={f:u,sg:sg||''};if(RM&&proxPeers())RM.emit('px3',PX3.fraw)}
/* fluxo de posições do MineHost (SSE, igual ao do chat): cada quadro chega no instante em que existe; o /prox vira só reserva (1 consulta por segundo) */
const abrirPX=()=>{if(!PX3.on||PX3.es||Date.now()<PX3.esNext||!window.EventSource||LNA.blocked()||LNA.wait()>0)return;try{const es=PX3.es=new EventSource(B+'/api/pxstream?k='+KK);
es.onopen=()=>{PX3.esFail=0;PX3.esT=Date.now()};es.onerror=()=>{try{es.close()}catch(x){}if(PX3.es===es)PX3.es=null;PX3.esFail++;PX3.esNext=Date.now()+Math.min(30000,1000*2**Math.min(PX3.esFail,5))};
es.addEventListener('pxr',m=>{PX3.esT=Date.now();try{const j=JSON.parse(m.data);px3HostR(j.r,j.sg)}catch(x){}});es.addEventListener('px',m=>{PX3.esT=Date.now();try{const j=JSON.parse(m.data);px3HostF(j.f,j.sg)}catch(x){}});es.addEventListener('st',()=>{PX3.esT=Date.now()})}catch(x){PX3.es=null}};
setInterval(()=>{abrirPX();try{w.postMessage({sse:PX3.es&&Date.now()-PX3.esT<5000&&!legacyPeers()?1:0})}catch(x){}},1000);
/* plano B: o worker não alcança o MineHost mas a página alcança (bloqueio de rede local no worker): a consulta passa a rodar aqui */
const tryMain=async()=>{if(wOk||mainMode)return false;try{const r=await LNA.fetch(B+'/api/info',{cache:'no-store'});if(!r.ok)return false}catch(e){return false}
mainMode=1;try{w.postMessage({stop:1});w.terminate()}catch(e){}let last='',bad=0;w={postMessage(m){if('fast' in m)w.fast=m.fast;if('who' in m)w.who=m.who},fast:0,who:''};
const loop=async()=>{let gate=0;try{const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),1500);let r;try{r=await LNA.fetch(B+'/prox?k='+KK,{cache:'no-store',signal:ac.signal})}finally{clearTimeout(tm)}
if(r.status==401){onW({err:'Chave inválida'});setTimeout(loop,5000);return}if(!r.ok)throw 0;bad=0;const t=await r.text();if(t!==last){last=t;onW({t})}else onW({alive:1})}catch(e){if(e&&e.lna)gate=1;else if(++bad>=6)onW({down:1})}setTimeout(loop,gate?Math.max(800,LNA.wait()):bad>=3?Math.min(10000,600*2**(bad-3)):w.fast?80:bad?300:400)};
const sp=async()=>{let slow=0;if(w.who&&w.fast&&!LNA.blocked())try{await LNA.fetch(B+'/speak?k='+KK+'&n='+encodeURIComponent(w.who),{cache:'no-store'})}catch(e){slow=1}setTimeout(sp,slow?2000:150)};loop();sp();return true};
const onW=d=>{if(d.t)wOk=1;if(d.err)return toast(d.err);if(d.down){if(!wOk&&!mainMode){tryMain();}if(window.SRVST&&!SRVST.on)return;window._offAt=window._offAt||Date.now();if(Date.now()-window._offAt<30000)return;rlog('MineHost não responde há 30 s',1);setSrv(false,1);return}
if(d.alive){window._offAt=0;if(!SRVST||!SRVST.on)return;return}
let j;try{j=JSON.parse(d.t)}catch(x){return}const on=!!(j.on&&(j.running||j.sleep));if(on)window._offAt=0;if(!window.SRVST||SRVST.on!==on){if(!on&&window.SRVST&&SRVST.on){window._offAt=window._offAt||Date.now();if(Date.now()-window._offAt<30000)return}setSrv(on,1)}if(!on||typeof j.p!='string')return;
if(PX3.on&&typeof j.f=='string'&&typeof j.r=='string'){px3HostR(j.r,j.rs);px3HostF(j.f,j.fs)}const v3=px3Live();
const z=j.p.slice(j.p.indexOf('|',2)+1);if(z===window._pxz)return;const P=pxParse(j.p);if(!P)return;window._pxz=z;window._pxLg={p:j.p,sg:j.sg||''};if(!v3){P.sp=j.p;P.sg=j.sg||'';PX=P;try{proxTick()}catch(x){}}
if(!proxPeers())return;/* ninguém ouvindo: não gasta rede */
if(!v3||legacyPeers())send1()};/* envia na hora (o worker já limita a ~12/s); setTimeout atrasaria até 1 s com a guia minimizada */
w.onmessage=e=>onW(e.data);w.onerror=()=>tryMain();
w.postMessage({b:B,k:KK});LNA.on(st=>{try{w.postMessage({pause:st=='denied'?1:0})}catch(e){}});
let np=0;setInterval(()=>{const n=proxPeers(),inc=typeof INCALL!='undefined'&&INCALL&&CM=='p';w.postMessage({fast:n||inc?1:0,who:inc&&LV.me&&LV.me()>.12?PN:''});
if(n>np&&PX)send1();/* alguém entrou: manda o quadro atual na hora */np=n},150);
setInterval(()=>{if(window.SRVST)emiteSrv();if(PX&&proxPeers()&&Date.now()-(window._pxl||0)>2000)send1()},2000);
})
;return r};
const t0=toast;toast=(...a)=>{rlog(a[0]);return t0(...a)};
let wasCall='';setInterval(()=>{const c=typeof INCALL!='undefined'&&INCALL?(CM=='p'?'proximidade':'normal'):'';if(c!=wasCall){rlog(c?'entrou na call '+c:'saiu da call');wasCall=c}
if(!HOST&&RM&&RLQ.length&&window.SRVST&&SRVST.on&&(PEERS||[]).some(p=>p.presence&&p.presence.srvh))RM.emit('rlog',{l:RLQ.splice(0,10)})},2000);
document.head.insertAdjacentHTML('beforeend',`<style>.srvc{margin:4px 0 2px;width:100%;min-width:min(300px,70vw);max-width:380px;border-radius:14px;background:var(--sf2,#2b2d31);border:1px solid var(--bd,#ffffff1a);overflow:hidden}.srvrow .bub{overflow:visible}.srvc .srv-hd{display:flex;align-items:center;gap:10px;padding:12px}.srvc .srv-hd img{width:40px;height:40px;border-radius:10px}.srvc .srv-hd div{flex:1;min-width:0}.srvc .srv-hd b,.srvc .srv-hd small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.srvc .srv-hd small{opacity:.65;font-size:12px}.srvc .st{font:700 11px system-ui;padding:4px 9px;border-radius:999px;background:#23a55a26;color:#3ddc84}.srvc .st::before{content:"● "}.srvc.end{opacity:.65}.srvc.end .srv-hd img{filter:grayscale(1)}.srvc.end .st{background:#80808026;color:#9a9aa3}.srvc .sbd{display:flex;flex-direction:column;gap:8px;padding:0 12px 12px}.srvc .sr{display:flex;gap:6px}.srvc .ip{flex:1;min-width:0;display:grid;grid-template-columns:1fr auto;align-items:center;text-align:left;background:#0003;color:inherit;border:1px solid #ffffff14;border-radius:10px;padding:6px 10px;cursor:pointer}.srvc .ip:hover{border-color:#1f6bff}.srvc .ip small{grid-column:1;opacity:.6;font-size:11px}.srvc .ip code{grid-column:1;font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.srvc .ip em{grid-column:2;grid-row:1/3;font:600 12px system-ui;color:#5b93ff;font-style:normal;padding-left:8px}.srvc .sbd>.btn.pr{width:100%;justify-content:center}.srvc .sf{padding:8px 12px;border-top:1px solid #ffffff14;font-size:12px;opacity:.65}.sys.srvoff{opacity:.6;font-size:12px}.pxs{display:block;font-size:11px;font-weight:400;opacity:.75;margin-top:2px}.pxs.warn{color:#f0b232;opacity:1}#cg .ct .cd{position:absolute;top:8px;right:10px;font-size:11px;font-weight:600;padding:2px 7px;border-radius:8px;background:#0008;color:#fff}#cg .ct .cd:empty{display:none}#cg .ct{transition:opacity .3s}</style>`)})();
