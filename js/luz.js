// iluminação: oclusão de cantos (AO), sol e céu calculados do mapa, luz que segue o jogador
import * as THREE from 'three';
import {texture,uniform,positionWorld,cameraPosition,vec2,vec3,vec4,float,floor,fract,mix,dot,cross,normalize,length,smoothstep,sin,abs,sign,max,dFdx,dFdy,uv,attribute} from 'three/tsl';
export const SOL=new THREE.Vector3(.54,.73,.42).normalize(); // mesma posição do sol no céu
const forcaAO=uniform(1),forcaSegue=uniform(1),pronto=uniform(0),lampada=uniform(new THREE.Vector3()),acesa=uniform(0),viva=uniform(0),foco=uniform(new THREE.Vector3()),tempo=uniform(0);
export function criarLuz(scene,sol,sombrasVivas,movel,seguro){
 const desligada=seguro||location.search.includes('semluz');
 const cel=movel?.4:.25,min=[-30,-2,-30],nx=Math.round(60/cel),ny=Math.round(11/cel),nz=nx,cols=Math.ceil(Math.sqrt(ny)),larg=cols*nx,alt=Math.ceil(ny/cols)*nz;
 const dados=new Uint8Array(larg*alt*4).fill(255),atlas=new THREE.DataTexture(dados,larg,alt);
 atlas.magFilter=atlas.minFilter=THREE.LinearFilter;atlas.generateMipmaps=false;atlas.needsUpdate=true;
 viva.value=+sombrasVivas;
 function fator(){
  // normal da face calculada no pixel, sempre virada para a câmera
  const c=normalize(cross(dFdx(positionWorld),dFdy(positionWorld))),n=c.mul(sign(dot(c,cameraPosition.sub(positionWorld))));
  const g=positionWorld.add(n.mul(cel*1.6)).sub(vec3(...min)).div(cel);
  const k=g.y.sub(.5).clamp(0,ny-1),k0=floor(k);
  const fatia=s=>texture(atlas,vec2(s.mod(cols).mul(nx).add(g.x.clamp(.5,nx-.5)).div(larg),floor(s.div(cols)).mul(nz).add(g.z.clamp(.5,nz-.5)).div(alt))).rgb;
  const v=mix(fatia(k0),fatia(k0.add(1).min(ny-1)),fract(k));
  const ao=mix(float(1),v.x.mul(.5).add(.5),forcaAO.mul(pronto));
  const frente=max(dot(n,vec3(SOL.x,SOL.y,SOL.z)),0);
  // sombra fria e sol quente; longe do jogador (fora do mapa de sombras) vale a sombra calculada
  const longe=smoothstep(10,14,length(positionWorld.sub(foco)));
  let banho=mix(vec3(.84,.9,1.04),vec3(1.06,1.04,1),v.z).add(vec3(.3,.19,.05).mul(v.y.mul(frente)).mul(mix(float(1),float(.3),viva)));
  banho=banho.mul(mix(float(1),v.y.mul(.3).add(.7),longe.mul(viva)));
  banho=mix(vec3(1),banho,pronto).mul(ao);
  // luz que segue: poça quente no chão e nas paredes próximas, mais forte na sombra
  const d=lampada.sub(positionWorld),cai=float(1).sub(length(d).div(4.2)).clamp(0,1),face=dot(n,normalize(d)).mul(.7).add(.3).clamp(0,1);
  const segue=vec3(1.1,.76,.42).mul(cai.mul(cai)).mul(face).mul(float(1.5).sub(v.z.mul(pronto).mul(.8))).mul(forcaSegue).mul(acesa);
  return banho.add(segue.mul(ao.mul(.5).add(.5)))}
 let luzMapa=null;
 // controles na pausa
 const painel=document.querySelector('.painel.op');
 for(const[chave,nome,u]of[['lz-ao','Sombra nos cantos (AO)',forcaAO],['lz-segue','Luz que segue',forcaSegue]]){
  try{const s=localStorage.getItem(chave);if(s!==null)u.value=+s}catch{}
  painel?.insertAdjacentHTML('beforeend',`<label>${nome}<input id="${chave}" type="range" min="0" max="1.8" step=".1" value="${u.value}"></label>`);
  const e=document.getElementById(chave);if(e)e.oninput=()=>{u.value=+e.value;try{localStorage.setItem(chave,e.value)}catch{}}}
 // sombra do sol acompanha o jogador, presa à grade de pixels para não tremer
 const dir=new THREE.Vector3(0,1,0).cross(SOL).normalize(),cima=SOL.clone().cross(dir),alvo=new THREE.Vector3(),passo=28/(movel?1024:2048);
 scene.add(sol.target);sol.position.copy(SOL).multiplyScalar(22);
 if(sombrasVivas){const c=sol.shadow.camera;c.left=c.bottom=-14;c.right=c.top=14;c.near=1;c.far=50;c.updateProjectionMatrix();sol.shadow.normalBias=.02}
 return{
  cor:base=>desligada?base:vec4(base.rgb.mul(luzMapa??=fator()),base.a),
  assar(T,n){if(desligada)return;
   const w=new Worker(new URL('assa.js',import.meta.url));
   w.onmessage=({data})=>{dados.set(data.img);atlas.needsUpdate=true;pronto.value=1;w.terminate()};
   w.onerror=e=>{console.warn('iluminação calculada indisponível',e.message);e.preventDefault();w.terminate()};
   const copia=T.slice(0,n);w.postMessage({T:copia,min,dim:[nx,ny,nz],cel,sol:SOL.toArray(),cols,larg,alt},[copia.buffer])},
  passo(dt,t,x,y,z,ligada){tempo.value=t*.001%1000;
   acesa.value+=((ligada?1:0)-acesa.value)*Math.min(1,dt*5);
   lampada.value.set(x,y+.9,z);foco.value.set(x,y,z);
   const a=Math.round(foco.value.dot(dir)/passo)*passo,b=Math.round(foco.value.dot(cima)/passo)*passo,c=foco.value.dot(SOL);
   alvo.set(0,0,0).addScaledVector(dir,a).addScaledVector(cima,b).addScaledVector(SOL,c);
   sol.target.position.copy(alvo);sol.position.copy(alvo).addScaledVector(SOL,22)}}}
