
/* @@JS_FIX9 — barra de call, horas no hover, teclado, apagar tudo */
(()=>{
const css=`#cbar{display:none;align-items:center;gap:8px;padding:9px 14px;background:#1f6bff;color:#fff;font-weight:600;font-size:14px;cursor:pointer;flex:none}#cbar.on{display:flex;animation:cbIn .4s cubic-bezier(.2,.9,.2,1) both;transform-origin:top}#cbar svg{flex:none;animation:cbRing 1.8s ease-in-out 3}#cbar b{background:#ffffff26;border-radius:99px;padding:4px 12px;font-size:13px;transition:transform .15s,background .15s}#cbar:hover b{background:#ffffff40}#cbar:active b{transform:scale(.94)}@keyframes cbIn{from{opacity:0;transform:translateY(-100%)}}@keyframes cbRing{0%,100%{transform:scale(1)}50%{transform:scale(1.18)}}@media(prefers-reduced-motion:reduce){#cbar,#cbar svg{animation:none!important}}#cbar>span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#list .row[data-call]{display:none!important}
@media(hover:hover){#list .row time{opacity:0;transition:opacity .15s}#list .row:hover time{opacity:1}}
#bar~*:not(.tst):not(#sheet):not(.menu):not(.page):not(#call):not(#epn){display:none!important}
html,body{overscroll-behavior:none}`;document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
/* blocos de call somem; no lugar, barra azul */
const el3=el;el=(m,p)=>{const d=el3(m,p);if(m.type=='call')d.dataset.call=1;return d};try{S.p&&draw()}catch(e){}
const bar=document.createElement('div');bar.id='cbar';const tp=$('#app>.top');tp&&tp.after(bar);let t0=0,mode='n';
const setB=html=>{const c=html.replace(/\d+ min \d\d s/,'');if(bar._c!==c){bar._c=c;bar.innerHTML=html}else{const s=bar.querySelector(':scope>span'),t=/<span>(.*?)<\/span>/.exec(html);if(s&&t&&s.textContent!=t[1])s.textContent=t[1]}};const fmt=s=>{const m=Math.floor(s/60),x=s%60;return m+' min '+String(x).padStart(2,'0')+' s'};
setInterval(()=>{const kind=callKind(),sv=srvOn(),mine=typeof INCALL!='undefined'&&INCALL;
/* a barra mostra UM tipo de call, o do canal aberto: Geral = normal, canal Servidor = proximidade (só com servidor ligado).
   Único extra: se EU estou numa call de proximidade e vejo o Geral, aparece só o atalho para voltar a ela (sem contar ninguém). */
let k=kind,volta=0;if(mine&&kind=='n'&&CM=='p'){k='p';volta=1}if(k=='p'&&!sv){bar._k='';bar.classList.remove('on');window.CBAR=null;return}
const ps=callPeers(k),me=mine&&CM==k,n=ps.length+(me?1:0);
if(volta){bar._k='v';mode=k;window.CBAR=k;setB(ic('radar',18)+`<span>Você está em call por proximidade · toque para voltar</span><b>Voltar</b>`);bar.classList.add('on');return}
if(bar._k!==k){bar._k=k;t0=0}mode=k;window.CBAR=k;
if(!n){t0=0;if(k=='p'){setB(ic('radar',18)+`<span>Call por proximidade aberta · servidor ligado há ${fmt(Math.floor((Date.now()-SRVST.since)/1000))} · toque para entrar</span><b>Entrar</b>`);bar.classList.add('on')}else bar.classList.remove('on');return}
if(!t0){const c=[...S.m].reverse().find(m=>m.type=='call'&&m.cm==k);t0=c&&Date.now()-c.t<6*3600e3?c.t:Date.now()}
const s=Math.max(0,Math.floor((Date.now()-t0)/1000));const us=ps.map(p=>p.presence.u).filter(Boolean);if(me&&S.p&&!us.includes(S.p.user))us.push(S.p.user);/* bolinhas: só quem está na call deste tipo (desenhadas junto com a barra, sem piscar) */
setB(ic(k=='p'?'radar':'phone',18)+`<span>${me?'Você está em call':'Call ativa'}${k=='p'?' por proximidade':''} · ${n} ${n==1?'pessoa':'pessoas'} · ${fmt(s)}</span>${window.stackAv?stackAv(us):''}<b>${me?'Voltar':'Entrar'}</b>`);bar.classList.add('on')},1000);
bar.onclick=()=>INCALL&&CM==mode?openCall():callPick(mode);
/* teclado: a página não sobe, só o chat se ajusta */
const L=$('#list'),fix=()=>{const nb=L.scrollHeight-L.scrollTop-L.clientHeight<120;window.scrollTo(0,0);document.scrollingElement&&(document.scrollingElement.scrollTop=0);if(nb)L.scrollTop=L.scrollHeight};
$('#inp').addEventListener('focus',()=>setTimeout(fix,60));window.visualViewport&&visualViewport.addEventListener('resize',fix);window.addEventListener('scroll',()=>{if(window.scrollY)window.scrollTo(0,0)});
/* apagar todas as mensagens */
let WT=+localStorage.getItem('wipe_t')||0;
window.onWipe=ts=>{if(ts<=WT)return;WT=ts;Guarda.gravar('wipe_t',ts);S.m=S.m.filter(m=>m.t>ts);shown=0;draw();save();toast('O admin apagou as mensagens')};
const inc3=incoming;incoming=m=>{if(m&&m.t<=WT)return;inc3(m)};
})();
