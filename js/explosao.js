// explosão cartoon: bolas laranja com contorno preto, fumaça preta, anel e faíscas
import * as THREE from 'three';
const geo=new THREE.IcosahedronGeometry(1,1),aro=new THREE.TorusGeometry(1,.09,6,32);
const mat=(color,side=THREE.FrontSide)=>new THREE.MeshBasicMaterial({color,side});
const PRETO=mat(0x0d0a09),CONTORNO=mat(0x0d0a09,THREE.BackSide),LARANJA=mat(0xff7a00),AMARELO=mat(0xffd21f),BRASA=mat(0xe8430c);
const r=(a,b)=>a+Math.random()*(b-a);
export function criarExplosao(scene){
 const bola=cor=>{const m=new THREE.Mesh(geo,cor),b=new THREE.Mesh(geo,CONTORNO);b.scale.setScalar(1.13);m.add(b);return m};
 const fazer=()=>{const g=new THREE.Group(),p=[];
  const por=(cor,n,tipo,contorno=true)=>{for(let i=0;i<n;i++){const m=contorno?bola(cor):new THREE.Mesh(geo,cor);g.add(m);p.push({m,tipo,d:new THREE.Vector3(),tam:1,atraso:0})}};
  por(AMARELO,4,'miolo',false);por(LARANJA,7,'fogo');por(BRASA,5,'fogo');por(PRETO,9,'fumaca',false);por(LARANJA,8,'faisca',false);por(PRETO,8,'faisca',false);
  const anel=new THREE.Mesh(aro,LARANJA);anel.rotation.x=Math.PI/2;g.add(anel);g.visible=false;scene.add(g);return{g,p,anel,t:9}};
 const usos=Array.from({length:4},fazer);let prox=0;
 return{
  boom(pos,escala=1){const e=usos[prox++%usos.length];e.t=0;e.g.position.copy(pos);e.g.scale.setScalar(escala);e.g.visible=true;
   for(const q of e.p){q.d.set(r(-1,1),r(-.25,1),r(-1,1)).normalize();q.tam=q.tipo==='miolo'?r(.28,.42):q.tipo==='faisca'?r(.03,.07):r(.17,.34);q.atraso=q.tipo==='fumaca'?r(.12,.28):r(0,.06)}},
  passo(dt){for(const e of usos){if(!e.g.visible)continue;e.t+=dt;if(e.t>1.3){e.g.visible=false;continue}
   for(const q of e.p){const t=e.t-q.atraso;q.m.visible=t>0;if(t<=0)continue;let s,d;
    if(q.tipo==='faisca'){s=q.tam*Math.max(0,1-t/.7);d=t*4;q.m.position.copy(q.d).multiplyScalar(d);q.m.position.y-=t*t*3}
    else{const fumo=q.tipo==='fumaca',vida=fumo?1:q.tipo==='miolo'?.32:.55,k=Math.min(1,t/vida),infla=1-(1-Math.min(1,k*3))**3;
     s=q.tam*infla*(1+.18*Math.sin(k*9))*(k<.55?1:Math.max(0,(1-k)/.45));d=(q.tipo==='miolo'?.12:fumo?.55:.42)*infla;
     q.m.position.copy(q.d).multiplyScalar(d);if(fumo)q.m.position.y+=t*.7}
    q.m.scale.setScalar(Math.max(.001,s))}
   const k=e.t/.35;e.anel.visible=k<1;e.anel.scale.set(.2+k*1.4,.2+k*1.4,Math.max(.01,1-k))}}}}
// palavra de quadrinho na tela
export function grito(txt){const d=document.createElement('div');d.textContent=txt;
 d.style.cssText=`position:fixed;left:${r(40,60)}%;top:${r(24,34)}%;z-index:15;pointer-events:none;font:900 italic clamp(34px,8vw,76px) Impact,sans-serif;color:#ff8a00;-webkit-text-stroke:3px #0d0a09;text-shadow:5px 5px 0 #0d0a09`;
 document.body.append(d);const g=r(-14,14);d.animate([{transform:`translate(-50%,-50%) rotate(${g}deg) scale(.3)`},{transform:`translate(-50%,-50%) rotate(${g}deg) scale(1.15)`,offset:.2},{transform:`translate(-50%,-80%) rotate(${g}deg) scale(1)`,opacity:0}],{duration:850,easing:'ease-out'}).onfinish=()=>d.remove()}
