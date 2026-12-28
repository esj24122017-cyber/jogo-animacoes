
/* @@JS_V25 — diamante, configurações, ligação recebida, tela de call, online compacto, chat do jogo e jogadores de fora */
(()=>{
const D=document,q=s=>D.querySelector(s);
const el_=(t,c,h)=>{const e=D.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const LS_=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const pic=u=>esc(av(u));
window.stackAv=(us,n=3)=>`<span class="stk">${us.slice(0,n).map(u=>`<img src="${pic(u)}" alt="@${esc(u)}">`).join('')}</span>`;

/* ---------- jogadores de fora x de dentro + chat do jogo ---------- */
const foraOn=()=>LS_('rs_fora')=='1'||PEERS.some(p=>p.presence&&p.presence.srvh&&p.presence.fora);
const par0=pxPar;
pxPar=function(d,eu,outro){const r=par0(d,eu,outro);return r===null&&foraOn()&&!pxk(d.players,outro||'')?undefined:r};
const aplicaJogo=()=>{D.body.classList.toggle('nochat',LS_('rs_chatjogo')=='0');try{RM&&RM.presence({fora:LS_('rs_fora')=='1'?1:0})}catch(e){}};
const setJogo=(k,v)=>{LS_(k,v?'1':'0');aplicaJogo()};
/* sem pergunta ao entrar: usa os padrões (chat do jogo ligado; quem está fora do jogo não conversa com quem está dentro). Dá para mudar em Configurações → Minecraft */
function perguntar(){
 if(LS_('rs_chatjogo')==null)setJogo('rs_chatjogo',true);
 if(LS_('rs_fora')==null)setJogo('rs_fora',false)}

/* ---------- configurações (sidebar + painel) ---------- */
const TABS=[['Geral',[['conta','Conta','user'],['chat','Mensagens','hash']]],['call','Chamadas','phone'],['mc','Minecraft','cube'],['dados','Dados e app','plug']];
let aba='conta',aberto=1;
const mq=matchMedia('(prefers-color-scheme:dark)');
const aplicaTema=()=>{if(S.p){S.p.theme=S.p.tm=='system'?(mq.matches?'dark':'light'):S.p.theme;theme(S.p.theme)}};
mq.addEventListener&&mq.addEventListener('change',()=>{if(S.p&&S.p.tm=='system'){aplicaTema();save()}});
function sec(box,t,d){box.append(el_('h3','',t));if(d)box.append(el_('p','d25',d))}
function linha(box,t,d,on,fn){const b=el_('button','ln25',`<span><b>${t}</b><small>${d}</small></span>${on==null?'<i>›</i>':`<span class="sw${on?' on':''}" role="switch" aria-checked="${!!on}"></span>`}`);b.onclick=()=>fn();box.append(b)}
function pagina(box){
 const re=()=>render(),fecha=()=>q('#cfg25').remove(),mais=id=>()=>{fecha();moreAct({id})};
 if(S.p.btn=='acima'){S.p.btn='lado';ui();save()}
 if(aba=='conta'){sec(box,'Sua conta','@'+esc(S.p.user));const C=window.Conta;
  if(C&&C.on){if(C.ses){linha(box,'Alterar senha','Trocar a senha de acesso',null,mais('senha'));linha(box,'Sair da conta','Neste aparelho',null,mais('sair'))}else linha(box,'Criar conta ou entrar','Use o mesmo perfil no PC e no celular',null,mais('conta'))}
  linha(box,'Desbloquear todos','Pessoas bloqueadas neste perfil: '+((S.p.blk||[]).length),null,()=>{desbloquearTodos();re()});
  linha(box,'Política de privacidade','Que dados o app usa',null,()=>window.open('https://resenhaax.github.io/privacidade.html','_blank'));
  linha(box,'Apagar conta','Remove @, nome e dados para sempre',null,()=>confirma(box,'Apagar a conta para sempre? Não dá para desfazer.',()=>window.apagarConta&&apagarConta()))}
 if(aba=='chat'){sec(box,'Mensagens');linha(box,'Filtro inteligente','Esconde xingamentos e bullying neste aparelho',S.p.filtro!='0',()=>{S.p.filtro=S.p.filtro=='0'?'1':'0';draw();save();re()})}
 if(aba=='call'){sec(box,'Chamadas');linha(box,'Qualidade e desempenho','Qualidade, desempenho automático e economia de dados',null,()=>{fecha();window.abrirFiltros&&abrirFiltros()});linha(box,'Sons do app','Mensagens e chamadas',S.p.sons!='0',()=>{S.p.sons=S.p.sons=='0'?'1':'0';save();re()});}
 if(aba=='mc'){sec(box,'Jogo');linha(box,'Conectar o chat do jogo','Mostra o canal Servidor',LS_('rs_chatjogo')!='0',()=>{setJogo('rs_chatjogo',LS_('rs_chatjogo')=='0');re()});linha(box,'Jogadores de fora falam com os de dentro','Vale na call por proximidade',LS_('rs_fora')=='1',()=>{setJogo('rs_fora',LS_('rs_fora')!='1');re()});
  if(window.ResenhaApp&&window.mcBtnSet)linha(box,'Botão do Minecraft','Atalho flutuante e botão na notificação',window.mcBtnOn(),()=>{mcBtnSet(!mcBtnOn());re()})}
 if(aba=='dados'){sec(box,'Aplicativo');linha(box,'Atualizar agora','Busca e reinicia já novo',null,()=>{fecha();window.V10&&V10.update(true)});
  sec(box,'Dados');linha(box,'Limpar mensagens','Só neste aparelho',null,()=>confirma(box,'Apagar as mensagens deste aparelho?',mais('clear')))}}
function confirma(box,t,fn){q('.cf25')&&q('.cf25').remove();const c=el_('div','cf25',`<span>${t}</span><button class="b25">Cancelar</button><button class="b25 no">Confirmar</button>`);const [a,b]=c.querySelectorAll('button');a.onclick=()=>c.remove();b.onclick=fn;box.append(c);c.scrollIntoView({block:'nearest'})}
function render(){const r=q('#cfg25');if(!r)return;const todas=TABS.flatMap(t=>t[0]=='Geral'?t[1]:[t]),nome=(todas.find(t=>t[0]==aba)||todas[0])[1];
 const top=r.querySelector('.pn')?r.querySelector('.pn').scrollTop:0;
 r.innerHTML=`<nav>${todas.map(([k,n,i])=>`<button class="it${aba==k?' on':''}" data-k="${k}">${ic(i,18)}<span>${n}</span></button>`).join('')}</nav><main class="pn"><button class="bk25" data-back aria-label="Fechar">✕</button><h1>${nome}</h1><div class="ct25"></div></main>`;
 pagina(r.querySelector('.ct25'));r.querySelector('.pn').scrollTop=top}
window.openSettings=()=>{if(!S.p)return;let r=q('#cfg25');if(!r){r=el_('div');r.id='cfg25';D.body.append(r);
 r.onclick=e=>{if(e.target==r)return r.remove();const t=e.target.closest('button');if(!t)return;if(t.hasAttribute('data-back'))return r.remove();if(t.hasAttribute('data-g')){aberto^=1;return render()}if(t.hasAttribute('data-list'))return r.classList.remove('det');if(t.dataset.k){aba=t.dataset.k;r.classList.add('det');r.querySelector('.pn').scrollTop=0;render()}}}
 render()};
const more0=moreAct;moreAct=i=>i.id=='settings'?openSettings():more0(i);

/* ---------- ligação recebida ---------- */
let R=null,ringA=null,falsa=null;
const emCall=m=>{const s=new Set([m.u]);PEERS.forEach(p=>{if(p.presence&&p.presence.call==m.cm&&p.presence.u)s.add(p.presence.u)});(m.outros||[]).forEach(u=>s.add(u));return[...s].filter(u=>u!=S.p.user)};
function para(){if(!R)return;clearTimeout(R.t);R=null;ringA&&ringA.pause();ringA=null;q('#ring25')&&q('#ring25').remove();q('#top25')&&q('#top25').remove()}
function tocar(m){if(R||INCALL||BLK)return;if(m.cm=='p'&&!srvOn())return;R={m,t:setTimeout(()=>{para();toast('Ligação perdida de @'+m.u)},30000)};
 try{if(S.p.sons!='0'&&window.__SND&&__SND.ring_classic){ringA=new Audio(__SND.ring_classic);ringA.loop=true;ringA.play().catch(()=>{})}}catch(e){}
 try{navigator.vibrate&&navigator.vibrate([300,200,300])}catch(e){}grande()}
function liga(w){w.querySelector('[data-no]').onclick=()=>{para();if(falsa&&!INCALL)fimFalsa()};w.querySelector('[data-ok]').onclick=async()=>{const m=R.m;para();await callPick(m.cm)}}
function grande(){if(!R)return;q('#top25')&&q('#top25').remove();const m=R.m,o=emCall(m);
 const w=el_('div','',`<div class="box" role="alertdialog" aria-label="Ligação recebida"><button class="min" aria-label="Minimizar">${ic('min',20)}</button><img src="${pic(m.u)}"><h2>@${esc(m.u)}</h2><p>está te ligando${m.cm=='p'?' por proximidade':''}</p><div class="who">${stackAv(o)}<span>${o.length} na ligação</span></div><div class="acts"><button data-no><i class="no">${ic('phone',26)}</i>Recusar</button><button data-ok><i class="ok">${ic('phone',26)}</i>Aceitar</button></div></div>`);
 w.id='ring25';D.body.append(w);liga(w);w.querySelector('.min').onclick=pequena}
function pequena(){if(!R)return;q('#ring25')&&q('#ring25').remove();const m=R.m,o=emCall(m);
 const w=el_('div','',`<button class="info" aria-label="Abrir ligação"><img src="${pic(m.u)}"><span><b>@${esc(m.u)} está chamando</b><small>${stackAv(o)} ${o.length} na ligação</small></span></button><button data-no class="no" aria-label="Recusar">${ic('phone',18)}</button><button data-ok class="ok" aria-label="Aceitar">${ic('phone',18)}</button>`);
 w.id='top25';D.body.append(w);liga(w);w.querySelector('.info').onclick=grande}
const inc0=incoming;incoming=m=>{const novo=m&&m.type=='call'&&m.u!=(S.p&&S.p.user)&&!S.m.some(x=>x.id==m.id)&&Date.now()-m.t<15000;inc0(m);if(novo&&falsa&&S.m.some(x=>x.id==m.id))tocar(m)};
/* avisa pela PRESENÇA (quem está na call agora): normal = toque e tela de ligação; proximidade = aviso curto */
const vazia={n:0,p:0},havia={n:0,p:0};
const avisoSis=(t,x)=>{try{if(S.p.notif=='0'||(!document.hidden&&document.hasFocus()))return;if(window.ResenhaApp&&ResenhaApp.notificar)ResenhaApp.notificar(t,x);else if(window.Notification&&Notification.permission=='granted')new Notification(t,{body:x,tag:'call'})}catch(e){}};
setInterval(()=>{if(!S.p||BLK||falsa)return;['n','p'].forEach(k=>{const ps=callPeers(k).filter(p=>p.presence.u&&p.presence.u!=S.p.user),agora=Date.now();
 if(!ps.length){if(havia[k]&&!vazia[k])vazia[k]=agora;if(vazia[k]&&agora-vazia[k]>8000){havia[k]=0;vazia[k]=0}if(R&&R.m.cm==k&&vazia[k]&&agora-vazia[k]>3000)para();return}
 vazia[k]=0;if(havia[k])return;havia[k]=1;if(INCALL)return;const u=ps[0].presence.u;
 if(k=='n'){tocar({u,cm:k});avisoSis('@'+u,'Chamando você')}
 else{window.__play&&__play('roomjoin');toast('@'+u+' abriu a call por proximidade');avisoSis('@'+u,'Call por proximidade aberta')}})},1000);

/* ---------- ligação falsa ---------- */
const FK=[['richard_wilson','#2f6f5e'],['jenna_ortiz','#7a3350'],['cohan_mc','#7a5a22']];
const BK=BOTS.slice();
function fimFalsa(){if(!falsa)return;S.p.teste=falsa.teste;criarMicrofone=falsa.mic;BOTS.splice(0,BOTS.length,...BK);FK.forEach(([u])=>delete U[u]);falsa=null;try{clearInterval(BT);BT=null;S.m=S.m.filter(m=>!m.bot);draw()}catch(e){}}
window.ligacaoFalsa=()=>{if(INCALL||R)return toast('Saia da ligação atual primeiro');if(!S.p)return;
 if(!falsa){falsa={teste:S.p.teste,mic:criarMicrofone,stream:1};S.p.teste='1';criarMicrofone=async()=>{throw new Error('simulada')};
  BOTS.splice(0,BOTS.length,...FK.map(([u,c])=>({u,c})));FK.forEach(([u,c])=>U[u]={av:defAv(u,c),tags:[]})}
 tocar({u:'richard_wilson',cm:'n',outros:['jenna_ortiz','cohan_mc'],t:Date.now()})};
const hang0=hang;hang=q_=>{const was=INCALL;hang0(q_);if(was){fimFalsa();q('#mini')&&q('#mini').remove()}};

/* ---------- tela da call ---------- */
let FOCO=null;
function monta(){const c=q('#call');if(!c||!INCALL||c.querySelector('.main25'))return;
 const head=c.querySelector('.ch2'),cg=q('#cg'),cv=q('#pcv'),cb=c.querySelector('.cb');if(!head||!cg||!cb)return;
 const rail=el_('nav','rail25',`<span class="lg">${logo(34)}</span><button data-a="chat" class="on">G</button><button data-a="mc" class="mcx">MC</button><button data-a="add" class="plus" aria-label="Adicionar pessoas">+</button>`);
 const side=el_('aside','side25'),main=el_('div','main25'),stage=el_('div','stage25','<video autoplay playsinline muted></video><div class="mid"></div>');
 main.append(head,stage,cg,cb);c.append(rail,side,main);
 const btn=(id,i,t)=>{const b=el_('button','cbtn',ic(i,22));b.id=id;b.title=t;b.setAttribute('aria-label',t);return b};
 const bc=btn('bc25','hash','Chat'),bf=btn('bf25','screen','Tela cheia');bf.innerHTML='⤢';bc.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>';bc.title='Voltar ao chat';bc.setAttribute('aria-label','Voltar ao chat');
 bf.onclick=null;bc.onclick=()=>minCall();
 /* ETAPA 2: atalho do chat no canto superior ESQUERDO; menu ☰ no canto superior DIREITO com as opções secundárias (os mesmos botões, com os mesmos comandos) */
 bc.classList.add('bc-top');head.prepend(bc);
 const mb=el_('button','cbtn',''),pop=el_('div','cpop25');mb.id='cm25';mb.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';mb.title=mb.ariaLabel='Menu';pop.id='cpop25';pop.hidden=true;
 const it=(b,l)=>{if(!b)return;const w=el_('div','it');b.title=b.title||l;w.onclick=e=>{if(!b.contains(e.target)){e.stopPropagation();b.click();pop.hidden=true}};w.append(b,el_('small','',l));pop.append(w)};
 it(q('#d3'),'Som');it(q('#add'),'Adicionar');{const ff=btn('ff25','gear','Filtros');ff.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16l-6 7v6l-4 2v-8z"/></svg>';ff.onclick=()=>abrirFiltros();it(ff,'Filtros')}{const c1=q('#cam'),c2=q('#scr');c1&&(c1.title='Câmera',c1.setAttribute('aria-label','Câmera'));c2&&(c2.title='Compartilhar tela',c2.setAttribute('aria-label','Compartilhar tela'))}it(bf,'Tela cheia');it(q('#cmin'),'Minimizar');
 const cf=btn('cfg25b','gear','Configurações');cf.onclick=()=>openSettings();it(cf,'Configurações');
 const rt=head.lastElementChild;rt&&rt.append(mb);main.append(pop);
 mb.onclick=e=>{e.stopPropagation();pop.hidden=!pop.hidden};pop.onclick=e=>{if(e.target.closest('button'))setTimeout(()=>pop.hidden=true,0)};
 c.addEventListener('click',e=>{if(!pop.hidden&&!e.target.closest('#cpop25,#cm25'))pop.hidden=true});
 bf.onclick=()=>{D.fullscreenElement?D.exitFullscreen():c.requestFullscreen&&c.requestFullscreen().catch(()=>{})};bf.onclick=()=>{D.fullscreenElement?D.exitFullscreen():c.requestFullscreen&&c.requestFullscreen().catch(()=>{})};
 c.onclick=e=>{const b=e.target.closest('.rail25 [data-a],.side25 [data-a]');if(!b)return;const a=b.dataset.a;if(a=='chat')minCall();else if(a=='mc'){minCall();const x=q('#pcs [data-a=mc]');x&&x.click()}else if(a=='add')invitePick();else if(a=='rules')sheet('Regras',rulesNode());else if(a=='prox'){if(window.SRV_ON){hang();callPick('p')}else toast('Ligue o servidor para usar proximidade')}};
 pinta()}
function pinta(){const c=q('#call');if(!c||!INCALL)return;const side=c.querySelector('.side25'),st=c.querySelector('.stage25');if(!side||!st)return;const ps=parts();
 const h=`<h2>Resenha</h2><section><h4>Geral</h4><button data-a="chat">${ic('hash',16)}chat</button><button data-a="rules">${ic('hash',16)}regras</button></section><section><h4>Salas de voz<button data-a="add" aria-label="Adicionar">+</button></h4><button class="${CM=='n'?'on':''}">${ic('phone',16)}Call</button>${ps.map(p=>`<div class="m"><img src="${pic(p.u)}">${p.me?'Você':esc(p.u)}${falsa&&p.u=='richard_wilson'?'<em>Ao vivo</em>':''}</div>`).join('')}<button data-a="prox" class="${CM=='p'?'on':''}">${ic('radar',16)}Proximidade</button></section>`;
 if(side._h!==h){side._h=h;side.innerHTML=h}
 const who=ps.find(p=>p.k==FOCO)||ps.find(p=>VS[p.pid])||ps.find(p=>!p.me)||ps[0];
 st.dataset.k=who?who.k:'';const stream=who&&(who.me?(VID.screen||VID.scr||VID.cam):VS[who.pid])||null,v=st.querySelector('video'),mid=st.querySelector('.mid');
 if(v.srcObject!==stream){v.srcObject=stream;stream&&v.play().catch(()=>{})}st.classList.toggle('vid',!!stream);
 const live=!stream&&falsa&&falsa.stream;st.classList.toggle('game',!!(falsa&&!stream));
 const m=stream?'':live?`<i>${ic('screen',26)}</i><b>richard_wilson começou a transmitir</b><button class="join">Entrar</button>`:falsa?'<b>Assistindo richard_wilson (simulação)</b>':who?`<img src="${pic(who.u)}">`:'';
 /* nome, mudo e tag do cartão grande (com ou sem vídeo); só redesenha quando muda */
 const nm=st.querySelector('.nm')||st.appendChild(el_('div','nm')),tg=who&&(tagsDe(who.u)||[])[0],nk=who&&!falsa?[who.u,who.me?1:0,who.mute?1:0,tg||''].join('|'):'';
 if(nm._h!==nk){nm._h=nk;nm.hidden=!nk;nm.innerHTML=nk?(who.mute?ic('mute',14):'')+'<span>@'+esc(who.u)+(who.me?' (você)':'')+'</span>':'';const tc=nk&&tg&&tagCv(tg);tc&&nm.append(tc)}
 if(mid._h!==m){mid._h=m;mid.innerHTML=m;const j=mid.querySelector('.join');if(j)j.onclick=()=>{falsa.stream=0;pinta()}}
 c.querySelectorAll('#cg .ct').forEach(t=>{t.classList.toggle('foco',!!who&&t.dataset.k==who.k);t.onclick=()=>{FOCO=t.dataset.k;pinta()}})}
const ui0=callUi;callUi=()=>{ui0();q('#cg')&&q('#cg').classList.remove('foc');pinta()};
const start0=startCall;startCall=async()=>{para();FOCO=null;await start0();monta()};

/* ---------- barra de call, online no topo ---------- */
setInterval(()=>{if(!S.p)return;const on=new Set(PEERS.map(p=>p.presence&&p.presence.u).filter(Boolean));on.add(S.p.user);if(S.p.teste=='1')BOTS.forEach(b=>on.add(b.u));
 let chip=q('#on25');const top=q('#app>.top'),hdr=q('#hdr');if(!chip&&top&&hdr){chip=el_('button');chip.id='on25';chip.onclick=()=>moreAct({id:'members'});top.insertBefore(chip,hdr)}
 const h=`${stackAv([...on])}<span>${on.size}</span>`;if(chip&&chip._h!==h){chip._h=h;chip.innerHTML=h;chip.setAttribute('aria-label',on.size+' online')}
 const bar=q('#cbar');if(bar&&bar.classList.contains('on')&&!bar.querySelector('.stk')&&window.CBAR&&bar._k!='v'){const kk=window.CBAR,us=PEERS.filter(p=>p.presence&&p.presence.call==kk&&p.presence.u&&(kk!='p'||srvOn())).map(p=>p.presence.u);if(INCALL&&CM==kk)parts().forEach(p=>us.includes(p.u)||us.push(p.u));const b=bar.querySelector('b');b&&b.insertAdjacentHTML('beforebegin',stackAv(us))}
 if(INCALL&&falsa)pinta();
 if(!q('#app').hidden&&q('#tut').hidden)perguntar()},800);
aplicaJogo();if(S.p&&S.p.tm=='system')aplicaTema();
if(/[?&#]fake=1/.test(location.href)){const iv=setInterval(()=>{if(S.p&&!q('#app').hidden){clearInterval(iv);ligacaoFalsa()}},500)}
})();
