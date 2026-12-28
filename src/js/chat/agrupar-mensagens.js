
/* @@JS_FIX11 — agrupamento de mensagens, barra de rolagem única */
(()=>{
/* cabeçalho (foto, nome, tag) volta: depois de emoji grande, depois de 2 min e a cada 6 mensagens seguidas */
const RUN=6,GAP=12e4,isEmo=m=>m&&m.type=='text'&&(emoSize(m)>0||/^(\s*:r\d{1,3}:\s*)+$/.test(m.x||''));
const fresh=(m,p)=>{if(!p||p.u!=m.u||(window.msgRGB&&msgRGB(p))||(p.type=='file'&&p.mod)||String(p.x||'').startsWith('\u2063')||m.t-p.t>=GAP||isEmo(p))return true;const i=S.m.indexOf(p);if(i<0)return false;let k=i;
while(k>0&&S.m[k-1].u==m.u&&S.m[k].t-S.m[k-1].t<GAP&&!isEmo(S.m[k-1]))k--;return (i-k+1)%RUN==0};
const NOPREV={u:'\0',t:0},el7=el;el=(m,p)=>el7(m,p&&fresh(m,p)?NOPREV:p);
try{S.p&&draw()}catch(e){}
/* rolagem: uma só, fina, invisível até precisar (rolando ou com o mouse em cima) */
document.head.insertAdjacentHTML('beforeend','<style>'+`
:root{--sbt:var(--mu)}
@supports(color:color-mix(in srgb,red,blue)){:root{--sbt:color-mix(in srgb,var(--tx) 32%,transparent)}}
*{scrollbar-width:thin;scrollbar-color:transparent transparent}
.scr,*:hover{scrollbar-color:var(--sbt) transparent}
@supports not (scrollbar-color:auto){
*::-webkit-scrollbar{width:6px;height:6px;background:transparent}
*::-webkit-scrollbar-button,*::-webkit-scrollbar-corner{display:none}
*::-webkit-scrollbar-track{background:transparent}
*::-webkit-scrollbar-thumb{background:transparent;border-radius:99px}
.scr::-webkit-scrollbar-thumb,*:hover::-webkit-scrollbar-thumb{background:var(--sbt)}}
`+'</style>');
const T=new WeakMap();document.addEventListener('scroll',e=>{const t=e.target;if(!t||t.nodeType!=1)return;t.classList.add('scr');clearTimeout(T.get(t));T.set(t,setTimeout(()=>t.classList.remove('scr'),900))},{capture:true,passive:true});
})();
