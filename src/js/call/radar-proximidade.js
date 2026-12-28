/* @@JS_RADAR — radar da call por proximidade + volume de cada pessoa. Só lê o que o MineHost já manda (PX); não mexe no cálculo. */
(()=>{
const KV='rs_pxvol',ld=()=>{try{return JSON.parse(localStorage.getItem(KV))||{}}catch(e){return{}}};
const VOL=ld(),low=n=>String(n||'').toLowerCase();
window.PXVOL={get:n=>{const v=VOL[low(n)];return typeof v=='number'?v:1},set:(n,v)=>{VOL[low(n)]=v;try{localStorage.setItem(KV,JSON.stringify(VOL))}catch(e){}}};
const btn=document.createElement('button');btn.id='pxr';btn.className='btn';btn.hidden=true;btn.type='button';
btn.style.cssText='position:fixed;left:12px;top:calc(12px + env(safe-area-inset-top,0px));z-index:64;padding:8px 12px;display:flex;gap:6px;align-items:center';
btn.innerHTML=ic('radar',18)+'<span>Radar</span>';document.body.append(btn);
setInterval(()=>{try{btn.hidden=!(CM=='p'&&INCALL)}catch(e){}},700);
let tm=0,sig='';
const near=()=>{const o=[];try{const me=PX&&PX.players&&pxk(PX.players,PN);if(!me)return{me:null,list:o};for(const k in PX.mix||{}){if(k.startsWith(me+'>')&&PX.mix[k])o.push({n:k.slice(me.length+1),m:PX.mix[k]})}o.sort((a,b)=>a.m.d-b.m.d);return{me,list:o}}catch(e){return{me:null,list:o}}};
function draw(){
 const w=document.getElementById('pxrd'),sh=document.getElementById('sheet');if(!w||!sh||sh.hidden){clearInterval(tm);tm=0;return}
 const c=w.querySelector('#pxc'),x=c.getContext('2d'),W=c.width,cx=W/2,rad=cx-26,css=getComputedStyle(document.documentElement),tx=(css.getPropertyValue('--tx')||'#888').trim(),bd=(css.getPropertyValue('--bd')||'#888').trim(),AZ='#1f6bff';
 const {me,list}=near(),R=(PX&&PX.voice)||48,tot=PX&&PX.players?Object.keys(PX.players).length-1:0;
 x.clearRect(0,0,W,W);x.lineWidth=2;x.strokeStyle=bd;x.fillStyle=tx;x.textAlign='center';x.font='600 20px system-ui,sans-serif';
 [1/3,2/3,1].forEach(f=>{x.beginPath();x.arc(cx,cx,rad*f,0,7);x.stroke()});
 x.globalAlpha=.55;x.fillText(Math.round(R)+' m',cx,cx-rad+20);x.globalAlpha=1;
 x.fillStyle=AZ;x.beginPath();x.moveTo(cx,cx-16);x.lineTo(cx+10,cx+8);x.lineTo(cx-10,cx+8);x.closePath();x.fill();
 for(const p of list){const m=p.m,f=Math.min(1,(m.d||0)/R),a=(m.a||0)*Math.PI/180,px=cx+rad*f*Math.sin(a),py=cx-rad*f*Math.cos(a),mu=PXVOL.get(p.n)==0;
  x.globalAlpha=mu?.3:.4+.6*(m.v||0);x.fillStyle=mu?tx:AZ;x.beginPath();x.arc(px,py,13,0,7);x.fill();
  x.globalAlpha=1;x.fillStyle=tx;x.font='600 18px system-ui,sans-serif';x.fillText(p.n.slice(0,10),px,Math.min(W-6,py+34))}
 const s=w.querySelector('#pxs');s.textContent=!PX?'Aguardando o servidor…':!me?'Seu nick não está no jogo':list.length+' perto de você'+(tot>list.length?' · '+(tot-list.length)+' fora do alcance':'');
 const g=list.map(p=>p.n).join('|'),box=w.querySelector('#pxl');
 if(g!==sig){sig=g;box.innerHTML='';for(const p of list){const r=document.createElement('div');r.style.cssText='display:flex;align-items:center;gap:10px;padding:8px 0';
  const pct=Math.round(PXVOL.get(p.n)*100);
  r.innerHTML=`<span style="flex:1;min-width:0"><b>${esc(p.n)}</b><small class="mu" data-d="${esc(p.n)}" style="display:block"></small></span><input type="range" min="0" max="200" step="5" value="${pct}" style="flex:1.3"><span data-p style="width:44px;text-align:right">${pct}%</span>`;
  const inp=r.querySelector('input'),lb=r.querySelector('[data-p]');inp.oninput=()=>{PXVOL.set(p.n,inp.value/100);lb.textContent=inp.value+'%'};box.append(r)}
  if(!list.length)box.innerHTML='<small class="mu">Ninguém por perto agora. Quem chegar no alcance aparece aqui.</small>'}
 for(const p of list){const e=box.querySelector('[data-d="'+(window.CSS&&CSS.escape?CSS.escape(p.n):p.n)+'"]');if(e)e.textContent=p.m.d<2?'do seu lado':Math.round(p.m.d)+' m · volume '+Math.round(p.m.v*100)+'%'}
}
btn.onclick=()=>{const w=document.createElement('div');w.id='pxrd';w.innerHTML='<canvas id="pxc" width="520" height="520" style="width:min(280px,100%);aspect-ratio:1;display:block;margin:0 auto"></canvas><small class="mu" id="pxs" style="display:block;text-align:center;margin:8px 0"></small><div id="pxl"></div>';sig='\u0000';sheet('Radar de proximidade',w);clearInterval(tm);tm=setInterval(draw,120);draw()};
})();
