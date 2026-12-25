// animação própria das pernas: passo em qualquer direção, pés que respeitam o chão, peso no quadril e na queda
import * as THREE from 'three';
let raio=null;export const usarChao=f=>raio=f;
const V=()=>new THREE.Vector3(),Q=()=>new THREE.Quaternion(),BAIXO=new THREE.Vector3(0,-1,0);
const acha=(o,re)=>{let r;o.traverse(x=>{if(!r&&x!==o&&x.isBone&&re.test(x.name))r=x});return r};
function mirar(o,f,dir){o.updateWorldMatrix(true,true);const a=o.getWorldPosition(V()),b=f.getWorldPosition(V()),r=Q().setFromUnitVectors(b.sub(a).normalize(),dir.normalize()),w=o.getWorldQuaternion(Q());
 o.quaternion.copy(o.parent.getWorldQuaternion(Q()).invert().multiply(r.multiply(w)))}
export function criarPernas(g,coxas){
 const raiz=g.parent;raiz.updateMatrixWorld(true);
 const P=coxas.filter(Boolean).map(c=>{const j=acha(c,/calf|leg_?lower/i),pe=j&&acha(j,/foot|ankle/i);if(!pe)return null;
  return{c,j,pe,r:[c,j,pe].map(o=>o.quaternion.clone()),casa:raiz.worldToLocal(pe.getWorldPosition(V())),giro:pe.getWorldQuaternion(Q()),quadril:raiz.worldToLocal(c.getWorldPosition(V()))}}).filter(Boolean);
 const y0=g.position.y,esc=raiz.scale.x,H=P.length?(P[0].quadril.y)*esc:.5,passo=H*1.3;
 let ant=null,t0=0,fase=0,amp=0,dx=0,dz=-1,queda=0,corre=0,mola=0,molaV=0,noAr=false,quadro=0,ritmo=0;const chao=[];let solto=0,sobeW=0,caiW=0,acel=0,antR=0;
 const andar=e=>{const agora=performance.now()/1000,dt=Math.min(.1,agora-t0);t0=agora;
  for(const p of P)[p.c,p.j,p.pe].forEach((o,i)=>o.quaternion.copy(p.r[i]));
  quadro++;if(!e||!raiz.visible||!ant||dt<=0){ant=e&&e.slice(0,4);amp=mola=molaV=ritmo=0;g.position.y=y0;g.rotation.set(0,0,0);return}
  const mx=e[0]-ant[0],mz=e[2]-ant[2],vy=(e[1]-ant[1])/dt,d=Math.hypot(mx,mz),vel=d/dt,yaw=e[3];ant=e.slice(0,4);
  // direção do movimento no espaço do personagem: frente, trás, lados e diagonais
  if(d>1e-4&&vel<9){const k=Math.min(1,dt*9),c=Math.cos(yaw),s=Math.sin(yaw);dx+=((mx*c-mz*s)/d-dx)*k;dz+=((mx*s+mz*c)/d-dz)*k}
  // velocidade suavizada: posições da rede chegam em pulsos e o passo travava
  if(vel<9)ritmo+=(vel-ritmo)*Math.min(1,dt*7);
  amp+=((ritmo>.15?Math.min(1,ritmo/1.5):0)-amp)*Math.min(1,dt*8);
  if(amp>.01)fase=(fase+ritmo*dt/(passo*(2.4+corre)*(1-.3*Math.abs(dx))))%1;
  const meia=Math.floor(fase*2);if(meia!==andar.meia){andar.meia=meia;if(amp>.35&&Math.abs(vy)<1)andar.n=(andar.n||0)+1}
  const ar=Math.abs(vy)>1;solto=ar?.16:Math.max(0,solto-dt);const voa=solto>0,troca=Math.min(1,dt*10);sobeW+=((voa&&vy>-.4?1:0)-sobeW)*troca;caiW+=((voa&&vy<=-.4?1:0)-caiW)*troca;acel+=(Math.max(-6,Math.min(6,(ritmo-antR)/dt))-acel)*Math.min(1,dt*5);antR=ritmo;const freio=Math.max(0,Math.min(1,(-acel-.8)/3.5));corre+=((ritmo>2.5&&Math.abs(dx)<.5?1:0)-corre)*Math.min(1,dt*6);andar.correndo=corre>.5;if(noAr&&!ar)molaV-=Math.min(1.2,queda*.3);noAr=ar;queda=ar?Math.max(0,-vy):0;
  molaV+=(-mola*120-molaV*14)*dt;mola+=molaV*dt;
  const base=e[1];raiz.updateMatrixWorld(true);let desce=0;
  const alvos=P.map((p,i)=>{const f=(fase+i*.5)%1,fim=.6-.22*corre,apoio=f<fim,u=apoio?f/fim:(f-fim)/(1-fim);
   const anda=(apoio?.5-u:u*u*(3-2*u)-.5)*passo*(1+.45*corre)*amp/esc,sobe=apoio?0:Math.sin(u*Math.PI)*H*(.18+.3*corre)*amp;
   const t=p.casa.clone();const lado=Math.abs(dx)*amp;t.x+=dx*anda*.45+Math.sign(p.casa.x)*H*.22*lado/esc;t.z+=dz*anda+dz*freio*H*(i?-.18:.38)/esc;raiz.localToWorld(t);
   const noar=Math.min(1,sobeW+caiW);
   const altura=p.casa.y*esc;let piso=base;
   if(raio&&!ar&&!e[4]){if((quadro+i*2)%4===0||chao[i]===undefined||Math.abs(chao[i]-base)>H*.6){const o=V().set(t.x,base+H*.6,t.z),h=raio(o,BAIXO,H*1.2);chao[i]=h<H*1.2?o.y-h:base}piso=chao[i]}
   desce=Math.min(desce,Math.max(-H*.25,piso-base));
   t.y=piso+sobe+altura;
   if(noar>.01){const l=raiz.worldToLocal(t.clone()),lx=Math.sign(p.casa.x),sobeZ=i?.22:-.3,caiZ=i?.18:-.14;
    l.x=p.casa.x+lx*H*(.04*sobeW+.16*caiW)/esc;l.z=p.casa.z+H*(sobeZ*sobeW+caiZ*caiW)/esc;raiz.localToWorld(l);
    l.y=base+altura+H*((i?.2:.48)*sobeW+.07*caiW)/noar;t.lerp(l,noar)}
   return t});
  g.position.y=y0+(desce-freio*H*.13-Math.abs(dx)*amp*H*.09+mola*H+(corre*.14-.05)*Math.abs(Math.sin(fase*Math.PI*2))*H*amp)/esc;
  g.rotation.x=dz*(.07+.16*corre)*amp-dz*freio*.2-acel*.022-.12*sobeW+.1*caiW;g.rotation.z=-dx*(.14+.08*corre)*amp+Math.sin(agora*1.7)*.018*(1-amp);g.updateWorldMatrix(true,false);
  const frente=V().set(-Math.sin(yaw),0,-Math.cos(yaw)),rq=raiz.getWorldQuaternion(Q());
  P.forEach((p,i)=>{p.c.updateWorldMatrix(true,true);const S=p.c.getWorldPosition(V()),J=p.j.getWorldPosition(V()),F=p.pe.getWorldPosition(V()),a=S.distanceTo(J),b=J.distanceTo(F);
   const dir=alvos[i].clone().sub(S),l=Math.max(Math.abs(a-b)+1e-4,Math.min((a+b)*.999,dir.length()));dir.normalize();
   const x=(a*a-b*b+l*l)/(2*l),polo=frente.clone().addScaledVector(dir,-frente.dot(dir)).normalize(),joelho=S.clone().addScaledVector(dir,x).addScaledVector(polo,Math.sqrt(Math.max(0,a*a-x*x)));
   mirar(p.c,p.j,joelho.clone().sub(S));mirar(p.j,p.pe,S.addScaledVector(dir,l).sub(joelho));
   p.pe.parent.updateWorldMatrix(true,false);p.pe.quaternion.copy(p.pe.parent.getWorldQuaternion(Q()).invert().multiply(rq.clone().multiply(p.giro)))})};return andar}
