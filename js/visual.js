// variações dos personagens: cor + acessórios presos à cabeça
import * as THREE from 'three';
export const BASES=['Poe','Finn','Rey'];
export const ESTILOS=[['Clássico',0xffffff],['Comando',0xa9c48c,'capacete'],['Ninja',0x565a68,'faixa'],['Pirata',0xffb9a0,'chapeu'],['Astronauta',0xdfeaff,'bolha'],['Realeza',0xffdc80,'coroa'],['Punk',0xd3a8ff,'moicano'],['Festeiro',0x9fd8ff,'cone']];
export const total=BASES.length*ESTILOS.length;
export const separar=v=>({base:v%3,estilo:Math.floor(v/3)%ESTILOS.length});
export function tingir(obj,v){const cor=new THREE.Color(ESTILOS[separar(v).estilo][1]);obj.traverse(o=>{if(!o.isSkinnedMesh)return;o.userData.mat??=o.material;o.material=o.userData.mat.clone();o.material.color.multiply(cor)})}
const peca=(g,geo,cor,y=0,extra)=>{const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:cor,...extra}));m.position.y=y;m.castShadow=true;g.add(m);return m};
const FAZ={
 capacete:(g,r)=>{peca(g,new THREE.SphereGeometry(r*1.12,16,8,0,6.29,0,1.45),0x4d5e32,r*.15);peca(g,new THREE.TorusGeometry(r*1.12,r*.09,6,20),0x2c361d,r*.3).rotation.x=1.571},
 faixa:(g,r)=>{peca(g,new THREE.CylinderGeometry(r*1.03,r*1.03,r*.32,18,1,true),0xd92b1c,r*.35,{side:THREE.DoubleSide});peca(g,new THREE.BoxGeometry(r*.25,r*.18,r*.9),0xd92b1c,r*.25).position.z=r*1.3},
 chapeu:(g,r)=>{peca(g,new THREE.CylinderGeometry(r*1.5,r*1.5,r*.14,18),0x17120f,r*.7);peca(g,new THREE.CylinderGeometry(r*.75,r*.95,r*.8,14),0x17120f,r*1.15);peca(g,new THREE.CylinderGeometry(r*.97,r*.97,r*.2,14),0xff7a00,r*.85)},
 bolha:(g,r)=>{peca(g,new THREE.SphereGeometry(r*1.35,20,14),0x9fe4ff,0,{transparent:true,opacity:.28,depthWrite:false});peca(g,new THREE.TorusGeometry(r*.95,r*.14,8,20),0xe8edf2,-r*.95).rotation.x=1.571},
 coroa:(g,r)=>{peca(g,new THREE.CylinderGeometry(r*.8,r*.7,r*.4,14,1,true),0xffc21a,r*1.05,{side:THREE.DoubleSide});for(let i=0;i<6;i++){const p=peca(g,new THREE.ConeGeometry(r*.18,r*.45,6),0xffc21a,r*1.45);p.position.x=Math.cos(i*1.047)*r*.75;p.position.z=Math.sin(i*1.047)*r*.75}},
 moicano:(g,r)=>{for(let i=0;i<6;i++){const a=-1+i*.45,p=peca(g,new THREE.ConeGeometry(r*.2,r*.75,6),0xff2e93,Math.cos(a)*r*1.15);p.position.z=Math.sin(a)*r*1.05;p.rotation.x=a}},
 cone:(g,r)=>{peca(g,new THREE.ConeGeometry(r*.6,r*1.5,14),0xff7a00,r*1.6);peca(g,new THREE.SphereGeometry(r*.2,8,6),0x17120f,r*2.4)}};
// modelo: personagem em escala real (1,75 m), ainda na origem
export function vestir(modelo,v){tingir(modelo,v);const tipo=ESTILOS[separar(v).estilo][2];if(!tipo)return;
 modelo.updateMatrixWorld(true);let cab;modelo.traverse(o=>{if(!cab&&o.isBone&&/head/i.test(o.name))cab=o});if(!cab)return;
 const p=cab.getWorldPosition(new THREE.Vector3()),topo=new THREE.Box3().setFromObject(modelo,true).max.y,r=Math.max(.11,Math.min(.24,(topo-p.y)*.52));
 const g=new THREE.Group();FAZ[tipo](g,r);g.position.set(p.x,p.y+r*.8,p.z);modelo.add(g);modelo.updateMatrixWorld(true);cab.attach(g)}
