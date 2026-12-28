/* @@JS_V8 — tags nítidas com partículas únicas, call minimizável, PC, gravação, links */
function logo(n=22){return `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-label="Resenha"><rect x="9" y="2.5" width="6" height="12" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5M8.5 21.5h7"/></svg>`}
var EMC={},PFX;
function emoImg(t){if(EMC[t.id])return EMC[t.id];const B=96,o=document.createElement('canvas');o.width=o.height=B;const g=o.getContext('2d');g.font='84px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t.e,B/2,B/2+6);
const N=14,m=document.createElement('canvas');m.width=m.height=N;const k=m.getContext('2d');k.drawImage(o,0,0,N,N);const d=k.getImageData(0,0,N,N),p=d.data,h=t.c.h.match(/\w\w/g).map(v=>parseInt(v,16));
for(let i=0;i<p.length;i+=4){if(p[i+3]<90){p[i+3]=0;continue}const L=(p[i]*.3+p[i+1]*.59+p[i+2]*.11)/255,a=.12+(1-L)*.3;for(let j=0;j<3;j++)p[i+j]=Math.round(255+(h[j]-255)*a);p[i+3]=255}k.putImageData(d,0,0);return EMC[t.id]=m}
function emoPx(){}
const fr=(x,a,b,w=.5,h=.5)=>x.fillRect(a,b,w,h);
PFX={
coracao:(x,f,c)=>[0,9].forEach(o=>{const p=(f+o)%18;if(p>11)return;x.globalAlpha=1-p/12;x.fillStyle=c;const a=o?19:21,b=10-p*.7;fr(x,a,b,.5,.5);fr(x,a+1,b,.5,.5);fr(x,a,b+.5,1.5,.5);fr(x,a+.5,b+1,.5,.5)}),
rei:(x,f,c)=>[[3,1,0],[21,1,6],[12,12,3]].forEach(([a,b,o])=>{const p=(f+o)%12;if(p>4)return;x.globalAlpha=[.5,1,1,.6,.3][p];x.fillStyle=c;const r=p==1||p==2?1:.5;fr(x,a-r,b,r*2+.5,.5);fr(x,a,b-r,.5,r*2+.5)}),
diamante:(x,f,c)=>{const p=f%16;if(p<6){x.globalAlpha=1-p/6;x.fillStyle=c;for(let i=0;i<3;i++)fr(x,20+i*.5-p*.3,2+i*.5+p*.2)}},
creeper:(x,f,c)=>[0,7].forEach(o=>{const p=(f+o)%14;if(p>9)return;x.globalAlpha=(1-p/10)*.7;x.fillStyle=p<3?c:'#8f8f8f';const s=.5+p*.12;fr(x,1.5-p*.2,9-p*.6,s,s)}),
espada:(x,f,c)=>{const p=f%20;if(p<5){x.globalAlpha=1-p/5;x.fillStyle=c;for(let i=0;i<6;i++)fr(x,3+p*3+i,12-i*.4,.5,.5)}},
picareta:(x,f,c)=>[[6,0],[15,5],[10,10]].forEach(([a,o])=>{const p=(f+o)%12;if(p>6)return;x.globalAlpha=1-p/7;x.fillStyle=c;fr(x,a+p*.25,12+p*p*.04)}),
raio:(x,f,c)=>{if(f%7>2)return;x.globalAlpha=.9;x.fillStyle=c;let a=22,b=1+(f%3);for(let i=0;i<5;i++){fr(x,a,b);a+=i%2?.5:-.5;b+=.6}},
estrela:(x,f,c)=>[0,.5].forEach(o=>{const t=(f/40+o)%1,P=2*(20+10),d=t*P;let a,b;d<20?(a=2+d,b=1.5):d<30?(a=21.5,b=2+(d-20)):d<50?(a=21.5-(d-30),b=11.5):(a=2,b=11.5-(d-50));x.globalAlpha=.9;x.fillStyle=c;fr(x,a,b);x.globalAlpha=.4;fr(x,a-.5,b)})};
function paint(c){const t=CFG.tags.find(x=>x.id==c.dataset.t);if(!t)return;const W=48,H=28;if(c.width!=W){c.width=W;c.height=H}const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);
x.setTransform(2,0,0,2,0,0);x.drawImage(tagBase(t),2,2);if(t.e){x.setTransform(1,0,0,1,0,0);x.drawImage(emoImg(t),7,6);x.setTransform(2,0,0,2,0,0)}
if(t.fx=='shine'||t.fx=='both'){const ph=FR%26;if(ph<16){const pos=ph*2-6;x.globalCompositeOperation='source-atop';for(let y=0;y<10;y++){const xs=Math.round(pos-y*1.2)+2;x.fillStyle='rgba(255,255,255,.55)';x.fillRect(xs,y+2,2,1)}x.globalCompositeOperation='source-over'}}
PFX&&PFX[t.id]&&PFX[t.id](x,FR,t.c.p);x.globalAlpha=1;x.setTransform(1,0,0,1,0,0)}
CFG.tags.forEach(t=>t.fx=t.fx||'part');
/* links abrem sempre */
$('#list').addEventListener('click',e=>{const a=e.target.closest('a[href^="http"]');if(a){e.preventDefault();e.stopPropagation();window.open(a.href,'_blank','noopener')}},true);
/* call: minimizar em card no topo */
function minCall(){const c=$('#call');c.classList.add('out');clearTimeout(window._mt);window._mt=setTimeout(()=>{c.hidden=true;c.classList.remove('out')},180);let m=$('#mini');if(!m){m=document.createElement('button');m.id='mini';m.onclick=openCall;document.body.append(m)}miniUp()}
function openCall(){clearTimeout(window._mt);$('#call').classList.remove('out');$('#mini')&&$('#mini').remove();$('#call').hidden=false}
function miniUp(){const m=$('#mini');if(!m)return;if(!INCALL)return m.remove();m.innerHTML=`<i class="pd"></i>${ic(CM=='p'?'radar':'phone',16)}<b>${CM=='p'?'Proximidade':'Call'}</b><span>${$('#ct')?$('#ct').textContent:''} · ${parts().length} na call</span><span class="mu">Voltar</span>`}
document.addEventListener('click',e=>{if(e.target.closest('#cmin'))minCall()});
/* gravação: a barra vira barra de áudio */
(function(){const b=$('#bar'),s=$('#side'),v=document.createElement('div');v.id='recv';
const sv=p=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`,PA=sv('<path d="M9 6v12M15 6v12"/>'),PL=sv('<path d="M8 5.500v13l10-6.500z"/>');
v.innerHTML=`<button type="button" id="rdel" aria-label="Descartar áudio" title="Descartar">${sv('<path d="M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13"/>')}</button><i></i><b id="rect">0:00</b><span class="wv">${'<u></u>'.repeat(28)}</span><button type="button" id="rpau"></button>`;b.insertBefore(v,s);let iv,ms,last;
const pause=on=>{if(!R)return;try{if(on&&R.state=='recording')R.pause();else if(!on&&R.state=='paused'&&ms<25000)R.resume()}catch(e){}paint()};
const paint=()=>{const p=!!R&&R.state=='paused',x=$('#rpau');v.classList.toggle('pz',p);if(x.dataset.p!=String(p)){x.dataset.p=p;x.innerHTML=p?PL:PA;x.title=x.ariaLabel=p?'Continuar gravando':'Pausar'}const q=ms/1e3|0;$('#rect').textContent=(q/60|0)+':'+String(q%60).padStart(2,'0')};
$('#rpau').onclick=()=>pause(R&&R.state=='recording');$('#rdel').onclick=()=>{if(R){R._no=1;R.stop()}};
new MutationObserver(()=>{const on=s.classList.contains('rec');if(on==b.classList.contains('recm'))return;b.classList.toggle('recm',on);clearInterval(iv);if(on){ms=0;last=Date.now();s.innerHTML=sv('<path d="M4 12l16-8-6 16-2.500-6.500z"/>');s.title=s.ariaLabel='Enviar áudio';paint();iv=setInterval(()=>{const n=Date.now();if(R&&R.state=='recording')ms+=n-last;last=n;if(ms>=25000)pause(true);paint()},200)}}).observe(s,{attributes:true,attributeFilter:['class']})})();
{const q=document.querySelector('#splash svg');q&&(q.outerHTML=logo(44))}

/* @@JS_V9 — tags em imagem com brilho e partícula, pack de emojis SVG, painel de emojis, PC */
const PACK=J('cfg-pack');
function pk(h,raw){const only=raw&&/^(\s*:r\d{1,3}:\s*)+$/.test(raw);h=h.replace(/:r(\d{1,3}):/g,(a,n)=>PACK[n]?`<span class="pe">${PACK[n]}</span>`:a);return only?`<span class="pbig">${h}</span>`:h}
var TI={};const dot=(x,a,b,s=2)=>x.fillRect(Math.round(a),Math.round(b),s,s);
const PK={rise:(x,f,w,h,P)=>[.25,.55,.85].forEach((q,i)=>{const p=(f+i*5)%15;x.globalAlpha=1-p/15;dot(x,P+w*q,P-p*.6+2)}),
twinkle:(x,f,w,h,P)=>[[P,P],[P+w,P+h],[P+w*.6,P]].forEach(([a,b],i)=>{const p=(f+i*4)%12;if(p>4)return;x.globalAlpha=1-p/5;const r=p==1||p==2?3:1;x.fillRect(a-r,b,r*2+1,1);x.fillRect(a,b-r,1,r*2+1)}),
orbit:(x,f,w,h,P)=>[0,.5].forEach(o=>{const L=2*(w+h),d=((f/50+o)%1)*L;let a,b;d<w?(a=d,b=0):d<w+h?(a=w,b=d-w):d<2*w+h?(a=2*w+h-d,b=h):(a=0,b=L-d);x.globalAlpha=1;dot(x,P+a-1,P+b-1,3)}),
glint:(x,f,w,h,P)=>{const p=f%18;if(p<6){x.globalAlpha=1-p/6;for(let i=0;i<4;i++)dot(x,P+w-10+i*2-p,P-2+i*2,1)}},
smoke:(x,f,w,h,P)=>[0,6].forEach(o=>{const p=(f+o)%12;x.globalAlpha=(1-p/12)*.7;dot(x,P-2-p*.3,P+h-4-p*1.4,2+p/4)}),
fall:(x,f,w,h,P)=>[.3,.6,.9].forEach((q,i)=>{const p=(f+i*4)%10;x.globalAlpha=1-p/10;dot(x,P+w*q,P+h+p*p*.08)}),
spark:(x,f,w,h,P)=>{if(f%6>2)return;x.globalAlpha=1;let a=P+w-6,b=P-4;for(let i=0;i<5;i++){dot(x,a,b,1);a+=i%2?2:-2;b+=2}}};
function paint(c){const t=CFG.tags.find(x=>x.id==c.dataset.t);if(!t||!t.img)return;let im=TI[t.id];if(!im){im=TI[t.id]=new Image();im.onload=()=>document.querySelectorAll(`canvas[data-t="${t.id}"]`).forEach(paint);im.src=t.img}
const P=6,w=t.w,h=24,W=w+P*2,H=h+P*2;if(c.width!=W){c.width=W;c.height=H}const x=c.getContext('2d');x.clearRect(0,0,W,H);if(!im.complete||!im.naturalWidth)return;
/* leve: os 15 quadros do brilho viram imagem uma vez só e depois são apenas copiados */
const ph=FR%32,k=ph<14?ph:14,F=im._f||(im._f=[]);let q=F[k];if(!q){q=F[k]=document.createElement('canvas');q.width=W;q.height=H;const y=q.getContext('2d');y.drawImage(im,P,P);
if(k<14){const p=k/14*(w+30)-15+P;y.globalCompositeOperation='source-atop';y.fillStyle='rgba(255,255,255,.38)';y.beginPath();y.moveTo(p,P);y.lineTo(p+9,P);y.lineTo(p+1,P+h);y.lineTo(p-8,P+h);y.fill()}}x.drawImage(q,0,0);
x.fillStyle=t.p;(PK[t.k]||PK.rise)(x,FR,w,h,P);x.globalAlpha=1}
if(S.p&&S.p.tags)S.p.tags=S.p.tags.filter(t=>CFG.tags.some(x=>x.id==t));
/* painel de emojis abaixo da barra */
function emojiPicker(){const A=$('#app');let p=$('#epn');if(p){p.remove();A.classList.remove('emo-on');return $('#inp').focus()}if(matchMedia('(pointer:coarse)').matches)$('#inp').blur();A.classList.add('emo-on');
p=document.createElement('div');p.id='epn';p.addEventListener('mousedown',e=>{if(e.target.closest('button'))e.preventDefault()});const tb=document.createElement('div');tb.className='et';const g=document.createElement('div');g.className='eg';
const ins=v=>cedIns(v);
const tabs=[['<span class="pti">'+PACK[0]+'</span>',()=>PACK.map((v,n)=>[v,':r'+n+':'])],...EGRP.map((e,k)=>[ic(e[0],20),()=>(k?emoSets()[k-1]:(Guarda.ler(EK,[]).length?Guarda.ler(EK,[]):CFG.ui.emojis)).map(v=>[v,v])])];
const show=k=>{tb.querySelectorAll('button').forEach((b,j)=>b.classList.toggle('on',j==k));g.innerHTML='';tabs[k][1]().forEach(([h,v])=>{const b=document.createElement('button');b.innerHTML=h;b.onclick=()=>{ins(v);if(v[0]!=':'){let r=[];try{r=JSON.parse(localStorage.getItem(EK))||[]}catch(e){}Guarda.gravar(EK,JSON.stringify([v,...r.filter(x=>x!=v)].slice(0,32)))}};g.append(b)});g.scrollTop=0};
tabs.forEach((t,k)=>{const b=document.createElement('button');b.innerHTML=t[0];b.onclick=()=>show(k);tb.append(b)});p.append(tb,g);A.append(p);show(0);window.somTab&&somTab(tb,g);$('#list').scrollTop=1e9}
/* painel de emojis fica aberto enquanto você digita (só fecha no botão do emoji) */
/* PC: responder e reagir passando o mouse */
new MutationObserver(r=>r.forEach(x=>x.addedNodes.forEach(n=>{if(!n.classList||!n.classList.contains('row'))return;const m=S.m.find(y=>y.id==n.dataset.id);if(!m)return;const h=document.createElement('div');h.className='hv';
['👍','❤️','😂'].forEach(e=>{const b=document.createElement('button');b.textContent=e;b.onclick=()=>react(m,e);h.append(b)});const b=document.createElement('button');b.innerHTML=ic('reply',18);b.title='Responder';b.onclick=()=>{setReply(m);$('#inp').focus()};h.append(b);n.append(h)}))).observe($('#list'),{childList:true});

