// fogo cartoon que fica 15 s no lugar da explosão
import * as THREE from 'three';
const TEMPO=15,cone=new THREE.ConeGeometry(1,1,7);cone.translate(0,.5,0);
const bola=new THREE.IcosahedronGeometry(1,0),disco=new THREE.CircleGeometry(.55,20);disco.rotateX(-Math.PI/2);
const mat=(color,opacity=1)=>new THREE.MeshBasicMaterial({color,opacity,transparent:opacity<1,depthWrite:opacity===1});
const M=[mat(0xe8300c),mat(0xff8a00),mat(0xffe13a)];
export function criarFogo(scene){
 const usos=Array.from({length:6},()=>{const g=new THREE.Group(),linguas=[],fumaca=[];
  const chamusco=new THREE.Mesh(disco,mat(0x0d0a09,.55));chamusco.position.y=.015;g.add(chamusco);
  for(let i=0;i<14;i++){const n=i<7?0:i<11?1:2,m=new THREE.Mesh(cone,M[n]),a=i*2.4,r=[.3,.18,.07][n]*(.5+Math.random()*.6);m.position.set(Math.cos(a)*r,0,Math.sin(a)*r);g.add(m);linguas.push({m,n,f:Math.random()*9})}
  for(let i=0;i<5;i++){const m=new THREE.Mesh(bola,mat(0x2a2624,.35));g.add(m);fumaca.push(m)}
  g.visible=false;scene.add(g);return{g,linguas,fumaca,t:TEMPO}});
 let prox=0;
 return{acender(x,y,z){const u=usos[prox++%usos.length];u.t=0;u.g.position.set(x,y,z);u.g.visible=true},
  limpar(){for(const u of usos)u.g.visible=false},
  passo(dt){for(const u of usos){if(!u.g.visible)continue;u.t+=dt;if(u.t>TEMPO){u.g.visible=false;continue}
   const k=Math.min(1,u.t*3)*Math.min(1,(TEMPO-u.t)/2.5);
   for(const{m,n,f}of u.linguas){const s=Math.sin(u.t*9+f),h=[.34,.28,.2][n]*(1+.35*s+.2*Math.sin(u.t*17+f*2))*k,l=[.11,.085,.055][n]*(1-.1*s)*k;m.scale.set(l+1e-4,h+1e-4,l+1e-4);m.rotation.z=Math.sin(u.t*5+f)*.16}
   u.fumaca.forEach((m,i)=>{const v=(u.t*.45+i/5)%1;m.position.set(Math.sin(i*2+u.t)*.08+v*.12,.3+v*.85,Math.cos(i*3+u.t)*.08);m.scale.setScalar(Math.max(1e-4,(.035+v*.085)*k*(1-v*v)))})}}}}
