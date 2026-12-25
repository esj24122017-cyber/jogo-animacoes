import * as THREE from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
const N=8,fotos=[];
const virar=t=>{t.repeat.y=-1;t.offset.y=1};
// fotos dos personagens em 8 ângulos, refeitas a cada carregamento (modelo novo = foto nova)
export const impostores={
 gerar(R,avatares){const cena=new THREE.Scene(),cam=new THREE.OrthographicCamera(-.38,.38,1.03,-.05,.1,10),cor=R.getClearColor(new THREE.Color()),alfa=R.getClearAlpha();
  const sol=new THREE.DirectionalLight(0xffe2b8,1.3);sol.position.set(3,5,2);cena.add(new THREE.HemisphereLight(0xdfeaff,0x6a5a48,1.5),sol);R.setClearColor(0,0);
  avatares.forEach((a,c)=>{const pai=a.g.parent;cena.add(a.g);a.g.visible=true;a.anima(.01,1,false,0,0);fotos[c]=[];
   for(let i=0;i<N;i++){const t=i/N*Math.PI*2,rt=new THREE.RenderTarget(128,192);cam.position.set(Math.sin(t)*3,0,Math.cos(t)*3);cam.lookAt(0,0,0);R.setRenderTarget(rt);R.render(cena,cam);virar(rt.texture);
    fotos[c][i]=new THREE.SpriteMaterial({map:rt.texture,alphaTest:.5,transparent:false})}
   sombras[c]=[];const ry=a.g.rotation.y;
   for(let i=0;i<N;i++){a.g.rotation.y=i/N*Math.PI*2;const rt=new THREE.RenderTarget(128,128);R.setRenderTarget(rt);R.render(cena,olhoSol);virar(rt.texture);
    sombras[c][i]=new THREE.MeshBasicMaterial({map:rt.texture,color:0,transparent:true,opacity:.45,alphaTest:.05,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2})}
   a.g.rotation.y=ry;pai.add(a.g);a.g.visible=false});
  R.setRenderTarget(null);R.setClearColor(cor,alfa)},
 sprite(cena){const s=new THREE.Sprite();s.center.set(.5,.05/1.08);s.scale.set(.76,1.08,1);s.visible=false;cena.add(s);return s},
 mostrar(s,c,e,olho){if(!fotos[c])return;const t=Math.atan2(olho.x-e[0],olho.z-e[2])-e[3];s.material=fotos[c][((Math.round(t/(Math.PI*2)*N)%N)+N)%N];s.position.set(e[0],e[1],e[2]);s.visible=true}};
// sombra: silhueta vista do sol, calculada uma vez e deitada no chão (mesmo SOL_DIR do bake)
const SOL=new THREE.Vector3(.54,.73,.42).normalize(),H=.62,sombras=[];
const olhoSol=new THREE.OrthographicCamera(-H,H,H,-H,.1,10);olhoSol.position.copy(SOL).multiplyScalar(3);olhoSol.position.y+=.45;olhoSol.lookAt(0,.45,0);olhoSol.updateMatrixWorld();
const chao=new THREE.PlaneGeometry(1,1);{const p=chao.attributes.position,uv=chao.attributes.uv,r=new THREE.Vector3().setFromMatrixColumn(olhoSol.matrixWorld,0),u=new THREE.Vector3().setFromMatrixColumn(olhoSol.matrixWorld,1),v=new THREE.Vector3();
 for(let i=0;i<4;i++){v.set(0,.45,0).addScaledVector(r,(uv.getX(i)*2-1)*H).addScaledVector(u,(uv.getY(i)*2-1)*H);v.addScaledVector(SOL,-v.y/SOL.y);p.setXYZ(i,v.x,.02,v.z)}chao.computeBoundingSphere()}
export const sombra=cena=>{const m=new THREE.Mesh(chao);m.visible=false;cena.add(m);return m};
export function porSombra(m,c,e){if(!sombras[c])return;m.material=sombras[c][((Math.round(e[3]/(Math.PI*2)*N)%N)+N)%N];m.position.set(e[0],e[1],e[2]);m.visible=true}
// braços do personagem escolhido seguindo as mãos da animação da arma
const RE={b:[/L_UpperArm|arm_upper_L_\d/i,/R_UpperArm|arm_upper_R_\d/i],a:[/L_Forearm|arm_lower_L_\d/i,/R_Forearm|arm_lower_R_\d/i],m:[/L_Hand|^hand_L/i,/R_Hand|^hand_R/i]};
const acha=(c,re)=>{let r;c.traverse(o=>{if(!r&&o.isBone&&re.test(o.name))r=o});return r};
const V=()=>new THREE.Vector3(),Q=()=>new THREE.Quaternion();
function mirar(o,f,dir){o.updateWorldMatrix(true,false);const a=o.getWorldPosition(V()),b=f.getWorldPosition(V()),r=Q().setFromUnitVectors(b.sub(a).normalize(),dir.normalize()),w=o.getWorldQuaternion(Q());o.quaternion.copy(o.parent.getWorldQuaternion(Q()).invert().multiply(r.multiply(w)))}
function ik(b,a,m,alvo,polo){b.updateWorldMatrix(true,false);const S=b.getWorldPosition(V()),E=a.getWorldPosition(V()),x=S.distanceTo(E),y=E.distanceTo(m.getWorldPosition(V()));
 const dir=alvo.clone().sub(S),d=Math.max(Math.abs(x-y)+1e-4,Math.min(x+y-1e-4,dir.length()));dir.normalize();const k=(x*x-y*y+d*d)/(2*d),p=polo.addScaledVector(dir,-polo.dot(dir)).normalize();
 const cot=S.clone().addScaledVector(dir,k).addScaledVector(p,Math.sqrt(Math.max(0,x*x-k*k)));mirar(b,a,cot.clone().sub(S));mirar(a,m,S.addScaledVector(dir,d).sub(cot))}
// copia o personagem deixando só os triângulos cujo osso principal passa no filtro
function recortar(molde,quer){const m=clone(molde);m.updateMatrixWorld(true);
 m.traverse(o=>{if(!o.isMesh)return;if(!o.isSkinnedMesh){o.visible=false;return}
  const g=o.geometry,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,I=g.index,n=I?I.count:g.attributes.position.count,fica=[];
  const ok=j=>{let k=0;for(let c=1;c<4;c++)if(sw.getComponent(j,c)>sw.getComponent(j,k))k=c;return quer(o.skeleton.bones[si.getComponent(j,k)].name)};
  for(let i=0;i<n;i+=3){const t=[0,1,2].map(k=>I?I.getX(i+k):i+k);if(t.every(ok))fica.push(...t)}
  const c=new THREE.BufferGeometry();for(const k in g.attributes)c.setAttribute(k,g.attributes[k]);c.setIndex(fica);o.geometry=c;o.visible=fica.length>0;o.frustumCulled=false});
 return m}
const BRACO=/upperarm|forearm|hand|thumb|palm|f_middle|finger|arm_upper|arm_lower|ulna|wrist/i;
const frente=(m,o)=>{if(o&&o.getWorldPosition(V()).x>0){m.rotation.y=Math.PI;m.updateMatrixWorld(true)}};
// corpo do próprio jogador (sem cabeça e sem braços), visto ao olhar para baixo
export function corpo(molde){
 const m=recortar(molde,n=>!BRACO.test(n)&&!/head|neck|eye|jaw/i.test(n));frente(m,acha(m,RE.b[0]));
 const g=new THREE.Group();g.add(m);g.scale.setScalar(.5);g.visible=false;g.updateMatrixWorld(true);
 const c=[/L_Thigh|leg_upper_L/i,/R_Thigh|leg_upper_R/i].map(r=>acha(m,r)).filter(Boolean).map(o=>[o,o.quaternion.clone(),V().set(1,0,0).applyQuaternion(o.parent.getWorldQuaternion(Q()).invert())]);
 return{g,andar:(w,f)=>c.forEach(([o,q,e],i)=>o.quaternion.setFromAxisAngle(e,Math.sin(w+i*Math.PI)*.5*f).multiply(q))}}
// cadeias da mão destes personagens: polegar (thumb) e os outros dedos juntos (palm -> f_middle)
const cadeia=(h,re)=>{const c=[];let o=h.children.find(x=>x.isBone&&re.test(x.name));while(o){c.push(o);o=o.children.find(x=>x.isBone)}return c};
const base_=(x,y)=>{x.normalize();y.addScaledVector(x,-y.dot(x)).normalize();return Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,V().crossVectors(x,y)))};
const vec=a=>V().fromArray(a);
// pulso (relativo à arma), direção dos dedos, lado do polegar e lado da palma: [esquerda, direita]
const PEGA=[{pos:[-.065,-.055,.05],x:[.7,.25,-.65],y:[-.3,.2,-.9],n:[.3,.95,0]},{pos:[.042,-.015,.075],x:[-.35,-.05,-.93],y:[-.1,1,0],n:[-1,0,0]}];
// braços do personagem do jogador, posados uma vez em cada arma; animar depois quase não custa nada
export function bracos(molde){
 const m=recortar(molde,n=>BRACO.test(n)),O={};for(const k in RE)O[k]=RE[k].map(r=>acha(m,r));
 if([...O.b,...O.a,...O.m].some(o=>!o))return null;
 frente(m,O.b[0]);m.position.set(0,-1.52,.02);
 const todos=[];for(const o of O.b)o.traverse(b=>{if(b.isBone)todos.push(b)});
 const salvar=()=>todos.map(b=>[b.quaternion.clone(),b.position.clone(),b.scale.clone()]),por=s=>todos.forEach((b,i)=>{b.quaternion.copy(s[i][0]);b.position.copy(s[i][1]);b.scale.copy(s[i][2])});
 const rest=salvar(),poses=new Map();
 const posar=A=>{m.removeFromParent();por(rest);m.updateMatrixWorld(true);
  O.m.forEach((mao,i)=>{const b=O.b[i],a=O.a[i],P=PEGA[i],alvo=(i?A.grip:A.apoio).clone().add(vec(P.pos));
   // se o braço não alcança a arma, o ombro avança
   b.updateWorldMatrix(true,false);const S=b.getWorldPosition(V()),E=a.getWorldPosition(V()),max=(S.distanceTo(E)+E.distanceTo(mao.getWorldPosition(V())))*.96,sobra=S.distanceTo(alvo)-max;
   if(sobra>0){S.lerp(alvo,sobra/(sobra+max));b.position.copy(b.parent.worldToLocal(S))}
   mao.scale.setScalar(1.15);ik(b,a,mao,alvo,V().set(i?.7:-.7,-1,.2));
   const pol=cadeia(mao,/thumb/i),ded=cadeia(mao,/palm|middle/i);if(pol.length<2||ded.length<2)return;
   mao.updateWorldMatrix(true,true);
   const w=o=>o.getWorldPosition(V()),atual=base_(w(ded[1]).sub(w(mao)),w(pol[1]).sub(w(ded[1])));
   const x=vec(P.x).normalize(),y=vec(P.y),n=vec(P.n);n.addScaledVector(x,-n.dot(x)).normalize();
   const r=base_(x.clone(),y.clone()).multiply(atual.invert()).multiply(mao.getWorldQuaternion(Q()));
   mao.quaternion.copy(mao.parent.getWorldQuaternion(Q()).invert().multiply(r));
   // dedos fechando em volta da arma
   const dobra=(c,k,dir)=>c[k+1]&&mirar(c[k],c[k+1],dir),mix=(a,b,c)=>x.clone().multiplyScalar(a).addScaledVector(y,b).addScaledVector(n,c);
   dobra(ded,0,mix(.97,0,.25));dobra(ded,1,mix(.3,0,.95));dobra(pol,0,mix(.6,.55,.45));dobra(pol,1,mix(.85,0,.5))});
  // direções "para baixo" e "para trás" no espaço do ombro esquerdo (recarga)
  const b=O.b[0];b.parent.updateWorldMatrix(true,false);const S=b.getWorldPosition(V()),z=b.parent.worldToLocal(S.clone());
  return{s:salvar(),p:b.position.clone(),baixo:b.parent.worldToLocal(S.clone().add(V().set(0,-1,0))).sub(z),tras:b.parent.worldToLocal(S.clone().add(V().set(0,0,1))).sub(z)}};
 return(A,recarga=0)=>{
  let p=poses.get(A.vm.id);if(!p)poses.set(A.vm.id,p=posar(A));
  if(A.braco!==m||m.parent!==A.vm){A.braco?.removeFromParent();A.vm.add(m);A.braco=m;m.userData.arma=null}
  if(m.userData.arma!==A.vm.id){por(p.s);m.userData.arma=A.vm.id}
  O.b[0].position.copy(p.p).addScaledVector(p.baixo,recarga*.2).addScaledVector(p.tras,recarga*.08)}}
// movimento da arma e dos braços na 1ª pessoa: troca, coice e recarga, tudo por cálculo (sem piscar)
const passo=(a,b,x)=>THREE.MathUtils.smoothstep(x,a,b);
export function animarVm(A,dt,rl){
 A.tf+=dt;A.sobe=Math.max(0,A.sobe-dt*4);
 const t=rl??0,alvo=rl===null?0:passo(0,.18,t)*(1-passo(.78,1,t));A.e+=(alvo-A.e)*Math.min(1,dt*20);
 const m=A.m,c=A.tf<1?Math.min(1,A.tf*45)*Math.exp(-A.tf*m.d):0,s=A.sobe*A.sobe,f=m.f&&rl===null?Math.sin(passo(.3,1.2,A.tf)*Math.PI):0;
 A.vm.position.set(0,-.05*m.q*A.e-.16*s-.025*f,m.z*c+.02*f);
 A.vm.rotation.x+=c*m.x+A.e*m.rx-s*.5;A.vm.rotation.y=A.e*m.ry;A.vm.rotation.z=A.e*m.rz+f*.35;
 return rl===null?0:passo(.2,.45,t)*(1-passo(.55,.78,t))}
