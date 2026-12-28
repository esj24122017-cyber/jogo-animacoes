
(()=>{
const SND=window.__SND||{},A={};let ready=0,boot=Date.now();
/* cada som é carregado UMA vez e reaproveitado; se tocar de novo enquanto ainda soa, usa uma cópia (até 3) em vez de cortar o anterior; repetição em menos de 120 ms é ignorada */
const POOL={},LASTP={};for(const k in SND){const a=new Audio(SND[k]);a.preload='auto';POOL[k]=[a]}
const play=k=>{if(S.p?.sons=='0'||!SND[k])return null;const t=Date.now();if(t-(LASTP[k]||0)<120)return null;LASTP[k]=t;const p=POOL[k]||(POOL[k]=[]);let a=p.find(x=>x.paused||x.ended);if(!a){if(p.length<3){a=new Audio(SND[k]);a.preload='auto';p.push(a)}else a=p[0]}try{a.currentTime=0}catch(e){}a.play().catch(()=>{});return a};window.__play=play;
LM.mb=Math.max(LM.mb,4e6);
const notif=m=>{try{if(m.type=='call'||S.p?.notif=='0'||m.u==S.p?.user)return;if(!document.hidden&&document.hasFocus())return;const t=String(m.u||'Resenha'),x=m.type=='call'?'Chamando você':m.type=='img'?'Enviou uma imagem':String(m.x||'').replace(/^\u2063\S*/,'').slice(0,140);if(window.ResenhaApp&&typeof ResenhaApp.notificar=='function')ResenhaApp.notificar(t,x);else if(window.Notification&&Notification.permission=='granted'){const n=new Notification(t,{body:x,tag:'resenha-msg',silent:true});n.onclick=()=>{try{window.focus()}catch(e){}n.close()}}}catch(e){}};
if(window.Notification&&!window.ResenhaApp&&Notification.permission=='default')addEventListener('pointerdown',()=>{try{Notification.requestPermission()}catch(e){}},{once:true});
const inc=incoming;incoming=m=>{const novo=m&&!S.m.some(x=>x.id==m.id)&&Date.now()-m.t<15000;inc(m);if(novo){m.type!='call'&&play('msg');notif(m)}};
const sc=startCall;startCall=async(...a)=>{const was=INCALL;await sc(...a);if(!was&&INCALL){play('callin');}};
/* som de silenciar no microfone e no som dos jogadores (captura: o botão troca o ícone durante o clique) */
document.addEventListener('click',e=>{const b=e.target.closest?.('#mu,#su');if(b)setTimeout(()=>play((b.id=='mu'?MUTED:b.classList.contains('on'))?'mute':'unmute'))},true);
const hg=hang;hang=(...a)=>{if(INCALL)play('callout');n=0;return hg(...a)};
let n=0;const cu=callUi;callUi=()=>{cu();if(!INCALL)return;const k=parts().length;if(n&&k!=n)play(k>n?'peerin':'peerout');n=k};
const nt=note;note=(t,...a)=>{if(/ entrou$/.test(t))play('roomjoin');if(/ saiu$/.test(t))play('roomleave');return nt(t,...a)};
const tu=tut;tut=(...a)=>{const r=tu(...a),c=document.querySelector('#tut .cr');if(c&&!c.querySelector('.brand')){const b=document.createElement('div');b.className='brand';b.innerHTML=logo(48);c.prepend(b);for(const id of['fb','fj']){const i=$('#'+id),h=i?.parentNode.querySelector('.head');if(!h)continue;const f=()=>h.classList.toggle('off',!i.value.trim());i.addEventListener('input',f);f()}}return r};
new MutationObserver(()=>{const h=[...document.querySelectorAll('.pg2 h4')].find(x=>x.textContent=='Aparência e envio');if(!h||$('#sons'))return;const b=document.createElement('button');b.id='sons';b.className='op';const d=()=>b.innerHTML=`<span>Sons<small>Mensagens e chamadas</small></span><span class="sw${S.p.sons!='0'?' on':''}"></span>`;b.onclick=()=>{S.p.sons=S.p.sons=='0'?'1':'0';save();d()};d();h.after(b)}).observe(document.body,{childList:true});
})();
