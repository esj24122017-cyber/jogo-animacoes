import * as THREE from 'three';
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
// movimento da arma e dos braços na 1ª pessoa: troca, coice e recarga, tudo por cálculo (sem piscar)
const passo=(a,b,x)=>THREE.MathUtils.smoothstep(x,a,b);
export function animarVm(A,dt,rl){
 A.tf+=dt;A.sobe=Math.max(0,A.sobe-dt*4);
 const t=rl??0,alvo=rl===null?0:passo(0,.18,t)*(1-passo(.78,1,t));A.e+=(alvo-A.e)*Math.min(1,dt*20);
 const m=A.m,c=A.tf<1?Math.min(1,A.tf*45)*Math.exp(-A.tf*m.d):0,s=A.sobe*A.sobe,f=m.f&&rl===null?Math.sin(passo(.3,1.2,A.tf)*Math.PI):0;
 A.vm.position.set(0,-.05*m.q*A.e-.16*s-.025*f,m.z*c+.02*f);
 A.vm.rotation.x+=c*m.x+A.e*m.rx-s*.5;A.vm.rotation.y=A.e*m.ry;A.vm.rotation.z=A.e*m.rz+f*.35;
 return rl===null?0:passo(.2,.45,t)*(1-passo(.55,.78,t))}
