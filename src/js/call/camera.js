/* @@JS_CAM — câmera na call: trocar frontal/traseira, escolher câmera, qualidade, espelho, lanterna e zoom. Troca sem derrubar a call (replaceTrack). */
(()=>{
const md=navigator.mediaDevices;if(!md||!md.getUserMedia)return;
const g0=md.getUserMedia.bind(md);
const LG=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},LS_=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const C=Object.assign({facing:'user',id:null,h:720,mir:true,set:false,forca:.7,hd:!/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)},LG('rs_cam',{})),save=()=>LS_('rs_cam',C);
const DIM={360:[640,360],720:[1280,720],1080:[1920,1080]};
const vc=()=>{const[w,h]=DIM[C.h]||DIM[720];return{width:{ideal:w},height:{ideal:h},frameRate:{ideal:30},...(C.id?{deviceId:{exact:C.id}}:{facingMode:{ideal:C.facing}})}};
/* a câmera que o usuário escolheu da última vez já abre certa na próxima call */
md.getUserMedia=c=>{let c2=c;try{if(C.set&&c&&c.video&&!c.audio&&typeof c.video=='object'&&!c.video.deviceId&&!c.video.facingMode)c2={...c,video:{...c.video,...vc()}}}catch(e){}
 return g0(c2).catch(e=>{if(c2!==c&&/Overconstrained|NotFound/.test(e.name)){C.id=null;save();return g0(c)}throw e})};
document.head.insertAdjacentHTML('beforeend','<style>body.cam-mir #cg .ct[data-k="me"] video,body.cam-mir .stage25.me video{transform:scaleX(-1)}#camo{position:fixed;right:12px;bottom:calc(120px + env(safe-area-inset-bottom,0px));z-index:64;padding:9px 13px;display:flex;gap:6px;align-items:center}#pxr{left:auto!important;right:12px;top:auto!important;bottom:calc(172px + env(safe-area-inset-bottom,0px))}</style>');
const mirror=()=>{const on=!!(VID.cam&&C.mir&&!C.id&&C.facing=='user'||VID.cam&&C.mir&&C.id&&!/back|rear|traseira|environment/i.test(label()));document.body.classList.toggle('cam-mir',on)};
let H=null;const track=()=>H?H.raw:VID.cam&&VID.cam.getVideoTracks()[0],label=()=>{const t=track();return t?t.label||'':''};
const refresh=s=>document.querySelectorAll('video').forEach(v=>{if(v.srcObject===s){v.srcObject=null;v.srcObject=s;try{v.play().catch(()=>{})}catch(e){}}});
async function trocar(extra){
 const s=VID.cam;if(!s)return;
 if(Object.keys(extra).join()=='h'){const[W,Y]=DIM[extra.h];hdOff();try{await track().applyConstraints({width:{ideal:W},height:{ideal:Y}});C.h=extra.h;C.set=true;save()}catch(e){toast('Qualidade indisponível nesta câmera')}if(C.hd)hdOn();return 1}hdOff();const old=track(),prev={...C};Object.assign(C,extra);
 const por=async()=>{const ns=await g0({video:vc()}),nt=ns.getVideoTracks()[0];
  Object.values(PC).forEach(pc=>pc.getSenders().forEach(se=>{if(se.track===old)se.replaceTrack(nt).catch(()=>{})}));
  if(old)s.removeTrack(old);s.addTrack(nt);try{nt.contentHint='motion'}catch(e){}nt.onended=()=>stopVid('cam');return nt};
 try{if(old)old.stop();await por();C.set=true;save();mirror();refresh(s);try{callUi()}catch(e){}if(C.hd)hdOn();return 1}
 catch(e){Object.assign(C,prev);try{await por();mirror();refresh(s)}catch(x){try{stopVid('cam')}catch(y){}}toast('Não consegui trocar a câmera');return 0}}
/* Melhorar imagem: processa no próprio aparelho (WebGL), nada sai dele além do vídeo já tratado */
const usar=(s,de,para)=>{Object.values(PC).forEach(pc=>pc.getSenders().forEach(se=>{if(se.track===de)se.replaceTrack(para).catch(()=>{})}));s.removeTrack(de);s.addTrack(para);refresh(s)};
/* 2 passadas: 0 = tira o granulado (vizinhos parecidos + quadro anterior); 1 = devolve nitidez só onde há contorno.
   Não mexe em brilho nem em cor: o escuro continua escuro. */
const FS=`precision mediump float;varying vec2 v;uniform sampler2D a,b;uniform vec2 px;uniform float nr,f,sh,k,fase,fino;
const vec3 L=vec3(.299,.587,.114);
vec3 S,C;float W,WC,y0;
void soma(vec2 o,float peso){vec3 s=texture2D(a,v+o*px).rgb;float y=dot(s,L),d=(y-y0)/(nr*2.2),w=peso*exp(-d*d);S+=s*w;W+=w;
 float dc=(y-y0)/(nr*5.),wc=peso*exp(-dc*dc);C+=(s-y)*wc;WC+=wc;}
void main(){
if(fase>.5){vec3 c=texture2D(b,v).rgb;float y=dot(c,L);
 float m=(dot(texture2D(b,v+vec2(px.x,0.)).rgb,L)+dot(texture2D(b,v-vec2(px.x,0.)).rgb,L)+dot(texture2D(b,v+vec2(0.,px.y)).rgb,L)+dot(texture2D(b,v-vec2(0.,px.y)).rgb,L))*.25;
 float d=y-m;d=sign(d)*max(abs(d)-nr*.25,0.);gl_FragColor=vec4(clamp(c+clamp(d*sh,-.07,.07),0.,1.),1.);return;}
vec3 c=texture2D(a,v).rgb;y0=dot(c,L)*.4;
y0+=(dot(texture2D(a,v+vec2(px.x,0.)).rgb,L)+dot(texture2D(a,v-vec2(px.x,0.)).rgb,L)+dot(texture2D(a,v+vec2(0.,px.y)).rgb,L)+dot(texture2D(a,v-vec2(0.,px.y)).rgb,L))*.15;
S=c;W=1.;C=c-dot(c,L);WC=1.;
soma(vec2(1,0),.9);soma(vec2(-1,0),.9);soma(vec2(0,1),.9);soma(vec2(0,-1),.9);soma(vec2(1,1),.7);soma(vec2(-1,1),.7);soma(vec2(1,-1),.7);soma(vec2(-1,-1),.7);
if(fino>.5){soma(vec2(3,1),.5);soma(vec2(-1,3),.5);soma(vec2(-3,-1),.5);soma(vec2(1,-3),.5);soma(vec2(5,-3),.35);soma(vec2(3,5),.35);soma(vec2(-5,3),.35);soma(vec2(-3,-5),.35);}
float y=mix(dot(c,L),dot(S/W,L),f);vec3 r=y+mix(c-dot(c,L),C/WC,min(1.,f*1.3));
vec3 p=texture2D(b,v).rgb;float mov=abs(dot(r-p,L))+length((r-dot(r,L))-(p-dot(p,L)))*.5;
r=mix(r,p,k*f*.75*(1.-smoothstep(nr*1.2,nr*3.5,mov)));gl_FragColor=vec4(r,1.);}`;
/* mede o granulado em recortes no tamanho real: a mediana ignora contornos */
const RUIDO=(x,src,W,Y)=>{const d=[];for(const[a,b]of[[.12,.15],[.75,.2],[.45,.5],[.15,.75],[.75,.75]]){x.drawImage(src,W*a,Y*b,48,48,0,0,48,48);const p=x.getImageData(0,0,48,48).data,l=i=>(.299*p[i]+.587*p[i+1]+.114*p[i+2])/255;
  for(let i=0;i<p.length-8;i+=8)d.push(Math.abs(l(i)-l(i+4)))}
 d.sort((a,b)=>a-b);return Math.min(.06,Math.max(.012,d[d.length>>1]*1.8))};
async function hdOn(){const s=VID.cam;if(!s||H)return;const raw=s.getVideoTracks()[0],h=H={s,raw,on:1};
 /* no PC os quadros vêm direto da câmera (não dependem de timer), então a melhoria continua com a janela escondida */
 const direto=!!(window.MediaStreamTrackProcessor&&window.MediaStreamTrackGenerator&&window.VideoFrame)&&!/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
 try{let v=null,W,Y;
  if(direto){const st=raw.getSettings();W=st.width||1280;Y=st.height||720}
  else{v=document.createElement('video');v.muted=true;v.playsInline=true;v.srcObject=new MediaStream([raw]);await v.play();if(H!==h)return;W=v.videoWidth;Y=v.videoHeight}
  const cv=document.createElement('canvas'),gl=cv.getContext('webgl',{alpha:false,antialias:false});if(!gl||(!direto&&!cv.captureStream))throw Error('sem WebGL');
  const P=gl.createProgram();[[gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}'],[gl.FRAGMENT_SHADER,FS]].forEach(([t,src])=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);gl.attachShader(P,o)});
  gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error('shader');gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const U_=n=>gl.getUniformLocation(P,n),tex=i=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(q=>gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,null);return t};
  tex(0);tex(1);gl.uniform1i(U_('a'),0);gl.uniform1i(U_('b'),1);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  const tamanho=(w,y)=>{cv.width=W=w;cv.height=Y=y;gl.uniform2f(U_('px'),1/w,1/y)};tamanho(W,Y);
  const sm=document.createElement('canvas');sm.width=48;sm.height=48;const x=sm.getContext('2d',{willReadFrequently:true});
  let n=0,q=0,lento=0,last=-1,nr=.02,alvo=.02,fino=1;
  const medir=src=>{alvo=RUIDO(x,src,W,Y);if(!n)nr=alvo};
  const leve=()=>{if(document.body.classList.contains('q-leve')){if(h.out&&s.getTracks().includes(h.out)){h.pausa=1;usar(s,h.out,raw)}return true}if(h.pausa){h.pausa=0;usar(s,raw,h.out)}return false};
  const pintar=src=>{const t0=performance.now();if(q++%30==0)medir(src);nr+=(alvo-nr)*.05;
   gl.viewport(0,0,W,Y);gl.activeTexture(gl.TEXTURE0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src);
   const F=C.forca,ruim=Math.min(1,Math.max(0,(nr-.025)/.035));
   gl.uniform1f(U_('nr'),nr);gl.uniform1f(U_('f'),Math.min(1,.35+F*.8));gl.uniform1f(U_('sh'),(.5+F*1.3)*(1-.4*ruim));gl.uniform1f(U_('fino'),fino);gl.uniform1f(U_('k'),n?1:0);
   gl.uniform1f(U_('fase'),0);gl.drawArrays(gl.TRIANGLES,0,3);
   gl.activeTexture(gl.TEXTURE1);gl.copyTexImage2D(gl.TEXTURE_2D,0,gl.RGB,0,0,W,Y,0);n++; /* guarda sem a nitidez, para ela não se acumular */
   gl.uniform1f(U_('fase'),1);gl.drawArrays(gl.TRIANGLES,0,3);
   /* aparelho apertado: primeiro usa o filtro mais curto */
   lento=performance.now()-t0>28?lento+1:Math.max(0,lento-1);if(lento>20)fino=0;if(lento>45&&window.AUTODES){C.hd=false;save();hdOff();toast('Melhoria desligada: este aparelho ficou lento');desenhar()}};
  let out;
  if(direto){const leitor=new MediaStreamTrackProcessor({track:raw}).readable.getReader(),gen=new MediaStreamTrackGenerator({kind:'video'}),saida=gen.writable.getWriter();out=gen;
   Object.assign(h,{out,gl,leitor,direto});
   (async()=>{let livre=0;for(;;){const{value:f,done}=await leitor.read();if(done)break;
     try{if(H!==h)break;const t0=performance.now();if(t0<livre||leve())continue;if(f.displayWidth!=W||f.displayHeight!=Y){tamanho(f.displayWidth,f.displayHeight);n=0}pintar(f);if(H===h)saida.write(new VideoFrame(cv,{timestamp:f.timestamp})).catch(()=>{});
      const t1=performance.now();livre=t1+Math.max(0,t1-t0-8)} /* PC fraco: pula quadros em vez de travar o app */
     finally{f.close()}}})().catch(e=>{console.warn('melhoria',e);if(H===h){hdOff();toast('A melhoria parou; enviando a câmera normal')}})}
  else{const passo=()=>{if(v.currentTime===last)return;last=v.currentTime;if(!leve())pintar(v)};
   passo();out=cv.captureStream(30).getVideoTracks()[0];Object.assign(h,{v,out,gl,t:setInterval(passo,33)})}
  try{out.contentHint='motion'}catch(e){}
  if(direto||!document.hidden)usar(s,raw,out)}
 catch(e){if(H===h)H=null;C.hd=false;save();toast('Este aparelho não consegue melhorar a imagem')}}
function hdOff(){const h=H;if(!h)return;H=null;clearInterval(h.t);h.leitor&&h.leitor.cancel().catch(()=>{});if(h.out){if(h.s.getTracks().includes(h.out))usar(h.s,h.out,h.raw);h.out.stop();h.gl.getExtension('WEBGL_lose_context')?.loseContext();if(h.v)h.v.srcObject=null}}
/* sem leitura direta (celular, Firefox, Safari) o navegador freia o processamento com a aba escondida: aí manda a câmera pura */
document.addEventListener('visibilitychange',()=>{const h=H;if(h&&h.out&&!h.direto)document.hidden?usar(h.s,h.out,h.raw):usar(h.s,h.raw,h.out)});
/* barra de ícones */
const I={girar:'M4 8h3l2-3h6l2 3h3v11H4zM9 13a3 3 0 0 1 5-2m1 2a3 3 0 0 1-5 2M14 9v2h-2M10 17v-2h2',lista:'M3 7h12v10H3zM15 11l6-3v8l-6-3',mir:'M12 3v18M9 7l-6 10h6zM15 7l6 10h-6z',hd:'M11 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 16v5M16.5 18.5h5',luz:'M13 2L4 14h7l-1 8 9-12h-7z',zoom:'M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12M15 15l5 5M7 10h6M10 7v6',off:'M3 3l18 18M3 7h9M15 11l6-3v8M15 14v3H3V7'};
const bar=document.createElement('div');bar.id='camb';bar.hidden=true;document.body.append(bar);let devs=[],luz=false,zoom=false;
const b=(nome,icone,fn,on)=>{const x=document.createElement('button');x.type='button';x.title=nome;x.setAttribute('aria-label',nome);if(on!=null)x.setAttribute('aria-pressed',!!on);
 x.innerHTML=(I[icone]?`<svg viewBox="0 0 24 24"><path d="${I[icone]}"/></svg>`:icone)+`<span>${({girar:'Girar',lista:'Trocar',mir:'Espelhar',hd:'Melhorar',luz:'Lanterna',zoom:'Zoom'})[icone]||'Qualidade'}</span>`;x.onclick=fn;bar.append(x)};
const achar=()=>md.enumerateDevices().then(l=>{devs=l.filter(d=>d.kind=='videoinput')}).catch(()=>{});md.addEventListener&&md.addEventListener('devicechange',()=>achar().then(desenhar));
function desenhar(){
 const tr=track();if(!tr)return;const st=tr.getSettings?tr.getSettings():{},cap=tr.getCapabilities?tr.getCapabilities():{},cel=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);bar.textContent='';
 const depois=async p=>{await p;luz=false;desenhar()},prox=()=>devs[(devs.findIndex(d=>d.deviceId==st.deviceId)+1)%devs.length];
 if(cel)b('Girar câmera','girar',()=>depois(trocar({facing:st.facingMode=='environment'||/back|rear|traseira|environment/i.test(label())?'user':'environment',id:null})));
 else if(devs.length>1)b('Trocar de câmera','lista',()=>depois(trocar({id:prox().deviceId})));
 b('Qualidade: '+C.h+'p (toque para mudar)',`<b>${C.h}p</b>`,()=>depois(trocar({h:C.h==360?720:C.h==720?1080:360})));
 b('Espelhar minha imagem','mir',()=>{C.mir=!C.mir;save();mirror();desenhar()},C.mir);
 b('Melhorar imagem','hd',async()=>{C.hd=!C.hd;save();if(C.hd){await hdOn();if(C.hd)toast('Imagem melhorada neste aparelho')}else hdOff();desenhar()},!!C.hd);
 if(C.hd){const r=document.createElement('input');r.type='range';r.min=.2;r.max=1;r.step=.1;r.value=C.forca;r.title='Força da melhoria';r.setAttribute('aria-label',r.title);r.oninput=()=>{C.forca=+r.value;save()};bar.append(r)}
 if(cap.torch)b('Lanterna','luz',async()=>{try{await tr.applyConstraints({advanced:[{torch:!luz}]});luz=!luz;desenhar()}catch(e){toast('Lanterna indisponível')}},luz);
 if(cap.zoom&&cap.zoom.max>cap.zoom.min){b('Zoom','zoom',()=>{zoom=!zoom;desenhar()},zoom);if(zoom){const r=document.createElement('input');r.type='range';r.setAttribute('aria-label','Nível de zoom');r.min=cap.zoom.min;r.max=cap.zoom.max;r.step=cap.zoom.step||.1;r.value=st.zoom||cap.zoom.min;r.oninput=()=>tr.applyConstraints({advanced:[{zoom:+r.value}]}).catch(()=>{});bar.append(r)}}
}

const P_={cam:'M3 7h12v10H3zM15 11l6-3v8l-6-3',scr:'M3 5h18v12H3zM8 21h8M12 17v4'};
function estado(){for(const[id,k]of[['cam','cam'],['scr','screen']]){const x=document.getElementById(id);if(!x)continue;const on=!!(VID[k]||(id=='scr'&&VID.scr));if(x._on===on)continue;x._on=on;x.setAttribute('aria-pressed',on);
 x.innerHTML=`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${P_[id]}${!on&&id=='cam'?'M3 3l18 18':''}"/></svg>`;x.title=id=='cam'?(on?'Desligar câmera':'Ligar câmera'):(on?'Parar de compartilhar':'Compartilhar tela');x.setAttribute('aria-label',x.title)}}
setInterval(()=>{try{if(H&&(VID.cam!==H.s||(H.out&&H.out.readyState=='ended'))){H.raw.stop();hdOff()}
 const ver=!!(INCALL&&VID.cam);if(ver&&bar.hidden){bar.hidden=false;desenhar();achar().then(desenhar);if(C.hd)hdOn()}else if(!ver)bar.hidden=true;mirror();estado()}catch(e){}},250);
document.head.insertAdjacentHTML('beforeend','<style>#camb{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(120px + env(safe-area-inset-bottom,0px));z-index:64;display:flex;flex-wrap:wrap;justify-content:center;gap:6px;width:max-content;max-width:calc(100vw - 16px);padding:6px;border-radius:18px;background:#2a2a2e;border:1px solid #47474e;box-shadow:0 12px 32px #000a}#camb[hidden]{display:none}#camb button{width:66px;height:56px;gap:3px;align-content:center;border:0;border-radius:12px;background:#fff1;color:#fff;display:grid;place-items:center;cursor:pointer;font:600 12px inherit}#camb button[aria-pressed=true]{background:#1f6bff}#camb svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}#camb span{font-size:10px;font-weight:600;line-height:1}#camb input{width:100%}body #call .main25 #cg .ct.foco video{display:none!important}body #call .main25 #cg .ct.foco.vid{min-height:0}body #call .main25 #cg .ct.foco .cav{display:block!important}</style>');
})();
