
/* @@JS_FIX10 — responder estilo Discord, nome do grupo, barra de digitar estável */
(()=>{
const G=CFG.ui.grupo||'Geral',gn=$('#gn');if(gn)gn.innerHTML=ic('hash',18)+'<span>'+esc(G)+'</span>';
$('#inp').placeholder='Mensagem em #'+G;const ced=$('#ced');ced&&(ced.dataset.ph='Mensagem em #'+G);
document.head.insertAdjacentHTML('beforeend','<style>'+`
/* topo */
#app>.top h1{min-width:0;display:flex;flex-direction:column;gap:1px;overflow:hidden}
#app>.top #gn{display:flex;align-items:center;gap:6px;font-size:17px;font-weight:700;overflow:hidden}
#app>.top #gn span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}#app>.top #gn svg{color:var(--mu)}
#app>.top #sub{display:block!important;font-size:12px;font-weight:500;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media(min-width:900px){#app>.top .hh{display:none}#app>.top{padding-left:20px}}
/* barra azul de call: abaixo do topo, largura total */
#cbar{width:100%;padding:8px 16px;font-size:13px;white-space:nowrap}
#cbar span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}#cbar b{flex:none;font-size:12px;background:#fff3;border-radius:99px;padding:3px 10px}
#mini{display:none!important}
/* barra de digitar: nada muda de tamanho enquanto digita */
.tw{position:relative;height:0;padding:0;flex:none;z-index:4}.tw .pill{position:absolute;right:12px;bottom:10px}
#bar{align-items:flex-end}#bar .ib,#bar #recv{flex:none}
#bar #ced{min-height:44px;max-height:120px;line-height:22px;padding:11px 15px;box-sizing:border-box}
/* responder: cartão acima da barra */
#app #rep{display:flex;align-items:center;gap:10px;position:relative;padding:8px 8px 8px 16px;background:var(--sf)!important;border-top:1px solid var(--bd);animation:in .14s}
#app #rep[hidden]{display:none}
#app #rep::before{content:'';position:absolute;left:0;top:8px;bottom:8px;width:3px;border-radius:0 3px 3px 0;background:#1f6bff}
#rep .ri{flex:none;color:#1f6bff;display:grid;place-items:center}
#rep #repx{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px;overflow:hidden;white-space:normal;text-overflow:clip}
#rep #repx b{font-size:12px;font-weight:600;color:var(--mu)}#rep #repx em{font-style:normal;color:var(--tx);font-weight:700}
#rep .rp{font-style:normal;display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:14px;color:var(--tx)}
#rep .pe,.q .pe{flex:none;width:18px;height:18px;vertical-align:-4px}
/* responder: citação dentro da mensagem */
.row .q{display:flex;align-items:center;gap:6px;border:0;background:none;padding:0;margin:0 0 4px;max-width:100%;font-size:13px;color:var(--mu);cursor:pointer;opacity:1}
.row .q>svg{flex:none;opacity:.7}.row .q .qa{width:16px;height:16px;border-radius:50%;object-fit:cover;flex:none}
.row .q b{flex:none;font-weight:600;font-size:13px}.row .q .qt{min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.row .q:hover .qt{color:var(--tx)}
@keyframes hl{from{background:#1f6bff55}}.row.hl{animation:hl 1.4s ease-out}
`+'</style>');

/* texto da citação com os emojis do pack (nada de :r12:) */
const qhtml=m=>{if(!m)return '';const t=m.type;if(t=='call')return ic(m.cm=='p'?'radar':'phone',14)+' Call';if(t=='img')return ic('image',14)+' Imagem';if(t=='audio')return ic('mic',14)+' Áudio';if(t=='file')return ic('file',14)+' '+esc(m.fn||'Arquivo');
if(m.src===null)return '<i>mídia removida</i>';const x=String(m.x||'').replace(/\s+/g,' ').trim();if(/^\u2063(TAG|GRT):/.test(x))return 'Aviso de tag';if(x.startsWith('\u2063'))return ic('radar',14)+' Servidor ligou';if(/^https:\/\/[\w.-]*klipy\.com\//.test(x))return 'GIF';
return pk(esc(x.slice(0,140).replace(/:r\d{0,3}$/,'')),null)||'…'};
setReply=function(m){replyTo=m;const r=$('#rep');r.hidden=false;let ri=r.querySelector('.ri');if(!ri){ri=document.createElement('span');ri.className='ri';r.prepend(ri)}ri.innerHTML=ic('reply',18);
$('#repx').innerHTML='<b>Respondendo a <em>@'+esc(m.u)+'</em></b><i class="rp">'+qhtml(m)+'</i>';$('#inp').focus()};
const el5=el;el=(m,p)=>{const d=el5(m,p);if(m.re){const q=S.m.find(x=>x.id==m.re),o=d.querySelector('.q');o&&o.remove();
if(q){const n=document.createElement('div');n.className='q';n.dataset.re=q.id;n.innerHTML=ic('reply',14)+'<img class="qa" alt="" src="'+esc(av(q.u))+'"><b style="color:'+UC(q.u)+'">@'+esc(q.u)+'</b><span class="qt">'+qhtml(q)+'</span>';const b=d.querySelector('.bub');b&&b.prepend(n)}}return d};
$('#list').addEventListener('click',e=>{const q=e.target.closest('.q[data-re]');if(!q)return;const t=document.querySelector('.row[data-id="'+q.dataset.re+'"]');
if(!t)return toast('Mensagem original não está carregada');t.scrollIntoView({block:'center',behavior:'smooth'});t.classList.remove('hl');void t.offsetWidth;t.classList.add('hl');setTimeout(()=>t.classList.remove('hl'),1500)});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&replyTo)clearReply()});
/* quem está no fim continua no fim quando foto ou cartão carrega, ou a tela muda de tamanho */
{const L=$('#list');let fim=true;const desce=()=>{if(fim)L.scrollTop=L.scrollHeight};
L.addEventListener('scroll',()=>{fim=L.scrollHeight-L.scrollTop-L.clientHeight<80},{passive:true});
L.addEventListener('load',desce,true);window.ResizeObserver&&new ResizeObserver(desce).observe(L)}
/* redesenhos em bloco não reanimam todas as linhas */
let BULK=0;const el6=el;el=(m,p)=>{const d=el6(m,p);if(BULK)d.style.animation='none';return d};
const dr0=draw;draw=function(){BULK=1;try{return dr0.apply(this,arguments)}finally{BULK=0}};
try{S.p&&draw()}catch(e){}
})();
