// pódio e nomes
import * as THREE from 'three';
export function criarPodio(){
 const raiz=el('position:fixed;inset:0;z-index:8;display:none;pointer-events:none;text-align:center;font-family:Teko,system-ui,sans-serif;background:radial-gradient(ellipse at center,transparent 35%,#000c)');
 const tela=document.createElement('canvas');tela.style.cssText='position:absolute;inset:0;width:100%;height:100%';raiz.append(tela);
 const topo=el('position:absolute;left:0;right:0;top:7vh',raiz),tit=el('font-weight:700;font-size:min(17vw,24vh);line-height:1;letter-spacing:.06em;background:linear-gradient(#fff6c2,#ffd347 40%,#a86e08 60%,#ffe58a);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 4px 0 #4a2e00) drop-shadow(0 0 18px #ffb80088)',topo);
 el('height:3px;width:min(70vw,520px);margin:4px auto;background:linear-gradient(90deg,transparent,#ffd347,transparent)',topo);
 const sub=el('color:#ffe9a8;font-size:24px;text-shadow:0 2px 6px #000',topo),podio=el('position:absolute;left:0;right:0;bottom:8vh;display:flex;align-items:flex-end;justify-content:center;gap:8px',raiz);
 let ativo=false,parts=[],t0=0;
 function anima(t){if(!ativo)return;const g=tela.getContext('2d'),dt=Math.min(.05,(t-t0)/1000||0);t0=t;
  if(tela.width!==innerWidth||tela.height!==innerHeight){tela.width=innerWidth;tela.height=innerHeight}g.clearRect(0,0,tela.width,tela.height);
  for(const p of parts){p.y+=p.v*dt;p.a+=p.g*dt;if(p.y>1.05)p.y=-.05;g.save();g.translate(p.x*tela.width+Math.sin(p.a)*12,p.y*tela.height);g.rotate(p.a);g.fillStyle=p.c;g.globalAlpha=.85;g.beginPath();g.moveTo(0,-p.s);g.lineTo(p.s*.87,p.s*.5);g.lineTo(-p.s*.87,p.s*.5);g.fill();g.restore()}
  requestAnimationFrame(anima)}
 return{titulo(ganhou,texto,baixo){sub.textContent=texto;if(ativo)return;ativo=true;raiz.style.display='block';podio.replaceChildren();tit.textContent=ganhou?'VITÓRIA':'DERROTA';
   parts=Array.from({length:baixo?30:110},(_,i)=>({x:Math.random(),y:Math.random()-(ganhou?.6:.2),v:.06+Math.random()*.14,a:Math.random()*6,g:1+Math.random()*3,s:3+Math.random()*7,c:['#ffd347','#fff1b0','#c98a0c'][i%3]}));
   if(!baixo)tit.animate([{transform:'scale(2.6)',opacity:0},{transform:'scale(.92)',opacity:1,offset:.7},{transform:'none'}],{duration:700,easing:'ease-out'});requestAnimationFrame(anima)},
  mostra(rank){if(podio.childElementCount)return;
   for(const i of[1,0,2]){const r=rank[i];if(!r)continue;const b=el(`width:28vw;max-width:170px;height:${[24,18,14][i]}vh;background:linear-gradient(#2b2108ee,#0d0a02ee);border:2px solid ${['#ffd347','#d8dde3','#c9854f'][i]};border-bottom:0;border-radius:10px 10px 0 0;color:#ffe9a8;font-size:22px;line-height:1.1;padding-top:8px;white-space:pre-line;overflow:hidden`,podio);
    b.textContent=`${i+1}º\n${r[0]}\n${r[1]} abates`;b.animate([{transform:'translateY(100%)'},{transform:'none'}],{duration:600,delay:[400,150,0][i],fill:'backwards'})}},
  some(){if(!ativo)return;ativo=false;raiz.style.display='none'}}}
// nome sobre a cabeça: só aparece com linha de visão, para não denunciar quem está escondido
export function criarNomes(){
 const L=Array.from({length:8},()=>el('position:fixed;left:0;top:0;z-index:3;display:none;pointer-events:none;color:#fff;font:600 13px system-ui;text-shadow:0 1px 3px #000;white-space:nowrap'));
 const p=new THREE.Vector3(),d=new THREE.Vector3();
 return{esconde(){for(const e of L)e.style.display='none'},
  mostra(i,nome,e,cam,parede){p.set(e[0],e[1]+1.08,e[2]);d.copy(p).sub(cam.position);const n=d.length();
   if(e[4]<=0||n>16)return;p.project(cam);if(p.z>1||Math.abs(p.x)>1||Math.abs(p.y)>1)return;if(parede&&parede(cam.position,d.divideScalar(n),n)<n-.05)return;
   const l=L[i];l.textContent=nome;l.style.display='block';l.style.transform=`translate(${(p.x+1)*innerWidth/2}px,${(1-p.y)*innerHeight/2}px) translate(-50%,-100%)`}}}
function el(css,pai=document.body){const e=document.createElement('div');e.style.cssText=css;pai.append(e);return e}
