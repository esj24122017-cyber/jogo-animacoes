/* @@JS_DAMA — regras da dama brasileira (sem tela). 1 e 2 = peças; 3 e 4 = damas. O jogador 1 sobe. */
window.DAMA=(()=>{
const D=[[-1,-1],[-1,1],[1,-1],[1,1]],xy=(r,c)=>r>=0&&r<8&&c>=0&&c<8?r*8+c:-1,dono=p=>p?(p-1)%2+1:0;
const novo=()=>Array.from({length:64},(_,i)=>{const r=i>>3;return(r+i%8)%2==0?0:r<3?2:r>4?1:0});
function capturas(b,i){const p=b[i],eu=dono(p),out=[];
 const anda=(at,path,tom)=>{let mais=false;for(const[dr,dc]of D){let r=(at>>3)+dr,c=at%8+dc,j=xy(r,c);const livre=k=>k>=0&&(!b[k]||k==i);
   if(p>2)while(livre(j)){r+=dr;c+=dc;j=xy(r,c)}
   if(j<0||!b[j]||j==i||dono(b[j])==eu||tom.includes(j))continue;
   for(let k=xy(r+=dr,c+=dc);livre(k);k=xy(r+=dr,c+=dc)){mais=true;anda(k,[...path,k],[...tom,j]);if(p<3)break}}
  if(!mais&&tom.length)out.push({p:path,c:tom})};
 anda(i,[i],[]);return out}
function jogadas(b,v){let cap=[];b.forEach((p,i)=>{if(dono(p)==v)cap.push(...capturas(b,i))});
 if(cap.length){const m=Math.max(...cap.map(x=>x.c.length));return cap.filter(x=>x.c.length==m)} /* lei da maioria */
 const s=[];b.forEach((p,i)=>{if(dono(p)!=v)return;for(const[dr,dc]of D){if(p<3&&dr!=(v==1?-1:1))continue;let r=(i>>3)+dr,c=i%8+dc,j=xy(r,c);while(j>=0&&!b[j]){s.push({p:[i,j],c:[]});if(p<3)break;j=xy(r+=dr,c+=dc)}}});return s}
function aplica(b,m){const n=b.slice(),de=m.p[0],a=m.p[m.p.length-1];let p=n[de];n[de]=0;m.c.forEach(i=>n[i]=0);if(p<3&&(a>>3)==(p==1?0:7))p+=2;n[a]=p;return n}
return{novo,jogadas,aplica,dono}})();
