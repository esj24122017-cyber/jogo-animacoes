/* @@JS_CHAT_JOGO v2: UM menu lateral (PC e celular) + canal "Servidor" na mesma interface do Geral */
(()=>{const q=new URLSearchParams(location.search),host=!!(q.get('prox')&&q.get('k')),seen=new Set;let hooked=0,un=0,unG=0,peers=0,online=[],to='',aside,back,sig='',ident='',phG='',montado=0;
window.CHN='g';
const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const hasHost=()=>host||(PEERS||[]).some(p=>p.presence&&p.presence.srvh);
const api=async(path,o)=>(await LNA.fetch('http://127.0.0.1:'+q.get('prox')+path+'?'+new URLSearchParams({k:q.get('k'),...o}),{cache:'no-store',signal:AbortSignal.timeout(4000)})).json();
const pcw=()=>matchMedia('(min-width:900px)').matches;
const nn=n=>String(n||'').trim().replace(/^\./,'').replace(/ /g,'_').toLowerCase();
const log=[];const L=()=>document.querySelector('#list');
/* quem é a pessoa do Resenha por trás do nick do jogo */
function conta(m){if(m.r)return m.u;const k=nn(m.u);if(S.p&&nn(S.p.mc)==k)return S.p.user;const p=(PEERS||[]).map(p=>p.presence).find(p=>p&&p.u&&nn(p.mc)==k);if(p)return p.u;return Object.keys(U).find(u=>U[u]&&nn(U[u].mc)==k)||(U[k]?k:'')}
/* mensagem do jogo -> linha do Geral (o mesmo desenho: avatar, nome, tag, hora) */
function linha(m,prev){
  if(m.k=='a'||m.k=='p'){ /* conquistas: fonte original da Mojang, iniciais coloridas */
    const ini=(t,c)=>{const f=document.createDocumentFragment();String(t).split(' ').forEach((w,i)=>{if(!w)return;if(i)f.append(' ');const a=h('span',c,w.slice(0,1));f.append(a,w.slice(1))});return f};
    const d=h('div','mca'+(m.k=='p'?' p':'')),im=h('img');im.src='https://mc-heads.net/avatar/'+encodeURIComponent(m.u)+'/64';im.onerror=()=>{im.style.visibility='hidden'};
    const b=h('div'),n=h('div','mcn');n.append(ini(m.u,'i1'));
    if(m.k=='a'){const sm=h('small',0,'🏆 conquistou');const t=h('div','mct');t.append(ini(m.x.replace(/^conquistou /,''),'i3'));b.append(n,sm,t)}
    else{const [c,l]=m.x.split('|');const sm=h('small',0,'entrou · '+c+(c=='1'?' conquista':' conquistas'));b.append(n,sm);(l||'').split(';').filter(Boolean).forEach(x=>{const r=h('div','mcl','🏆 ');r.append(ini(x,'i2'));b.append(r)})}
    d.append(im,b);return d}
  if(m.k&&m.k!='c'){const d=h('div','sys',(m.k=='a'?'🏆 ':'')+m.x);if(m.k=='e'&&m.g&&/^ganhou a tag/.test(m.x)){const gc=tagCv(m.g);if(gc){d.append(' ');d.append(gc)}}return d}
  const u=conta(m),o={id:'mc'+m.id,u:u||m.u,t:m.t,type:'text',x:m.x,rx:{}};if(m.g&&tagCv(m.g))o.tags=[m.g];
  const d=el(o,prev&&prev.k=='c'||prev&&!prev.k?{u:prev._cu,t:prev.t}:null);
  m._cu=o.u;
  const img=d.querySelector('img.av');if(img&&!u){img.removeAttribute('data-u');img.src='https://mc-heads.net/avatar/'+encodeURIComponent(m.u)+'/64';img.onerror=()=>{img.onerror=null;img.src=defAv(m.u)}}
  d.onpointerdown=d.onpointermove=d.onpointerup=d.onpointercancel=d.oncontextmenu=null;d.removeAttribute('data-id');d.querySelectorAll('.hv,.dots,.rx').forEach(x=>x.remove());
  return d}
function aviso(){return h('div','sys',hasHost()?(to?'Mensagem privada para '+to+'. Só ele vê.':'Chat do servidor: o que você escreve aqui aparece no jogo.'):'O dono do servidor não está conectado. Quando ele abrir o Resenha, o chat do jogo aparece aqui.')}
function redraw(){const l=L();if(!l)return;l.textContent='';const f=document.createDocumentFragment();f.append(aviso());const md=[...S.m].reverse().find(m=>m.type=='file'&&m.mod);if(md)f.append(el(md)); /* o cartão do mod aparece no Geral e no Servidor */
  let prevD='',prev=null;
  log.forEach(m=>{const d=new Date(m.t).toDateString();if(d!=prevD){prevD=d;f.append(sep(m.t))}f.append(linha(m,prev));prev=m});l.append(f);l.scrollTop=1e9}
const chave=m=>m.id+'|'+m.t;
function put(a){const l=L(),near=l&&CHN=='mc'&&l.scrollHeight-l.scrollTop-l.clientHeight<140,novos=[];
  for(const m of a){if(!m||typeof m.u!='string'||typeof m.x!='string'||seen.has(chave(m)))continue;seen.add(chave(m));
    const o={id:m.id,t:+m.t,u:m.u.slice(0,40),x:m.x.slice(0,300),k:m.k||'c',g:typeof m.g=='string'?m.g.slice(0,20):'',r:!!m.r};
    if(CHN=='mc'&&l){const prev=log[log.length-1];try{if(!prev||new Date(prev.t).toDateString()!=new Date(o.t).toDateString())l.append(sep(o.t));l.append(linha(o,prev))}catch(e){console.warn('chat do jogo',e);try{l.append(h('div','sys',o.u+': '+o.x))}catch(x){}}}
    log.push(o);novos.push(o)}
  while(log.length>200)log.shift();if(!novos.length)return;
  /* histórico atrasado: reordena por hora */
  if(log.some((m,i)=>i&&m.t<log[i-1].t)){log.sort((x,y)=>x.t-y.t);if(CHN=='mc')redraw()}
  if(CHN=='mc'){if(l.children.length>320)redraw();else if(near||novos.some(m=>m.r))l.scrollTop=1e9}
  else{un+=novos.filter(m=>m.k=='c'&&!m.r).length;badge()}}
/* trocar de canal: a lista, o título e a barra continuam os do Geral; só o conteúdo muda */
function titulo(){const gn=$('#gn'),G=CFG.ui.grupo||'Geral';if(!gn)return;gn.innerHTML=CHN=='mc'?ic('cube',18)+'<span>'+esc(to?'Privado · '+to:'Servidor')+'</span>':ic('hash',18)+'<span>'+esc(G)+'</span>'}
function fraseBarra(){const c=document.getElementById('ced'),t=CHN=='mc'?(to?'Mensagem para '+to:'Mensagem no servidor'):(phG||'Mensagem em #Geral');if(c)c.dataset.ph=t;$('#inp').placeholder=t}
function canal(c,priv){
  if(c=='mc'&&!srvOn()){toast('O servidor está desligado');if(CHN=='mc')canal('g');return}
  if(c=='mc'){if(CHN!='mc'){const c0=document.getElementById('ced');phG=c0?c0.dataset.ph:'';clearReply();CHN='mc';document.body.classList.add('mcm');un=0}to=priv||'';
    $('#rep').hidden=!to;if(to)$('#repx').textContent='Privado para '+to+' · toque no X para voltar ao público';titulo();fraseBarra();redraw()}
  else if(CHN=='mc'){CHN='g';to='';document.body.classList.remove('mcm');$('#rep').hidden=true;titulo();fraseBarra();draw();unG=0}
  badge();ui();render(true);if(!pcw())gaveta(false)}
window.mcPriv=n=>canal('mc',n);window.mcGUn=()=>{unG++;badge();render()};
function gaveta(on){if(!aside)return;aside.classList.toggle('on',!!on);back.hidden=!on;if(on)render(true)}
function badge(){const t=CHN=='mc'?unG:un;document.querySelectorAll('.mcb').forEach(b=>t?b.dataset.n=Math.min(t,99):delete b.dataset.n)}
/* o menu (o mesmo no PC e no celular) */
function render(force){if(!aside)return;
  const on=(PEERS||[]).filter(x=>x.presence&&x.presence.u).map(x=>x.presence.u);if(S.p&&S.p.teste=='1')BOTS.forEach(b=>on.push(b.u));
  const s=[CHN,to,un,unG,online.join(),on.map(u=>u+av(u).length).join('|'),hasHost(),srvOn(),!!window.baixarResenha].join('~');if(!force&&aside._s===s)return;aside._s=s;
  const G=CFG.ui.grupo||'Geral',n=(c,v)=>v?' data-n="'+Math.min(v,99)+'"':'';
  aside.innerHTML=`<div class="br">${logo(26)}<b>Resenha</b></div><small>CANAIS</small>
<button class="ch${CHN=='g'?' on':''}" data-a="g"${n(0,unG)}>${ic('hash',18)} ${esc(G)}</button>
<button class="ch chsrv${CHN=='mc'&&!to?' on':''}${srvOn()?'':' off'}" data-a="mc"${n(0,un)}${srvOn()?'':' disabled aria-disabled="true" title="Servidor desligado"'}>${ic('cube',18)} Servidor</button>
<small>VOZ</small><button class="ch" data-a="call" data-c="n">${ic('phone',18)} Call</button><button class="ch pxonly" data-a="call" data-c="p">${ic('radar',18)} Proximidade</button>
<button class="ch" data-a="cfg">${ic('gear',18)} Configurações</button>
<button class="ch" data-a="members"><span>${new Set([S.p.user,...on]).size} ${new Set([S.p.user,...on]).size==1?'pessoa':'pessoas'} online</span>${window.stackAv?stackAv([...new Set([S.p.user,...on])].slice(0,4)):''}</button>
<small>NO JOGO — ${online.length}</small>${online.map(u=>`<button class="ch${CHN=='mc'&&to==u?' on':''}${srvOn()?'':' off'}" data-a="pm" data-v="${esc(u)}"${srvOn()?'':' disabled'}><img class="av" style="width:24px;height:24px" src="https://mc-heads.net/avatar/${encodeURIComponent(u)}/32" onerror="this.style.visibility='hidden'"> ${esc(u)}</button>`).join('')||'<div class="ou mu">Ninguém no jogo</div>'}${window.baixarResenha?`<button class="ch bx" data-a="baixar">Baixar o Resenha<span>Android e Windows</span></button>`:''}`}
function montar(){if(montado)return true;const top=document.querySelector('#app .top');if(!top)return false;montado=1;
  aside=document.createElement('aside');aside.id='pcs';back=h('div');back.id='mcbk';back.hidden=true;back.onclick=()=>gaveta(false);document.body.append(aside,back);
  aside.onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;if(a=='baixar'){gaveta(false);baixarResenha()}else if(a=='cfg'){gaveta(false);moreAct({id:'settings'})}else if(a=='members'){gaveta(false);moreAct({id:'members'})}else if(a=='g')canal('g');else if(a=='mc')canal('mc','');else if(a=='pm')canal('mc',b.dataset.v);else if(a=='call'){if(!pcw())gaveta(false);callPick(b.dataset.c)}};
  const bt=h('button','mcb','☰');bt.setAttribute('aria-label','Menu');bt.onclick=()=>gaveta(true);top.prepend(bt);
  let x0=null;addEventListener('touchstart',e=>{const t=e.touches[0];x0=t.clientX<28?t.clientX:null},{passive:true});addEventListener('touchend',e=>{if(x0!=null&&e.changedTouches[0].clientX-x0>60&&!pcw())gaveta(true);x0=null},{passive:true});
  render(true);return true}
/* enviar para o jogo (usa a mesma barra do Geral) */
async function go(){const i=$('#inp'),x=i.value.replace(/:r\d{1,3}:/g,'').trim(),t=to;if(!x)return;if(!srvOn()){canal('g');return toast('O servidor está desligado')}if(x.length>200)return toast('Máximo 200 letras no chat do jogo');
  if(host){if(!await say(S.p.user,x,t))return toast('Não enviado: servidor desligado, jogador saiu ou envio rápido demais.')}
  else{if(!RM||!hasHost())return toast('O dono do servidor não está conectado.');RM.emit('say',{x,to:t})}
  i.value='';ui();if(t)put([{id:'p'+Date.now(),t:Date.now(),u:S.p.user,x:'(para '+t+') '+x,r:1}])}
window.mcSend=go;
async function say(u,x,t){try{return (await api('/api/say',{u,x,to:t||''})).ok}catch(e){return false}}
function revisar(){const s=Object.keys(U).map(u=>u+':'+((U[u]||{}).mc||'')+':'+((U[u]||{}).tags||[])[0]).join()+'|'+((S.p&&S.p.mc)||'');if(s==ident)return;ident=s;if(CHN=='mc')redraw()}
function data(d){if(!d||!Array.isArray(d.l))return;put(d.l.slice(-80));if(Array.isArray(d.on)){online=d.on.filter(n=>typeof n=='string').slice(0,100);const s=online.join();if(s!=sig){sig=s;render()}}}
let pediu=0,hostId='',resp=0;document.addEventListener('visibilitychange',()=>{if(!document.hidden)pediu=0});
let busy=0,last='',sse=0,sseT=0,esA=null,sseNext=0,sseFail=0;
function abrirSSE(){if(esA||!window.EventSource||Date.now()<sseNext||LNA.blocked()||LNA.wait()>0)return;try{const es=esA=new EventSource('http://127.0.0.1:'+q.get('prox')+'/api/stream?k='+encodeURIComponent(q.get('k')));
es.onopen=()=>{sse=1;sseT=Date.now();sseFail=0};es.onerror=()=>{sse=0;try{es.close()}catch(x){}if(esA===es)esA=null;sseFail++;sseNext=Date.now()+Math.min(30000,1000*2**Math.min(sseFail,5))};es.addEventListener('ping',()=>{sseT=Date.now()});
es.addEventListener('chat',e=>{sseT=Date.now();sse=1;try{const j=JSON.parse(e.data),novo=(j.l||[]).filter(m=>!seen.has(chave(m))),on=j.on||[],n=(PEERS||[]).map(p=>p.peer).sort().join();data(j);
if(RM){if(n!=peers){peers=n;RM.emit('mc',{l:log.slice(-40),on})}else if(novo.length||on.join()!=last)RM.emit('mc',{l:novo,on})}last=on.join()}catch(x){}})}catch(x){esA=null}}
setInterval(async()=>{if(busy||typeof S=='undefined'||!S.p||!montar())return;if(CHN=='mc'&&!srvOn()){canal('g');toast('Servidor desligado: voltei para o Geral')}revisar();render();
if(RM&&!hooked){hooked=1;RM.on('mc',e=>{if(!host&&!e.isMe&&(PEERS||[]).some(p=>p.peer==e.peer&&p.presence&&p.presence.srvh))data(e.data)});
RM.on('mcreq',e=>{if(host&&!e.isMe&&localStorage.getItem('rs_chatjogo')!='0'&&Date.now()-resp>2000){resp=Date.now();RM.emit('mc',{l:log.slice(-40),on:online})}});
RM.on('say',e=>{if(!host||e.isMe||!e.data||typeof e.data.x!='string')return;const p=(PEERS||[]).find(p=>p.peer==e.peer);if(p&&p.presence&&p.presence.u)say(p.presence.u,e.data.x.slice(0,200),String(e.data.to||'').slice(0,40))})}
if(!host){const hp=(PEERS||[]).find(p=>p.presence&&p.presence.srvh),id=hp?hp.peer:'';if(!id)pediu=0;else if(RM&&(id!==hostId||(!log.length&&Date.now()-pediu>6000)||!pediu)){pediu=Date.now();RM.emit('mcreq',{})}hostId=id}
if(!host||localStorage.getItem('rs_chatjogo')=='0')return;abrirSSE();if(sse&&Date.now()-sseT<25000)return;busy=1;try{const j=await api('/api/chat',{});if(j.l){const novo=j.l.filter(m=>!seen.has(chave(m))),on=j.on||[],n=(PEERS||[]).map(p=>p.peer).sort().join();data(j);
if(RM){if(n!=peers){peers=n;RM.emit('mc',{l:j.l,on})}else if(novo.length||on.join()!=last)RM.emit('mc',{l:novo,on})}last=on.join()}}catch(e){}busy=0},host?400:1500)})();
