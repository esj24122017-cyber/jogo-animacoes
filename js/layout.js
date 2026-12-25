// central de controles: touch (editor no meio), teclado e mouse, controle e câmera
import {ACOES,cfgC,gravarC,tecla,botao,capturar} from './controles.js';
const IDS={pad:'Andar',tf:'Atirar',tf2:'Atirar 2',ta:'Mira',tj:'Pular',tr:'Recarga',tw:'Troca',te:'Arrastar',tg:'Granada',tk:'Faca',mn:'Pausa'};
let salvo={};try{salvo=JSON.parse(localStorage.getItem('layout'))||{}}catch{}
const estilo=document.head.appendChild(document.createElement('style'));
const aplicar=()=>{estilo.textContent=Object.entries(salvo).map(([id,c])=>`#${id}{left:${c.x}%!important;top:${c.y}%!important;right:auto!important;bottom:auto!important;margin:0!important;transform:none!important;translate:-50% -50%!important;scale:${c.s}!important;opacity:${c.o??1}}`).join('')};
const gravar=()=>{aplicar();try{localStorage.setItem('layout',JSON.stringify(salvo))}catch{}};
const el=(tag,cls,pai,txt='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=txt;pai?.append(e);return e};
const bt=(pai,txt,f)=>{const b=el('button','',pai,txt);b.type='button';b.onclick=f;return b};
const barra=(pai,rotulo,min,max,v,f)=>{const l=el('label','',pai,rotulo),i=el('input','',l);i.type='range';i.min=min;i.max=max;i.step=.05;i.value=v;i.oninput=()=>f(+i.value);return i};
const nomeTecla=c=>({Mouse0:'Mouse esquerdo',Mouse1:'Mouse do meio',Mouse2:'Mouse direito',Mouse3:'Mouse lateral 1',Mouse4:'Mouse lateral 2',Space:'Espaço',ShiftLeft:'Shift'})[c]||c.replace(/^Key|^Digit/,'');
const PAD=['A','B','X','Y','LB','RB','LT','RT','Select','Start','L3','R3','↑','↓','←','→'];
function editorToque(onde){
 const palco=el('div','toque',onde),ferr=el('div','ferr',onde);let sel=null;
 const tam=barra(ferr,'Tamanho',.5,2,1,v=>mudar('s',v)),opa=barra(ferr,'Opacidade',.2,1,1,v=>mudar('o',v));
 function mudar(k,v){if(!sel)return;salvo[sel][k]=v;gravar();montar()}
 function base(id){const e=document.getElementById(id);if(!e)return;const era=e.hidden;e.hidden=false;const r=e.getBoundingClientRect();e.hidden=era;if(!r.width)return;const s=salvo[id]?.s||1;
  return{w:r.width/s,h:r.height/s,x:(r.x+r.width/2)/innerWidth*100,y:(r.y+r.height/2)/innerHeight*100}}
 function montar(){if(!palco.clientWidth)return;palco.style.aspectRatio=innerWidth+'/'+innerHeight;palco.replaceChildren();const k=palco.clientWidth/innerWidth;
  for(const[id,nome]of Object.entries(IDS)){const b=base(id);if(!b)continue;const c=salvo[id]||{x:b.x,y:b.y,s:1},p=el('i',id===sel?'p on':'p',palco,nome);
   Object.assign(p.style,{left:c.x+'%',top:c.y+'%',width:b.w*k+'px',height:b.h*k+'px',scale:c.s,opacity:c.o??1});
   p.onpointerdown=e=>{e.preventDefault();p.setPointerCapture(e.pointerId);sel=id;salvo[id]??={...c};tam.value=c.s;opa.value=c.o??1;palco.querySelector('.on')?.classList.remove('on');p.classList.add('on')};
   p.onpointermove=e=>{if(!p.hasPointerCapture(e.pointerId))return;const r=palco.getBoundingClientRect(),q=v=>Math.max(3,Math.min(97,v*100));salvo[id].x=q((e.clientX-r.x)/r.width);salvo[id].y=q((e.clientY-r.y)/r.height);p.style.left=salvo[id].x+'%';p.style.top=salvo[id].y+'%';gravar()}}}
 bt(ferr,'Inverter lados',()=>{for(const id of Object.keys(IDS)){const b=base(id);if(!b||id==='mn')continue;const c=salvo[id]||{x:b.x,y:b.y,s:1};salvo[id]={...c,x:100-c.x}}gravar();montar()});
 bt(ferr,'Restaurar padrão',()=>{salvo={};sel=null;gravar();montar()});
 new ResizeObserver(montar).observe(onde)}
function lista(onde,tipo){
 el('p','',onde,tipo==='k'?'Toque em uma ação e aperte a nova tecla ou botão do mouse. Esc cancela.':'Conecte o controle, toque em uma ação e aperte o novo botão. Analógicos: esquerdo anda, direito mira.');
 const g=el('div','binds',onde),m=tipo==='k'?cfgC.k:cfgC.g;
 const pintar=()=>{g.replaceChildren();for(const a of ACOES){if(tipo==='g'&&a[4]==null)continue;const v=tipo==='k'?tecla(a):botao(a);
  const b=bt(g,a[1],()=>{pintar_();capturar(tipo,n=>{if(n!=null){const outra=ACOES.find(o=>o!==a&&(tipo==='k'?tecla(o):botao(o))===n);if(outra)m[outra[0]]=v;m[a[0]]=n;gravarC()}pintar()})});
  const s=el('b','',b,v<0||v==null?'—':tipo==='k'?nomeTecla(v):PAD[v]||'Botão '+v);const pintar_=()=>s.textContent='Aperte…'}};
 pintar();bt(onde,'Restaurar padrão',()=>{for(const k in m)delete m[k];gravarC();pintar()})}
export function criarLayout(onde,op){aplicar();
 const nav=el('div','sub',onde),abas={};
 const abrir=k=>{for(const[n,[s,b]]of Object.entries(abas)){s.hidden=n!==k;b.classList.toggle('on',n===k)}};
 for(const[k,nome]of[['t','Touch'],['k','Teclado e mouse'],['g','Controle'],['c','Câmera e personagem']]){const s=el('div','mini',onde);abas[k]=[s,bt(nav,nome,()=>abrir(k))]}
 editorToque(abas.t[0]);lista(abas.k[0],'k');lista(abas.g[0],'g');
 const g=abas.g[0];barra(g,'Sensibilidade do analógico',.3,2.5,cfgC.sens,v=>{cfgC.sens=v;gravarC()});barra(g,'Zona morta',.05,.4,cfgC.zona,v=>{cfgC.zona=v;gravarC()});
 const inv=bt(abas.c[0],'',()=>{cfgC.inv^=1;gravarC();rot()}),rot=()=>inv.textContent=`Inverter eixo vertical: ${cfgC.inv?'ligado':'desligado'}`;rot();abas.c[0].append(op);
 abrir(matchMedia('(pointer:coarse)').matches?'t':'k')}
