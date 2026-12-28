
(()=>{const S_=k=>window.__SND&&window.__SND[k],ok=u=>/^[a-z0-9_.]{2,20}$/.test(u||'');let ring=null,rt=0,box=null;
const sons=()=>S.p&&S.p.sons!='0';
function stop(){clearTimeout(rt);if(ring){ring.pause();ring=null}box&&box.remove();box=null}
function incomingInvite(d){if(!d||d.to!=myPeer()||!ok(d.u)||!['n','p'].includes(d.cm))return;stop();
box=document.createElement('div');box.id='inc';box.innerHTML=`<img class="av" src="${esc(av(d.u))}"><div><b>@${esc(d.u)}</b><small>${d.cm=='p'?'chamando por proximidade':'está te ligando'}</small></div><button class="btn red">Recusar</button><button class="btn pr">Atender</button>`;document.body.append(box);
const[n,y]=box.querySelectorAll('button');n.onclick=()=>{RM&&RM.emit('invite_no',{to:d.from,u:S.p.user});stop()};y.onclick=()=>{stop();callPick(d.cm)};
if(sons()&&S_('ring_classic')){ring=window.__ringEl||(window.__ringEl=new Audio(S_('ring_classic')));ring.loop=true;try{ring.currentTime=0}catch(e){}ring.play().catch(()=>{})}rt=setTimeout(stop,30000)}
window.invitePick=function(){const w=document.createElement('div');w.className='cpk',seen=new Set();
PEERS.forEach(p=>{const u=p.presence&&p.presence.u;if(p.isMe||!u||u==S.p.user||seen.has(u)||sameCall(p.peer))return;seen.add(u);
const b=document.createElement('button');b.className='btn';b.innerHTML=`<img class="av" style="width:30px;height:30px" src="${esc(av(u))}"><span>@${esc(u)}</span>`;
b.onclick=()=>{RM&&RM.emit('invite',{to:p.peer,from:myPeer(),u:S.p.user,cm:CM});toast('Chamando @'+u+'…');b.querySelector('span').textContent='@'+u+' · chamar de novo';if(sons()&&window.__play)window.__play('peerin')};w.append(b)});
if(!seen.size){const t=document.createElement('p');t.className='mu';t.textContent='Ninguém online fora da call agora.';w.append(t)}sheet('Adicionar pessoas',w)};
Promise.resolve(NET).then(()=>{if(!RM)return;RM.on('invite',e=>{if(!e.isMe)incomingInvite(e.data)});RM.on('invite_no',e=>{const d=e.data||{};if(!e.isMe&&d.to==myPeer()&&ok(d.u))toast('@'+d.u+' recusou')})});
const h0=hang;hang=(...a)=>{stop();return h0(...a)}})();
