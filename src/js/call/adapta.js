/* @@JS_ADAPTA — mede a cena e decide quanto corrigir. Imagem boa fica quase igual. f = força (0 a 1) */
window.ADAPTA=(d,f)=>{
 const lim=(a,i,s)=>Math.min(s,Math.max(i,a)),ys=[];let r=0,g=0,b=0,n=0,sat=0;
 for(let i=0;i<d.length;i+=4){const R=d[i]/255,G=d[i+1]/255,B=d[i+2]/255,y=.299*R+.587*G+.114*B;ys.push(y);sat+=Math.max(R,G,B)-Math.min(R,G,B);
  if(y>.1&&y<.9){r+=R;g+=G;b+=B;n++}} /* cor só pelos meios-tons: preto e estouro enganam */
 ys.sort((p,q)=>p-q);const pc=p=>ys[Math.floor((ys.length-1)*p)],p2=pc(.02),med=pc(.5),p98=pc(.98);sat/=ys.length;
 const m=(.299*r+.587*g+.114*b),wb=c=>n&&c?1+lim(m/c-1,-.2,.2)*.25*f:1;
 const escuro=lim((.38-med)/.25,0,1);
 return{lo:lim(p2-.04,0,.1)*f,hi:1-lim(.94-p98,0,.1)*f,
  g:1-lim((.38-med)*.8,0,.2)*f+lim((med-.65)*.5,0,.1)*f,
  dn:.35*escuro*f,sh:.35*f*(1-.8*escuro),
  sat:sat<.04?1:1+lim(.18-sat,0,.15)*.4*f,r:wb(r),g2:wb(g),b:wb(b)}};
