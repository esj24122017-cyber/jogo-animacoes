
(()=>{
let ID=localStorage.getItem('mc_id');if(!ID){ID=crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2);Guarda.gravar('mc_id',ID)}
const okU=u=>/^[a-z0-9_.]{2,20}$/.test(u),side=()=>dispatchEvent(new Event('resize'));
window.ask=(t,fn)=>{const b=document.createElement('button');b.className='btn pr';b.textContent='Confirmar';b.onclick=()=>{$('#sheet').hidden=true;fn()};sheet(t,b)};
const redraw=()=>{draw();save()};
function apply(pid,u,tags){let n=0;for(const m of S.m){if(m.bot)continue;if(!m.pid&&m.u==u){m.pid=pid;n++}if(m.pid==pid&&(m.u!=u||String(m.tags)!=String(tags))){m.u=u;m.tags=tags;n++}}if(n)redraw()}
const mine=()=>({uid,pid:ID,u:S.p.user,av:S.p.avatar,mc:S.p.mc,ed:S.p.edition,tags:S.p.tags});
function sync(){if(!S.p)return;const seen=new Set();S.m=S.m.filter(m=>m&&m.id&&!seen.has(m.id)&&seen.add(m.id));
const old=localStorage.getItem('mc_u');if(old&&old!=S.p.user)S.m.forEach(m=>{if(!m.pid&&m.u==old)m.pid=ID});
U[S.p.user]={av:S.p.avatar,mc:S.p.mc,ed:S.p.edition,tags:S.p.tags};apply(ID,S.p.user,S.p.tags);
try{localStorage.setItem('mc_u',S.p.user);localStorage.setItem('mc_p',JSON.stringify(S.p))}catch(e){}
Promise.resolve(NET).then(()=>{RM&&RM.presence(mine());DB&&DB.collection('users').doc(S.p.user).set({uid:uid||localStorage.getItem('mc_id'),av:S.p.avatar,mc:S.p.mc,ed:S.p.edition,tags:S.p.tags,v:(window.V10&&V10.ver)||0}).catch(()=>{})}).catch(()=>{});redraw()}
const start0=start;start=()=>{start0();if(!$('#app').hidden){side();sync();setTimeout(side,300)}};
window._sync=sync;window._apply=apply;window._ID=ID;const send0=send;send=o=>send0({...o,pid:ID});
const peers0=onPeers;onPeers=c=>{const by=new Map();
for(const p of c.peers){const q=p.presence||{},k=q.pid||p.peer,o=by.get(k);if(!o||p.isMe||(!o.isMe&&(q.t||0)>(o.presence?.t||0)))by.set(k,p)}
const list=[...by.values()],me=list.find(p=>p.isMe);
if(me&&list.some(p=>!p.isMe&&p.presence?.pid&&p.presence.u==S.p.user&&!sameAcc(p.presence,me.presence)&&((p.presence.t||0)<(me.presence?.t||0)||((p.presence.t||0)==(me.presence?.t||0)&&p.presence.pid<ID)))){S.p.user=S.p.user.slice(0,15)+'_'+ID.slice(0,4);toast('Esse @ já estava em uso. Agora você é @'+S.p.user);sync()}
peers0({...c,peers:list});side();
for(const p of list){const q=p.presence;if(!p.isMe&&q?.pid&&q.pid!=ID&&okU(q.u))apply(q.pid,q.u,(Array.isArray(q.tags)?q.tags:[]).filter(t=>CFG.tags.some(x=>x.id==t)).slice(0,1))}};
const more0=moreAct;moreAct=async i=>{if(i.id!='redo')return more0(i);S.p=null;localStorage.removeItem('mc_p');clearTimeout(st);S.U=U;try{localStorage.setItem('mc2',await zip({...S,m:S.m.filter(m=>!m.bot)}));location.reload()}catch(e){toast('Não consegui trocar de nome')}};
const tut0=tut;tut=(...a)=>{if(!S.p){try{const b=JSON.parse(localStorage.getItem('mc_p'));if(b&&okU(b.user)){S.p=b;theme(b.theme);return start()}}catch(e){}}return tut0(...a)};
})();
