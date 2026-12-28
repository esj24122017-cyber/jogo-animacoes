
(()=>{/* admin: 3 triângulos seguidos (dedo ou mouse segurado) no chat */
const L=document.getElementById('list');let P=null,tt=0;
const ang=(a,b)=>{const c=a[0]*b[1]-a[1]*b[0],d=a[0]*b[0]+a[1]*b[1];return Math.atan2(c,d)*180/Math.PI};
function tri(p){try{return tri0(p.filter(q=>q&&isFinite(q[0])&&isFinite(q[1])))}catch(e){return 0}}
function tri0(p){if(p.length<2)return 0;let len=0;const c=[0];for(let i=1;i<p.length;i++){len+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);c.push(len)}if(len<180)return 0;
const N=160;let r=[],j=0;for(let i=0;i<=N;i++){const t=len*i/N;while(j<c.length-2&&c[j+1]<t)j++;const f=(t-c[j])/((c[j+1]-c[j])||1);r.push([p[j][0]+(p[j+1][0]-p[j][0])*f,p[j][1]+(p[j+1][1]-p[j][1])*f])}
for(let k=0;k<3;k++)r=r.map((q,i)=>{const a=r[Math.max(0,i-1)],b=r[Math.min(N,i+1)];return[(a[0]+q[0]*2+b[0])/4,(a[1]+q[1]*2+b[1])/4]});
const xs=r.map(q=>q[0]),ys=r.map(q=>q[1]);if(Math.min(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys))<30)return 0;
const w=4,A=new Array(N+1).fill(0);let T=0;
for(let i=w;i<=N-w;i++){A[i]=ang([r[i][0]-r[i-w][0],r[i][1]-r[i-w][1]],[r[i+w][0]-r[i][0],r[i+w][1]-r[i][1]]);T+=A[i]/w}
const sg=T>0?1:-1;let Tp=0;for(let i=w;i<=N-w;i++)Tp+=Math.max(0,A[i]*sg)/w;const loops=Tp/360;if(loops<2.4||loops>4)return 0;
const pk=[];for(let i=w;i<=N-w;i++){const v=A[i]*sg;if(v>=55)pk.push([i,v])}
pk.sort((a,b)=>b[1]-a[1]);const keep=[];pk.forEach(([i,v])=>{if(keep.every(([k])=>Math.abs(k-i)>=7))keep.push([i,v])});
return keep.length>=7&&keep.length<=10}
async function done(){const p=P;P=null;if(!p||p.length<30||!tri(p))return;if(!window.donoOwner||!await window.donoOwner())return;try{clearReply();closeMenu()}catch(e){}
const w=document.createElement('div');w.style.cssText='display:flex;flex-direction:column;gap:10px';const i=document.createElement('input'),b=document.createElement('button');i.type='password';i.className='in';i.placeholder='Senha';i.autocomplete='off';b.className='btn pr';b.textContent='Entrar';
const go=()=>window.donoLogin(i.value);b.onclick=go;i.onkeydown=e=>{if(e.key=='Enter')go()};w.append(i,b);sheet('Admin',w);setTimeout(()=>i.focus(),50)}
const add=(x,y)=>{P&&P.push([x,y])};
L.addEventListener('touchstart',e=>{tt=Date.now();P=e.touches.length==1?[[e.touches[0].clientX,e.touches[0].clientY]]:null},{passive:true});
L.addEventListener('touchmove',e=>{if(e.touches.length==1)add(e.touches[0].clientX,e.touches[0].clientY);else P=null},{passive:true});
L.addEventListener('touchend',done);L.addEventListener('touchcancel',done);
L.addEventListener('mousedown',e=>{if(Date.now()-tt>700&&e.button==0)P=[[e.clientX,e.clientY]]});
document.addEventListener('mousemove',e=>add(e.clientX,e.clientY));document.addEventListener('mouseup',()=>{if(P&&Date.now()-tt>700)done();else P=null})})();
