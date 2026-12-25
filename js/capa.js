// capa amarrada no pescoço: caimento calculado, sem vento; luz por pixel
import * as THREE from 'three';
const US=[-1,-.9,-.89,-.72,-.54,-.36,-.18,0,.18,.36,.54,.72,.89,.9,1],VS=[0,.06,.13,.21,.3,.39,.48,.57,.66,.75,.83,.9,.915,1],C=US.length,L=VS.length;
const V=()=>new THREE.Vector3();
export function criarCapa(cena){
 const geo=new THREE.BufferGeometry(),pos=new THREE.BufferAttribute(new Float32Array(C*L*3),3),cor=new Float32Array(C*L*3),ind=[],ouro=new THREE.Color(0xd9a21b),pano=new THREE.Color(0xa80f22);
 for(let y=0;y<L;y++)for(let x=0;x<C;x++){const i=y*C+x;(Math.abs(US[x])>.895||VS[y]>.91?ouro:pano).toArray(cor,i*3);if(x<C-1&&y<L-1)ind.push(i,i+C,i+1,i+1,i+C,i+C+1)}
 geo.setAttribute('position',pos);geo.setAttribute('color',new THREE.BufferAttribute(cor,3));geo.setIndex(ind);
 const mat=o=>new THREE.MeshPhongMaterial({shininess:8,specular:0x221111,...o});
 const g=new THREE.Group(),m=new THREE.Mesh(geo,mat({vertexColors:true,side:THREE.DoubleSide,emissive:0x240307}));
 const gola=new THREE.Mesh(new THREE.TorusGeometry(1,.22,8,20),mat({color:0xa80f22,emissive:0x240307}));gola.rotation.x=Math.PI/2;
 const no=new THREE.Group(),peca=(geo,c,x,y,rz=0)=>{const p=new THREE.Mesh(geo,mat({color:c}));p.position.set(x,y,0);p.rotation.z=rz;no.add(p)};
 peca(new THREE.SphereGeometry(.32,10,8),0xd9a21b,0,0);for(const s of[-1,1]){peca(new THREE.CylinderGeometry(.08,.08,1.3,6),0xd9a21b,s*.3,-.65,s*.4);peca(new THREE.ConeGeometry(.17,.4,8),0xd9a21b,s*.57,-1.3,s*.4)}
 for(const o of[m,gola,no]){o.traverse(x=>{x.castShadow=true;x.frustumCulled=false});g.add(o)}g.visible=false;cena.add(g);
 let dono=null,ossos,balanco=0;const ant=V(),a=V(),b=V(),pesc=V(),quad=V(),lado=V(),tras=V(),baixo=V(),p=V();
 const acha=(o,re)=>{let r;o.traverse(x=>{if(!r&&x.isBone&&re.test(x.name))r=x});return r};
 return{esconde(){g.visible=false},
  passo(dt,dn){
   if(dn!==dono){dono=dn;ossos=[/L_UpperArm|arm_upper_L_\d/i,/R_UpperArm|arm_upper_R_\d/i,/neck/i,/hips|pelvis/i].map(r=>acha(dn,r))}
   const[eo,di,pe,qu]=ossos;if(!eo||!di)return;dn.updateMatrixWorld(true);eo.getWorldPosition(a);di.getWorldPosition(b);
   lado.subVectors(b,a);const larg=lado.length();lado.normalize();tras.set(-lado.z,0,lado.x).normalize();
   if(pe)pe.getWorldPosition(pesc);else pesc.addVectors(a,b).multiplyScalar(.5);
   if(qu)baixo.subVectors(qu.getWorldPosition(quad),pesc).normalize();else baixo.set(0,-1,0);
   const vel=Math.min(1,ant.distanceTo(pesc)/Math.max(dt,.001)/5);ant.copy(pesc);balanco+=(vel-balanco)*Math.min(1,dt*6);
   const comp=larg*2.25;
   for(let y=0;y<L;y++)for(let x=0;x<C;x++){const u=US[x],v=VS[y],abre=Math.min(1,v*5),meia=larg*(.2+.48*abre+.18*v);
    const fundo=larg*(.2+.22*abre+.12*v+.16*balanco*v*v)+Math.sin(u*9.4)*larg*.07*v-u*u*larg*.16*(1-v);
    p.copy(pesc).addScaledVector(baixo,v*comp).addScaledVector(lado,u*meia).addScaledVector(tras,fundo);pos.setXYZ(y*C+x,p.x,p.y,p.z)}
   pos.needsUpdate=true;geo.computeVertexNormals();
   gola.position.copy(pesc);gola.scale.setScalar(larg*.24);no.position.copy(pesc).addScaledVector(tras,-larg*.27);no.position.y-=larg*.08;no.scale.setScalar(larg*.17);no.rotation.y=Math.atan2(-tras.x,-tras.z);g.visible=true}}}
