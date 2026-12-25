// tiros (clarão, rastro, faíscas) e encantamento da arma por abates
import * as THREE from 'three';
const NIVEIS=[null,{k:2,n:'Encantamento I',c:0x35b8ff},{k:5,n:'Encantamento II',c:0xb04dff},{k:8,n:'Encantamento III',c:0xffc53d}];
export function criarEfeitos(cena,cam){
 const tri=new THREE.BufferGeometry().setFromPoints([[0,1,0],[-.87,-.5,0],[.87,-.5,0]].map(p=>new THREE.Vector3(...p)));
 const mat=(o={})=>new THREE.MeshBasicMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,...o});
 const o=new THREE.Object3D(),cor=new THREE.Color();
 const nuvem=(pai,N)=>{const m=new THREE.InstancedMesh(tri,mat(),N),p=Array.from({length:N},()=>({t:0,d:1,p:new THREE.Vector3(),v:new THREE.Vector3(),s:0,g:0,r:0}));let i=0;
  o.scale.setScalar(0);o.updateMatrix();for(let j=0;j<N;j++){m.setMatrixAt(j,o.matrix);m.setColorAt(j,cor)}m.frustumCulled=false;pai.add(m);
  return{solta(pos,vel,s,d,c,g=0){const q=p[i];q.p.copy(pos);q.v.copy(vel);q.s=s;q.t=q.d=d;q.g=g;q.r=Math.random()*6;m.setColorAt(i,cor.set(c));m.instanceColor.needsUpdate=true;i=(i+1)%N},
   passo(dt){p.forEach((q,j)=>{q.t=Math.max(0,q.t-dt);q.v.y-=q.g*dt;q.p.addScaledVector(q.v,dt);q.r+=dt*7;o.position.copy(q.p);o.rotation.set(0,0,q.r);o.scale.setScalar(q.s*q.t/q.d);o.updateMatrix();m.setMatrixAt(j,o.matrix)});m.instanceMatrix.needsUpdate=true}}};
 const mundo=nuvem(cena,80),arma=nuvem(cam,60);
 const clarao=new THREE.Group(),mc=mat({color:0xffd27a});for(let i=0;i<5;i++){const t=new THREE.Mesh(tri,mc);t.rotation.z=i*1.2566;t.scale.set(.3,i%2?1:1.6,1);t.position.set(-Math.sin(i*1.2566)*.6,Math.cos(i*1.2566)*.6,0);clarao.add(t)}clarao.visible=false;cam.add(clarao);
 const rg=new THREE.CylinderGeometry(1,1,1,5,1,true);rg.rotateX(Math.PI/2);
 const rastros=Array.from({length:6},()=>{const m=new THREE.Mesh(rg,mat({color:0xffe08a}));m.visible=false;m.frustumCulled=false;cena.add(m);return{m,t:0}});let ir=0;
 // brilho listrado que corre pela arma
 const px=new Uint8Array(64*64*4);for(let y=0;y<64;y++)for(let x=0;x<64;x++){const v=Math.pow(.5+.5*Math.sin((x+y)*Math.PI/16),4)*255;px.set([v,v,v,255],(y*64+x)*4)}
 const brilho=new THREE.DataTexture(px,64,64);brilho.wrapS=brilho.wrapT=THREE.RepeatWrapping;brilho.repeat.set(3,3);brilho.magFilter=THREE.LinearFilter;brilho.needsUpdate=true;
 const enc=mat({map:brilho,opacity:.75});
 const aviso=document.createElement('div');aviso.style.cssText='position:fixed;left:0;right:0;top:22%;z-index:4;text-align:center;pointer-events:none;font:700 30px Teko,system-ui;text-shadow:0 2px 8px #000;opacity:0';document.body.append(aviso);
 const info=new WeakMap(),boca=new THREE.Vector3(),a=new THREE.Vector3(),b=new THREE.Vector3(),v=new THREE.Vector3();
 let A=null,nivel=0,resto=0,fl=0;
 const preparar=A=>{let d=info.get(A);if(d)return d;A.vm.updateWorldMatrix(true,true);const inv=A.vm.matrixWorld.clone().invert(),caixa=new THREE.Box3(),malhas=[];
  A.cena.traverse(m=>{if(m.isMesh&&!m.isSkinnedMesh)malhas.push(m)});
  const capas=malhas.map(m=>{m.geometry.computeBoundingBox();caixa.union(m.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(m.matrixWorld)));const c=new THREE.Mesh(m.geometry,enc);c.visible=false;c.renderOrder=2;m.add(c);return c});
  info.set(A,d={caixa,capas});return d};
 const naCam=(x,y,z,p)=>cam.worldToLocal(A.vm.localToWorld(p.set(x,y,z)));
 return{
  tiro(dist,baixo){if(!A)return;const{caixa:c}=preparar(A),m=(c.min.x+c.max.x)/2;naCam(m,c.min.y+(c.max.y-c.min.y)*.75,c.min.z,boca);
   const tom=nivel?NIVEIS[nivel].c:0xffb340;mc.color.set(tom);clarao.position.copy(boca);clarao.rotation.z=Math.random()*6;clarao.scale.setScalar(.022+Math.random()*.01);clarao.visible=true;fl=.05;
   cam.updateMatrixWorld();cam.localToWorld(a.copy(boca));cam.localToWorld(b.set(0,0,-dist));
   const r=rastros[ir=(ir+1)%rastros.length];r.m.position.lerpVectors(a,b,.5);r.m.lookAt(b);r.m.scale.set(.006,.006,a.distanceTo(b));r.m.material.color.set(nivel?tom:0xffe08a);r.m.visible=true;r.t=.09;
   for(let i=0;i<(baixo?3:10);i++)mundo.solta(b,v.set(Math.random()-.5,Math.random()-.2,Math.random()-.5).multiplyScalar(2.5),.025+Math.random()*.025,.35,i%2?tom:0xffffff,5)},
  passo(dt,atual,abates,visivel,baixo){A=atual;
   const n=abates>=8?3:abates>=5?2:abates>=2?1:0;
   if(n>nivel){aviso.textContent=`✦ ${NIVEIS[n].n} ✦`;aviso.style.color='#'+cor.set(NIVEIS[n].c).getHexString();aviso.animate([{opacity:0,transform:'scale(1.4)'},{opacity:1,transform:'none',offset:.15},{opacity:1,offset:.8},{opacity:0}],2000)}
   nivel=n;
   if(A){const d=preparar(A),on=n>0&&visivel;for(const c of d.capas)c.visible=on;
    if(on){enc.color.set(NIVEIS[n].c);brilho.offset.x=(brilho.offset.x+dt*.5)%1;brilho.offset.y=(brilho.offset.y+dt*.2)%1;
     A.vm.updateWorldMatrix(true,true);resto+=dt*n*(baixo?3:10);const{min:i,max:x}=d.caixa;
     for(;resto>=1;resto--){naCam(THREE.MathUtils.lerp(i.x,x.x,Math.random()),THREE.MathUtils.lerp(i.y,x.y,Math.random()),THREE.MathUtils.lerp(i.z,x.z,Math.random()),a);arma.solta(a,v.set((Math.random()-.5)*.05,.04+Math.random()*.08,0),.006+Math.random()*.006,.7,NIVEIS[n].c)}}}
   if((fl-=dt)<=0||!visivel)clarao.visible=false;
   for(const r of rastros)if((r.t-=dt)<=0)r.m.visible=false;
   arma.passo(dt);mundo.passo(dt)}}}
