// mapa próprio: 4 setores espelhados, peças fixas e destrutíveis, colisão atualizada ao quebrar
import * as THREE from 'three';
import {INDICE,DADOS} from './pecas.js';
const MODELOS={};{const b=Uint8Array.from(atob(DADOS),c=>c.charCodeAt(0));let o=0;for(const[nome,n]of INDICE){MODELOS[nome]={p:new Int16Array(b.slice(o,o+n*18).buffer),c:b.slice(o+n*18,o+n*21),n};o+=n*21}}
export const MATERIAIS={concreto:[0x8b8f96,Infinity],piso:[0x5b554c,Infinity],asfalto:[0x34363b,Infinity],fundo:[0x39485f,Infinity],
 vidro:[0x8fd6ee,10],madeira:[0xa86a2c,60],tijolo:[0xa8432f,150],metal:[0x2f6f8f,320],gas:[0xd92b1c,25]};

export class Elemento{ // indestrutível
 constructor(mat,x,y,z,w,h,d){Object.assign(this,{mat,x,y,z,w,h,d})}
 geometria(){return new THREE.BoxGeometry(this.w,this.h,this.d).toNonIndexed().translate(this.x,this.y+this.h/2,this.z)}
}
export class Destrutivel extends Elemento{
 constructor(...a){super(...a);this.max=this.vida=MATERIAIS[this.mat][1];this.vivo=true;this.cima=[];
  this.caixa=new THREE.Box3(new THREE.Vector3(this.x-this.w/2,this.y,this.z-this.d/2),new THREE.Vector3(this.x+this.w/2,this.y+this.h,this.z+this.d/2))}
 dano(q){if(!this.vivo)return false;this.vida-=q;return this.vida<=0}
}
export class Explosivo extends Destrutivel{raio=2.6}
// peça do mapa antigo, girada em quartos de volta
function modelo(nome,x,y,z,giro){const{p,c,n}=MODELOS[nome],P=new Float32Array(n*9),C=new Float32Array(n*9),cos=[1,0,-1,0][giro&3],sen=[0,1,0,-1][giro&3],caixa=new THREE.Box3(),v=new THREE.Vector3(),k=new THREE.Color();
 for(let i=0;i<n*3;i++){const a=p[i*3]/1000,h=p[i*3+1]/1000,b=p[i*3+2]/1000;v.set(x+a*cos-b*sen,y+h,z+a*sen+b*cos).toArray(P,i*3);caixa.expandByPoint(v);const f=(i/3|0)*3;k.setRGB(c[f]/255,c[f+1]/255,c[f+2]/255,THREE.SRGBColorSpace).toArray(C,i*3)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.computeVertexNormals();return{g,caixa}}
function vestirPeca(e,m){e.geometria=()=>m.g;const s=m.caixa.getSize(new THREE.Vector3()),c=m.caixa.getCenter(new THREE.Vector3());Object.assign(e,{x:c.x,y:m.caixa.min.y,z:c.z,w:s.x,h:s.y,d:s.z});e.caixa?.copy(m.caixa);return e}

export function criarMapa(){
 const fixos=[],quebraveis=[];
 // peças grandes são cortadas em pedaços de até 3 m para o corte por blocos funcionar
 function fixo(mat,x,y,z,w,h,d){const nx=Math.ceil(w/3),nz=Math.ceil(d/3);for(let i=0;i<nx;i++)for(let k=0;k<nz;k++)fixos.push(new Elemento(mat,x-w/2+(i+.5)*w/nx,y,z-d/2+(k+.5)*d/nz,w/nx,h,d/nz))}
 const quebra=(mat,x,y,z,w,h,d,C=Destrutivel)=>{const e=new C(mat,x,y,z,w,h,d);quebraveis.push(e);return e};
 fixo('piso',0,-.2,0,60,.2,60);
 for(let q=0;q<4;q++){ // o mesmo setor girado 4 vezes: justo para todos
  const gira=(x,z)=>[[x,z],[-z,x],[-x,-z],[z,-x]][q],med=(w,d)=>q%2?[d,w]:[w,d];
  const F=(m,x,y,z,w,h,d)=>{const[a,b]=gira(x,z),[l,p]=med(w,d);fixo(m,a,y,b,l,h,p)};
  const Q=(m,x,y,z,w,h,d,C)=>{const[a,b]=gira(x,z),[l,p]=med(w,d);return quebra(m,a,y,b,l,h,p,C)};
  // muro externo e prédios ao fundo (fazem o mapa parecer maior)
  F('concreto',0,0,30.3,61,3.4,.6);
  for(let i=0;i<9;i++)F('fundo',-28+i*7,0,35+(i*5)%9,4.5,5+(i*7)%10,4);
  // P: peça fixa do mapa antigo; D: peça destrutível
  const P=(nome,x,z,r=0,y=0)=>{const[a,b]=gira(x,z);fixos.push(vestirPeca(new Elemento('metal',0,0,0,1,1,1),modelo(nome,a,y,b,q+r)))};
  const D=(mat,nome,x,z,r=0,y=0,C=Destrutivel)=>{const[a,b]=gira(x,z),e=vestirPeca(new C(mat,0,0,0,1,1,1),modelo(nome,a,y,b,q+r));quebraveis.push(e);return e};
  F('asfalto',0,0,19,4,.02,18);
  F('concreto',10,0,13,.6,2.6,5);F('concreto',5.5,0,10,4,2.6,.6);
  P(q%2?'galpao':'sobrado',19,19);P('casaV',24,7.5,1);P('casaR',7.5,23);P('pavilhao',16,4.5);P('semi',14,27);P('tanques',26.5,17,1);
  P('lixeira',23,13);P('grade',10,20.5);P('barreira',4.5,1.8,1);P('barreira',1.8,4.5);
  for(const x of[-18,-4,11,23])P('arvores',x,35);
  D('madeira','cerca',17,11);D('madeira','carretelM',7,15);D('madeira','carretelM',23,26);
  D('metal','carretelV',13,12);D('metal','carretelV',14.3,13.4,1);D('metal','barrisA',25,11);
  D('gas','barrisV',12.5,19,0,0,Explosivo);D('gas','barrisV',20,3,0,0,Explosivo);
  for(const[x,z]of[[8,7],[13,23],[21,26],[27,4],[4,25],[21,13]]){const c=D('madeira','caixa',x,z);c.cima.push(D('madeira','caixa',x,z,1,c.h));D('madeira','caixa',x+.8,z)}
  P('barreira',15,15);P('barreira',17,22,1);P('barreira',8,3.5,1);D('madeira','cerca',6,17);D('madeira','carretelM',17,26);D('metal','barrisA',9,14);
  // muros de tijolo com janela: cobertura que desmorona
  for(const[x,z,r]of[[15,23,1],[23,3,0],[5,5,0]])for(let i=-1;i<=1;i++){const w=r?.25:1.2,d=r?1.2:.25,px=x+(r?0:i*1.2),pz=z+(r?i*1.2:0);
   const base=Q('tijolo',px,0,pz,w,.55,d);if(i)base.cima.push(Q('tijolo',px,.55,pz,w,.55,d));else base.cima.push(Q('vidro',px,.55,pz,r?.08:w,.55,r?d:.08))}
 }
 // junta tudo em duas malhas; cada peça destrutível guarda onde estão seus vértices
 function malha(lista,nome){let n=0;const gs=lista.map(e=>{const g=e.geometria();e.ini=n;e.n=g.attributes.position.count;n+=e.n;return g});
  const g=new THREE.BufferGeometry(),P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),c=new THREE.Color();
  lista.forEach((e,i)=>{P.set(gs[i].attributes.position.array,e.ini*3);N.set(gs[i].attributes.normal.array,e.ini*3);
   if(gs[i].attributes.color)return C.set(gs[i].attributes.color.array,e.ini*3);c.set(MATERIAIS[e.mat][0]).multiplyScalar(.9+(i*37%21)/100);for(let v=0;v<e.n;v++)c.toArray(C,(e.ini+v)*3)});
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));
  return new THREE.Mesh(g,new THREE.MeshStandardMaterial({name:nome,vertexColors:true}))}
 const grupo=new THREE.Group(),mf=malha(fixos,'fixo'),mq=malha(quebraveis,'lambert1-quebra'); // este nome não esconde o que está atrás
 grupo.add(mq,mf);
 const pos=mq.geometry.attributes.position,cor=mq.geometry.attributes.color,P0=pos.array.slice(),C0=cor.array.slice(),base=0;
 let T=null,recarregar=null,mudou=false;
 const N=260,cacos=new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1),new THREE.MeshLambertMaterial(),N),parts=Array.from({length:N},()=>({p:new THREE.Vector3(),v:new THREE.Vector3(),t:0,s:0})),m4=new THREE.Matrix4(),qt=new THREE.Quaternion(),eu=new THREE.Euler(),es=new THREE.Vector3(),ct=new THREE.Color(),r=new THREE.Ray(),hit=new THREE.Vector3();
 cacos.frustumCulled=false;for(let i=0;i<N;i++){cacos.setMatrixAt(i,m4.makeScale(0,0,0));cacos.setColorAt(i,ct)}
 let prox=0;
 function espalhar(e,n){ct.set(MATERIAIS[e.mat][0]);for(let k=0;k<n;k++){const i=prox=(prox+1)%N,c=parts[i];
  c.p.set(e.x+(Math.random()-.5)*e.w,e.y+Math.random()*e.h,e.z+(Math.random()-.5)*e.d);c.v.set(Math.random()-.5,Math.random()*.8,Math.random()-.5).multiplyScalar(4);c.t=1.6+Math.random();c.s=.04+Math.random()*.1;cacos.setColorAt(i,ct)}cacos.instanceColor.needsUpdate=true}
 function faixa(e){return[e.ini*3,(e.ini+e.n)*3]}
 function quebrar(e){if(!e.vivo)return;e.vivo=false;api.aoQuebrar?.(e);mudou=true;const[a,b]=faixa(e);pos.array.fill(0,a,b);pos.needsUpdate=true;T?.fill(0,base+a,base+b);
  espalhar(e,e.mat==='vidro'?22:14);
  if(e instanceof Explosivo)explosao(e.caixa.getCenter(new THREE.Vector3()),e.raio,220);
  e.cima.forEach(quebrar);
  for(const t of quebraveis)if(t.vivo&&t.precisa&&t.precisa.filter(a=>a.vivo).length<t.min)quebrar(t)}
 function ferir(e,q){if(e.dano(q))return quebrar(e);const[a,b]=faixa(e),k=.45+.55*e.vida/e.max;for(let i=a;i<b;i++)cor.array[i]=C0[i]*k;cor.needsUpdate=true;espalhar(e,2)}
 function explosao(p,raio,q){for(const e of quebraveis){if(!e.vivo)continue;const d=e.caixa.distanceToPoint(p);if(d<raio)ferir(e,q*(1-.6*d/raio))}}
 const api={grupo,cacos,explosao,
  ligar(tris,recarga){T=tris;recarregar=recarga},
  // o raio só fere a peça se nada estiver na frente dela
  tiro(de,dir,q,parede){r.set(de,dir);let alvo=null,d=Math.min(40,parede(de,dir,40))+.05;for(const e of quebraveis){if(e.vivo&&r.intersectBox(e.caixa,hit)){const k=hit.distanceTo(de);if(k<=d){d=k;alvo=e}}}if(alvo)ferir(alvo,q)},
  restaurar(){pos.array.set(P0);cor.array.set(C0);pos.needsUpdate=cor.needsUpdate=true;T?.set(P0,base);for(const e of quebraveis){e.vivo=true;e.vida=e.max}mudou=true},
  passo(dt){if(mudou){mudou=false;recarregar?.()}
   for(let i=0;i<N;i++){const c=parts[i];if(c.t<=0)continue;c.t-=dt;c.v.y-=9*dt;c.p.addScaledVector(c.v,dt);if(c.p.y<c.s){c.p.y=c.s;c.v.multiplyScalar(.6);c.v.y*=-.5}
    es.setScalar(c.t>0?c.s*Math.min(1,c.t):0);qt.setFromEuler(eu.set(c.t*5+i,c.t*3,i));cacos.setMatrixAt(i,m4.compose(c.p,qt,es))}
   cacos.instanceMatrix.needsUpdate=true}};
 return api
}
