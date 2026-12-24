// calcula em segundo plano, a partir dos triângulos do mapa: R = oclusão de cantos, G = sol, B = céu
onmessage=({data:{T,min,dim:[nx,ny,nz],cel,sol,cols,larg,alt}})=>{
 const N=nx*ny*nz,occ=new Uint8Array(N),id=(x,y,z)=>x+nx*(z+nz*y);
 const marca=(x,y,z)=>{const i=Math.floor((x-min[0])/cel),j=Math.floor((y-min[1])/cel),k=Math.floor((z-min[2])/cel);if(i>=0&&j>=0&&k>=0&&i<nx&&j<ny&&k<nz)occ[id(i,j,k)]=1};
 for(let t=0;t+8<T.length;t+=9){let fora=false;for(let a=0;a<3;a++){const p=T[t+a],q=T[t+a+3],r=T[t+a+6];if(Math.max(p,q,r)<min[a]||Math.min(p,q,r)>min[a]+[nx,ny,nz][a]*cel)fora=true}if(fora)continue;
  const ax=T[t],ay=T[t+1],az=T[t+2],ux=T[t+3]-ax,uy=T[t+4]-ay,uz=T[t+5]-az,vx=T[t+6]-ax,vy=T[t+7]-ay,vz=T[t+8]-az;
  const s=Math.min(600,Math.ceil(Math.max(Math.hypot(ux,uy,uz),Math.hypot(vx,vy,vz),Math.hypot(ux-vx,uy-vy,uz-vz))/(cel*.45))||1);
  for(let a=0;a<=s;a++)for(let b=0;a+b<=s;b++){const u=a/s,v=b/s;marca(ax+ux*u+vx*v,ay+uy*u+vy*v,az+uz*u+vz*v)}}
 let perto=occ.slice();const viz=[1,-1,nx,-nx,nx*nz,-nx*nz];
 for(let n=0;n<3;n++){const p=perto.slice();for(let i=0;i<N;i++)if(perto[i])for(const d of viz){const j=i+d;if(j>=0&&j<N)p[j]=1}perto=p}
 // distância (em células) até bater, andando na direção d; 0 = saiu livre
 const raio=(x,y,z,d,ini,max)=>{for(let t=ini;t<max;t+=.75){const i=Math.floor(x+d[0]*t),j=Math.floor(y+d[1]*t),k=Math.floor(z+d[2]*t);if(i<0||j<0||k<0||i>=nx||j>=ny||k>=nz)return 0;if(occ[i+nx*(k+nz*j)])return t}return 0};
 const esfera=Array.from({length:20},(_,i)=>{const y=1-(i+.5)/10,r=Math.sqrt(1-y*y),a=i*2.39996;return[Math.cos(a)*r,y,Math.sin(a)*r]});
 const ceu=[[0,1,0],[.6,.8,0],[-.6,.8,0],[0,.8,.6],[0,.8,-.6]];
 const sois=[[0,0],[.05,0],[-.05,0],[0,.05],[0,-.05]].map(([a,b])=>{const d=[sol[0]+a,sol[1],sol[2]+b],l=Math.hypot(...d);return d.map(v=>v/l)});
 const AO=new Uint8Array(N).fill(255),SL=AO.slice(),CE=AO.slice(),feito=new Uint8Array(N),R=1.3/cel;
 for(let y=0;y<ny;y++)for(let z=0;z<nz;z++)for(let x=0;x<nx;x++){const i=id(x,y,z);if(!perto[i]||occ[i])continue;const X=x+.5,Y=y+.5,Z=z+.5;
  let o=0;for(const d of esfera){const t=raio(X,Y,Z,d,1,R);if(t)o+=1-.5*t/R}
  let s=0;for(const d of sois)if(!raio(X,Y,Z,d,1.2,1e4))s++;
  let c=0;for(const d of ceu)if(!raio(X,Y,Z,d,1.2,1e4))c++;
  AO[i]=Math.min(1,(1-o/20)/.6)*255;SL[i]=s*51;CE[i]=c*51;feito[i]=1}
 // células dentro das superfícies copiam as vizinhas, para não escurecer por engano
 for(let n=0;n<2;n++){const novos=[];for(let i=0;i<N;i++){if(feito[i]||!perto[i])continue;let a=0,s=0,c=0,q=0;for(const d of viz)if(feito[i+d]){a+=AO[i+d];s+=SL[i+d];c+=CE[i+d];q++}if(q){AO[i]=a/q;SL[i]=s/q;CE[i]=c/q;novos.push(i)}}for(const i of novos)feito[i]=1}
 const img=new Uint8Array(larg*alt*4).fill(255);
 for(let y=0;y<ny;y++)for(let z=0;z<nz;z++)for(let x=0;x<nx;x++){const i=id(x,y,z),p=(((y/cols|0)*nz+z)*larg+(y%cols)*nx+x)*4;img[p]=AO[i];img[p+1]=SL[i];img[p+2]=CE[i]}
 // feixes: manchas de sol cercadas de sombra, ou seja, luz passando por um vão
 const cand=[],r=Math.round(.8/cel);
 for(let y=2;y<ny;y++)for(let z=r;z<nz-r;z++)for(let x=r;x<nx-r;x++){const i=id(x,y,z),wy=min[1]+y*cel;
  if(wy<-.8||wy>3.5||occ[i]||!occ[i-2*nx*nz]||occ[i-nx*nz]||SL[i]<200)continue;
  let luz=0,n=0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const j=id(x+a*r,y,z+b*r);if(!occ[j]){n++;if(SL[j]>127)luz++}}
  if(n<4||luz/n>.6)continue;
  let comp=0;for(let t=.5;t<6;t+=.5){const k=t/cel;if(raio(x+.5+sol[0]*k,y+.5+sol[1]*k,z+.5+sol[2]*k,[0,1,0],0,1e4))comp=t}
  cand.push({p:[min[0]+(x+.5)*cel,wy-cel,min[2]+(z+.5)*cel],comp:Math.min(6,Math.max(2.2,comp+1)),nota:1-luz/n+(1-CE[i]/255)+(comp?.5:0)})}
 const feixes=[];for(const c of cand.sort((a,b)=>b.nota-a.nota)){if(feixes.length>=56)break;if(feixes.every(f=>Math.hypot(f.p[0]-c.p[0],f.p[1]-c.p[1],f.p[2]-c.p[2])>2.2))feixes.push(c)}
 postMessage({img,feixes},[img.buffer])};
