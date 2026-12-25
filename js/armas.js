import {criarPernas} from './pernas.js';
import {ALTURA} from './config.js';
import * as THREE from 'three';
import {uniform,vec3,normalView,positionViewDirection,materialColor,dot,pow,float,normalize} from 'three/tsl';
export const solArma=uniform(1);
// brilho do sol no metal (apaga na sombra), contorno frio do céu e um leve preenchimento
const borda=pow(float(1).sub(dot(normalView,positionViewDirection).clamp(0,1)),3),foco=pow(dot(normalView,normalize(vec3(.4,.8,.45))).clamp(0,1),14);
const luzArma=vec3(1,.82,.55).mul(foco.mul(.4).add(borda.mul(.25))).mul(solArma).add(vec3(.35,.5,.8).mul(borda.mul(.2))).add(materialColor.rgb.mul(.07));
import {clone} from 'three/addons/utils/SkeletonUtils.js';
export const ARMAS=[
 {nome:'Pistola',voz:['tiro_pistola',1.1,3500,180],c:0,low:'MSR',mag:15,cool:.22,dano:34,rec:1.5,som:2600},
 {nome:'Saiga',voz:['tiro_saiga',.8,1600,90],c:1,low:'MG5',mag:8,cool:.4,dano:50,rec:2,som:1500},
 {nome:'Sniper',voz:['tiro_saiga',.6,5000,60],c:2,low:'SNIPER1',mag:5,cool:1.6,dano:100,rec:3.2,som:900},
 {nome:'M-Um',voz:['tiro_saiga',1.15,2800,130],c:1,low:'MG1',mag:30,cool:0.11,dano:22,rec:2,som:1500},
 {nome:'M-Dois',voz:['tiro_saiga',.95,2200,110],c:1,low:'MG2',mag:25,cool:0.14,dano:27,rec:2.1,som:1500},
 {nome:'Compacta',voz:['tiro_pistola',1.45,4500,220],c:1,low:'MG3',mag:35,cool:0.09,dano:19,rec:2.3,som:1500},
 {nome:'M-Quatro',voz:['tiro_saiga',.72,1900,80],c:1,low:'MG4',mag:20,cool:0.2,dano:36,rec:1.9,som:1500},
 {nome:'Lançador',voz:['tiro_longe',.7,700,70],raio:1,c:1,low:'GL1',mag:6,cool:0.8,dano:80,rec:3,som:1500},
 {nome:'RPG',voz:['tiro_longe',.45,1000,45],raio:1,c:2,low:'RPG',mag:1,cool:1.5,dano:100,rec:3.2,som:900}];
// [comprimento, posição do punho a partir da coronha, avanço]
const FORMA={MSR:[.24,.2],MG5:[.66,.36],SNIPER1:[.62,.36,.3],MG1:[.62,.38],MG2:[.72,.34],MG3:[.52,.36],MG4:[.66,.36],GL1:[.55,.25],RPG:[.8,.45,.22]};
// onde fica a mão direita na tela, por tipo de arma
const PUNHO=[[.09,-.19,-.36],[.11,-.2,-.3],[.11,-.2,-.28]];
// z: recuo, x: cano sobe, d: volta, k: coice da câmera, t: tempo para mirar, fov: aproximação, sp: abertura da mira
// q, rx, ry, rz: pose de recarga; f: ferrolho depois do tiro
const M=(z,x,d,k,t,fov,sp,q,rx,ry,rz,f=0)=>({z,x,d,k,t,fov,sp,q,rx,ry,rz,f});
export const JEITO=[
 M(.035,.12,18,.006,.14,18,4,.6,.45,0,.25),M(.075,.17,11,.016,.22,20,11,1,.15,.25,.55),M(.08,.15,7,.022,.55,25,3,1,.2,.1,.35,1),
 M(.028,.05,20,.005,.22,28,5,1,.2,.12,.5),M(.036,.065,18,.007,.24,30,5,1.1,.25,-.1,.55),M(.022,.04,24,.004,.16,20,7,.8,.35,.2,.3),
 M(.05,.1,14,.01,.26,32,4,1,.15,.15,.7),M(.07,.16,8,.018,.3,18,9,1.4,-.45,0,.15),M(.11,.1,6,.03,.4,22,8,2.4,-.6,.3,.2)];
let pacote;
export async function arma(gl,a){
 const fonte=(await(pacote??=gl.loadAsync('modelos/armas_mapa.glb'))).scene;fonte.updateMatrixWorld(true);
 let peca;fonte.traverse(o=>{if(!peca&&o.isMesh&&o.name.startsWith(a.low))peca=o});
 // cano para -Z e topo para +Y
 const geo=peca.geometry.clone().applyMatrix4(peca.matrixWorld).applyMatrix4(new THREE.Matrix4().makeRotationZ(-Math.PI/2)).applyMatrix4(new THREE.Matrix4().makeRotationY(Math.PI));geo.center();geo.computeBoundingBox();
 const d=geo.boundingBox.getSize(new THREE.Vector3()),[comp,punho,frente=0]=FORMA[a.low],k=comp/d.z;
 const grip=new THREE.Vector3().fromArray(PUNHO[a.c]),centro=new THREE.Vector3(0,.03+d.y*k*.18,-(.07+frente+comp*(.5-punho)));
 const apoio=grip.clone().add(a.c?new THREE.Vector3(-.03,.01,-Math.min(.28,comp*.42)):new THREE.Vector3(-.04,-.02,-.005));
 const m=new THREE.Mesh(geo,peca.material.clone());m.scale.setScalar(k);m.position.copy(grip).add(centro);m.frustumCulled=false;m.material.emissiveNode=luzArma;Object.assign(m.material,{name:'fuzil',metalness:0,roughness:.85});
 const vm=new THREE.Group(),cena=new THREE.Group();cena.add(m);vm.add(cena);
 return{vm,cena,grip,apoio,centro,c:a.c,m:JEITO[ARMAS.indexOf(a)],tf:9,e:0,sobe:0}}
// aponta o osso "o" (cujo filho é "f") na direção do ponto alvo, em coordenadas do mundo
const v=()=>new THREE.Vector3(),q=()=>new THREE.Quaternion();
function mirar(o,f,dir){o.updateWorldMatrix(true,true);const a=o.getWorldPosition(v()),b=f.getWorldPosition(v());
 const r=q().setFromUnitVectors(b.sub(a).normalize(),dir.clone().normalize()),w=o.getWorldQuaternion(q()),p=o.parent.getWorldQuaternion(q());
 o.quaternion.copy(p.invert().multiply(r.multiply(w)))}
const OSSOS={braco:[/L_UpperArm|arm_upper_L_\d/i,/R_UpperArm|arm_upper_R_\d/i],ante:[/L_Forearm|arm_lower_L_\d/i,/R_Forearm|arm_lower_R_\d/i],mao:[/L_Hand|^hand_L/i,/R_Hand|^hand_R/i],coxa:[/L_Thigh|leg_upper_L/i,/R_Thigh|leg_upper_R/i],canela:[/L_Calf|leg_lower_L/i,/R_Calf|leg_lower_R/i]};
const acha=(c,re)=>{let r;c.traverse(o=>{if(!r&&o.isBone&&re.test(o.name))r=o});return r};
export const MODELOS=['poe','finn','rey'];
export async function base(gl,n){const s=(await gl.loadAsync(`modelos/${n}.glb`)).scene;s.rotation.y=Math.PI;s.updateMatrixWorld(true);
 const b=new THREE.Box3().setFromObject(s,true),cab=acha(s,/head/i),k=cab?1.57/(cab.getWorldPosition(v()).y-b.min.y):1.75/(b.max.y-b.min.y),c=b.getCenter(v());
 s.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.material.metalness=0;o.material.roughness=.9}});
 const g=new THREE.Group();g.add(s);g.scale.setScalar(k);g.position.set(-c.x*k,-b.min.y*k,-c.z*k);const h=new THREE.Group();h.add(g);return h}
export const NOMES=['Poe','Finn','Rey'];
// onde a mão direita segura cada arma, no espaço do personagem (1,75 m, olhando para -Z)
const PEGADA=[[.06,1.37,-.4],[.13,1.23,-.24],[.13,1.25,-.22]];
// trajetória das mãos para os personagens em 3ª pessoa: [direita (relativa ao punho), esquerda]
export function maos(A){
 const L=A.c?[-.07,.03,-.3]:[-.07,-.01,-.02],P=Math.PI*2,sino=(t,a,b,c,d)=>THREE.MathUtils.smoothstep(t,a,b)*(1-THREE.MathUtils.smoothstep(t,c,d));
 const faz=(dur,n,fn)=>({dur,f:Array.from({length:n},(_,i)=>{const[r,l=[0,0,0]]=fn(i/(n-1));return[v().fromArray(r),v().fromArray(r).add(v().fromArray(L)).add(v().fromArray(l))]})});
 return{base:v(),
  parado:faz(2.4,13,t=>[[0,Math.sin(t*P)*.006,0]]),
  andar:faz(.8,17,t=>[[Math.sin(t*P)*.012,Math.abs(Math.sin(t*P))*.018-.009,0]]),
  fogo:faz(.22,9,t=>{const k=Math.sin(Math.min(1,t*2.5)*Math.PI/2)*(1-t);return[[0,k*.025,k*.07]]}),
  recarga:faz(1.5,31,t=>{const e=sino(t,0,.2,.8,1),m=sino(t,.2,.45,.55,.8);return[[0,-.07*e,.02*e],[0,-.24*m,.14*m]]})}}
// cinemática inversa de dois ossos: ombro -> cotovelo -> mão no alvo
function alcancar(braco,ante,mao,alvo,polo){
 braco.updateWorldMatrix(true,true);
 const S=braco.getWorldPosition(v()),E=ante.getWorldPosition(v()),H=mao.getWorldPosition(v()),a=S.distanceTo(E),b=E.distanceTo(H);
 const dir=alvo.clone().sub(S),d=Math.max(Math.abs(a-b)+.001,Math.min(a+b-.001,dir.length()));dir.normalize();
 const x=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(0,a*a-x*x)),p=polo.clone().addScaledVector(dir,-polo.dot(dir)).normalize();
 const cot=S.clone().addScaledVector(dir,x).addScaledVector(p,h);
 mirar(braco,ante,cot.clone().sub(S));mirar(ante,mao,S.addScaledVector(dir,d).sub(cot))}
// grava as animações dos braços (uma vez por personagem+arma); no jogo o custo é só o do mixer
function gravar(g,O,rest,w,M,centro){
 const bones=[...O.braco,...O.ante],clips={},grip=v().fromArray(PEGADA[ARMAS[w].c]);
 for(const k of['parado','andar','fogo','recarga']){const{dur,f}=M[k],T=[],Q=bones.map(()=>[]),G=[];
  f.forEach(([r,l],n)=>{T.push(dur*n/(f.length-1));bones.forEach((o,i)=>o.quaternion.copy(rest[i]));
   const tr=r.clone().sub(M.base).add(grip),tl=l.clone().sub(M.base).add(grip);
   [tl,tr].forEach((alvo,i)=>alcancar(O.braco[i],O.ante[i],O.mao[i],alvo,v().set(i?.7:-.7,-1,.2)));
   bones.forEach((o,i)=>o.quaternion.toArray(Q[i],n*4));
   tr.add(centro).sub(M.base).toArray(G,n*3)});
  clips[k]=new THREE.AnimationClip(k,dur,[...bones.map((o,i)=>new THREE.QuaternionKeyframeTrack(o.name+'.quaternion',T,Q[i])),new THREE.VectorKeyframeTrack('arma'+w+'.position',T,G)])}
 bones.forEach((o,i)=>o.quaternion.copy(rest[i]));return clips}
const cache=new Map(),bracos=new Map();
// mesma animação de braços em outra arma: só a posição da arma muda
function trocarArma(base,w,M,centro){const grip=v().fromArray(PEGADA[ARMAS[w].c]),out={};
 for(const[k,c]of Object.entries(base.clips)){const G=[];M[k].f.forEach(([r],n)=>r.clone().sub(M.base).add(grip).add(centro).sub(M.base).toArray(G,n*3));
  out[k]=new THREE.AnimationClip(k,c.duration,[...c.tracks.slice(0,-1),new THREE.VectorKeyframeTrack('arma'+w+'.position',c.tracks.at(-1).times,G)])}
 return out}
// cópia do personagem segurando as três armas, com braços animados e pernas que andam
export function personagem(molde,id,fuzis,dados,recargas){
 const g=new THREE.Group(),m=clone(molde);g.add(m);g.updateMatrixWorld(true);
 const O={};for(const k in OSSOS)O[k]=OSSOS[k].map(re=>acha(m,re));
 // frente: o personagem deve olhar para -Z (braço esquerdo em -X)
 if(O.braco[0]&&O.braco[0].getWorldPosition(v()).x>0){m.rotation.y=Math.PI;g.updateMatrixWorld(true)}
 const rest=[...O.braco,...O.ante].map(o=>o.quaternion.clone());
 const armas=fuzis.map((f,w)=>{const a=f.g.clone();a.name='arma'+w;a.visible=false;g.add(a);return a});
 const coxas=O.coxa.filter(Boolean),r0=coxas.map(o=>o.quaternion.clone()),eixo=coxas.map(o=>v().set(1,0,0).applyQuaternion(o.parent.getWorldQuaternion(q()).invert()));
 const acoes=fuzis.map((f,w)=>{const k=id+':'+w;if(!cache.has(k)){const b=id+':'+ARMAS[w].c,pronto=bracos.get(b);
   if(pronto)cache.set(k,trocarArma(pronto,w,dados[w],f.c));else{const clips=gravar(g,O,rest,w,dados[w],f.c);bracos.set(b,{clips});cache.set(k,clips)}}return cache.get(k)});
 const mixer=new THREE.AnimationMixer(g),A=acoes.map(c=>Object.fromEntries(Object.entries(c).map(([k,c])=>[k,mixer.clipAction(c)])));
 for(const a of A)for(const k of['fogo','recarga']){a[k].setLoop(THREE.LoopOnce);a[k].clampWhenFinished=true}
 let arma=-1,atual='parado',rl=0,atira=0,passos=0;const peso={};
 const raiz=new THREE.Group();raiz.add(g);raiz.scale.setScalar(ALTURA);raiz.visible=false;
 return{g:raiz,andar:criarPernas(g,O.coxa),
  anima(dt,w,movendo,tiro,recarga){
   const a=A[w];
   if(w!==arma){mixer.stopAllAction();armas.forEach((o,i)=>o.visible=i===w);arma=w;atual='parado';for(const k in a){peso[k]=k==='parado'?1:0;a[k].reset().play().setEffectiveWeight(peso[k])}}
   const novo=recarga&&!rl?'recarga':tiro&&!recarga&&(atual!=='fogo'||!a.fogo.isRunning())?'fogo':null;rl=recarga;atira=tiro?.5:atira-dt;
   // a rede atualiza em pulsos: segura o "andando" para não ficar alternando
   passos=movendo?.2:passos-dt;
   if(novo){atual=novo;a[novo].reset().play();if(novo==='recarga')a[novo].setDuration(recargas[w])}
   else if(!((atual==='fogo'||atual==='recarga')&&a[atual].isRunning()))atual=passos>0&&atira<=0?'andar':'parado';
   // pesos sempre somam 1: troca suave, sem piscar para a pose de braços abertos
   let soma=0;const f=Math.min(1,dt*(atual==='fogo'?30:12));for(const k in a)soma+=peso[k]+=((k===atual?1:0)-peso[k])*f;
   for(const k in a)a[k].setEffectiveWeight(peso[k]/soma);
   mixer.update(dt)}}}
// malha da arma (sem braços) para os personagens segurarem
export function fuzilDe(A){const g=A.cena.clone(true);g.children.forEach(m=>m.position.set(0,0,0));const h=new THREE.Group();h.add(g);return{g:h,c:A.centro.clone()}}
