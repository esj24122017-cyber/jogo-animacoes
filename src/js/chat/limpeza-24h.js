
/* @@JS_FIX12 — chat zera a cada 24h (a semente do Geral muda junto), link da sala, foto antiga reotimizada */
(()=>{
const inc0=incoming;incoming=m=>{if(m&&typeof m.t=='number'&&m.t<GL.start())return;inc0(m)};
async function roll(){if(window._rolling)return;window._rolling=1;try{S.m=[];S.seed=GL.seed();localStorage.setItem('mc2',await zip({...S,U,m:[]}))}catch(e){}
try{sessionStorage.removeItem('srv_ann_'+(new URLSearchParams(location.search).get('k')||''))}catch(e){}location.reload()}
setInterval(()=>{if(BLK||GL.seed()===SEED)return;if(typeof INCALL!='undefined'&&INCALL)return;roll()},10000);
/* tocar em "N online · sala XXXX" copia o link do Geral (sem nada secreto do host) */
const sub=$('#sub');if(sub){sub.style.cursor='pointer';sub.title='Copiar link do Geral';sub.onclick=()=>{let pk='';try{pk=localStorage.getItem('mc_pk')||''}catch(e){}const u=location.href.split(/[?#]/)[0]+(GL.def?'':'#'+GL.tok+(pk?'~~~~'+pk:''));(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>toast('Link do Geral copiado'),()=>prompt('Copie o link do Geral:',u))}}
/* foto antiga (grande) é reduzida uma vez e reenviada para todo mundo */
Promise.resolve(NET).then(()=>{let n=0;const iv=setInterval(()=>{if(++n>40)return clearInterval(iv);if(!S.p||!S.p.avatar||!RM)return;clearInterval(iv);const a=S.p.avatar;if(a.length<=12000||!avOk(a))return;
avMake(a,o=>{if(!o||o.length>=a.length)return;S.p.avatar=o;U[S.p.user]={...(U[S.p.user]||{}),av:o};try{localStorage.setItem('mc_p',JSON.stringify(S.p))}catch(e){}save();try{RM.presence({av:o})}catch(e){}})},500)});
})();
