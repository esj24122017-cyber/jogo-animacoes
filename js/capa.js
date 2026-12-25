// capa de tecido (Verlet): presa aos ombros, sente corrida, pulo, giro e vento, e não atravessa as costas
import * as THREE from 'three';
const C=7,L=10,V=()=>new THREE.Vector3();
export function criarCapa(cena){
 const geo=new THREE.PlaneGeometry(1,1,C-1,L-1),pos=geo.attributes.position,cor=new Float32Array(C*L*3),ouro=new THREE.Color(0xffc21a),pano=new THREE.Color(0xd4142c);
 for(let i=0;i<C*L;i++){const x=i%C,y=i/C|0;(x===0||x===C-1||y===L-1?ouro:pano).toArray(cor,i*3)}
 geo.setAttribute('color',new THREE.BufferAttribute(cor,3));
 const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,flatShading:true}));m.frustumCulled=false;m.visible=false;cena.add(m);
 const P=Array.from({length:C*L},V),A=Array.from({length:C*L},V),liga=[];
 let dono=null,om=null,nova=true,resto=0,t=0;
 const a=V(),b=V(),meio=V(),lado=V(),atras=V(),d=V();
 const acha=(o,re)=>{let r;o.traverse(x=>{if(!r&&x.isBone&&re.test(x.name))r=x});return r};
 return{esconde(){m.visible=false;nova=true},
  passo(dt,g,chao){
   if(g!==dono){dono=g;om=[acha(g,/L_UpperArm|arm_upper_L_\d/i),acha(g,/R_UpperArm|arm_upper_R_\d/i)];nova=true}
   if(!om[0]||!om[1])return;
   g.updateMatrixWorld(true);om[0].getWorldPosition(a);om[1].getWorldPosition(b);
   meio.addVectors(a,b).multiplyScalar(.5);lado.subVectors(b,a);const larg=lado.length()*1.15;lado.normalize();
   atras.set(-lado.z,0,lado.x).normalize(); // direita x cima = costas
   const comp=larg*2.1,h=comp/(L-1),w=x=>larg*(x/(C-1)-.5);
   const alvo=(x,y,v)=>v.copy(meio).addScaledVector(lado,w(x)*(1+.45*y/(L-1))).addScaledVector(atras,larg*.28+y*h*.15);
   if(nova||P[C>>1].distanceTo(alvo(C>>1,0,d))>.5){for(let i=0;i<C*L;i++){alvo(i%C,i/C|0,P[i]);P[i].y-=(i/C|0)*h;A[i].copy(P[i])}
    liga.length=0;const l=(i,j,k)=>liga.push([i,j,P[i].distanceTo(P[j]),k]);
    for(let y=0;y<L;y++)for(let x=0;x<C;x++){const i=y*C+x;if(x<C-1)l(i,i+1,1);if(y<L-1)l(i,i+C,1);if(x<C-1&&y<L-1){l(i,i+C+1,.7);l(i+1,i+C,.7)}if(x<C-2)l(i,i+2,.25);if(y<L-2)l(i,i+2*C,.2)}nova=false}
   resto=Math.min(.05,resto+dt);const passo=1/90;
   while(resto>=passo){resto-=passo;t+=passo;
    for(let i=0;i<C*L;i++){const p=P[i];if(i<C){A[i].copy(p);alvo(i,0,p);continue}
     d.subVectors(p,A[i]).multiplyScalar(.975).clampLength(0,.05);A[i].copy(p);p.add(d);p.y-=6*passo*passo;
     p.addScaledVector(atras,(1.1+Math.sin(t*3.1+(i%C)*.8+(i/C|0)*.5))*.9*passo*passo)}
    for(let it=0;it<5;it++)for(const[i,j,r,k]of liga){d.subVectors(P[j],P[i]);const l=d.length()||1e-6,fi=i<C?0:1,fj=j<C?0:1;if(!(fi+fj))continue;d.multiplyScalar((l-r)/l*k/(fi+fj));if(fi)P[i].add(d);if(fj)P[j].sub(d)}
    for(let i=C;i<C*L;i++){const p=P[i];d.subVectors(p,meio);const fora=d.dot(atras),min=larg*.27+Math.min(.04,(i/C|0)*.006);
     if(fora<min&&Math.abs(d.dot(lado))<larg)p.addScaledVector(atras,min-fora);if(p.y<chao+.012)p.y=chao+.012}}
   for(let i=0;i<C*L;i++)pos.setXYZ(i,P[i].x,P[i].y,P[i].z);pos.needsUpdate=true;geo.computeVertexNormals();m.visible=true}}}
