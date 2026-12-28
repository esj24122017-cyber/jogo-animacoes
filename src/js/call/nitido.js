/* @@JS_NITIDO — Ultra nitidez: quem assiste amplia o vídeo até o tamanho da própria tela, quadro a quadro, na placa de vídeo.
   Reconstrução bicúbica, contorno alisado e nitidez por contraste. Não muda brilho nem cor. Não usa internet a mais. */
(()=>{
const cel=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
let on=!cel;try{const s=localStorage.getItem('rs_ultra');if(s)on=s=='1'}catch(e){}
document.head.insertAdjacentHTML('beforeend',`<style>.stage25{position:relative}.nitc{position:absolute;pointer-events:none}body.cam-mir .stage25.me .nitc{transform:scaleX(-1)}
#nit-bt{position:absolute;right:10px;top:10px;z-index:5;border:1px solid #fff3;border-radius:99px;padding:8px 14px;background:#111d;color:#fff;font:700 13px inherit;cursor:pointer}#nit-bt[aria-pressed=true]{background:#1f6bff}</style>`);
const bt=document.createElement('button');bt.id='nit-bt';bt.type='button';bt.textContent='Ultra nitidez';
const FS=`precision mediump float;varying vec2 v;uniform sampler2D a;uniform vec2 sz;
vec3 t(vec2 p){return texture2D(a,p/sz).rgb;}
float l(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){vec2 p=v*sz,c=floor(p-.5)+.5,f=p-c;
vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,m=c+w2/w,i=c-1.,o=c+2.;
vec3 r=(t(vec2(i.x,i.y))*w0.x+t(vec2(m.x,i.y))*w.x+t(vec2(o.x,i.y))*w3.x)*w0.y
+(t(vec2(i.x,m.y))*w0.x+t(vec2(m.x,m.y))*w.x+t(vec2(o.x,m.y))*w3.x)*w.y
+(t(vec2(i.x,o.y))*w0.x+t(vec2(m.x,o.y))*w.x+t(vec2(o.x,o.y))*w3.x)*w3.y;
vec3 n=t(p-vec2(0.,1.)),s=t(p+vec2(0.,1.)),e=t(p+vec2(1.,0.)),q=t(p-vec2(1.,0.));
vec2 g=vec2(l(e)-l(q),l(s)-l(n));float forte=smoothstep(.06,.25,length(g));
vec2 d=vec2(-g.y,g.x)/(length(g)+1e-4)*.6;r=mix(r,(t(p+d)+t(p-d))*.5,forte*.35);
vec3 mn=min(r,min(min(n,s),min(e,q))),mx=max(r,max(max(n,s),max(e,q)));
float amp=sqrt(clamp(l(min(mn,1.-mx))/max(l(mx),.02),0.,1.));
float det=l(r)-l(n+s+e+q)*.25;det=sign(det)*max(abs(det)-.006,0.);
r+=clamp(det*(.7+1.1*amp),-.09,.09);
gl_FragColor=vec4(clamp(r,mn-.025,mx+.025),1.);}`;
let cv=null,gl=null,uSz,video=null,id=0,lento=0,esc=1,falhou=false;
const rvfc='requestVideoFrameCallback' in HTMLVideoElement.prototype;
function criar(){cv=document.createElement('canvas');cv.className='nitc';cv.hidden=true;gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl)throw Error('sem WebGL');
 const P=gl.createProgram();[[gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}'],[gl.FRAGMENT_SHADER,FS]].forEach(([k,src])=>{const o=gl.createShader(k);gl.shaderSource(o,src);gl.compileShader(o);gl.attachShader(P,o)});
 gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error('shader');gl.useProgram(P);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(q=>gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);uSz=gl.getUniformLocation(P,'sz')}
function limpa(){if(video&&id){rvfc?video.cancelVideoFrameCallback(id):clearTimeout(id)}id=0;video=null;if(cv){cv.hidden=true;cv.remove()}}
function parar(msg){on=false;limpa();bt.setAttribute('aria-pressed',false);toast(msg)}
function pintar(v){const W=v.videoWidth,H=v.videoHeight;if(!W||document.hidden)return;
 const t0=performance.now(),cs=getComputedStyle(v),bw=v.offsetWidth*devicePixelRatio,bh=v.offsetHeight*devicePixelRatio;
 /* tamanho automático: o da tela de quem assiste (até 4K), menor se o aparelho não aguentar */
 let k=(cs.objectFit=='cover'?Math.max:Math.min)(bw/W,bh/H);k=Math.max(1,Math.min(k,3840/W,2160/H))*esc;
 const w=Math.round(W*k),h=Math.round(H*k);if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}
 Object.assign(cv.style,{left:v.offsetLeft+'px',top:v.offsetTop+'px',width:v.offsetWidth+'px',height:v.offsetHeight+'px',objectFit:cs.objectFit,borderRadius:cs.borderRadius});
 gl.viewport(0,0,w,h);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,v);gl.uniform2f(uSz,W,H);gl.drawArrays(gl.TRIANGLES,0,3);cv.hidden=false;
 lento=performance.now()-t0>25?lento+1:Math.max(0,lento-1);
 if(lento>30){lento=0;if(esc>.7)esc=.7;else parar('Ultra nitidez desligada: este aparelho ficou lento')}}
function laco(v){const f=()=>{if(video!==v)return;try{pintar(v)}catch(e){falhou=true;return parar('Ultra nitidez não funciona neste aparelho')}if(video===v)laco(v)};
 id=rvfc?v.requestVideoFrameCallback(f):setTimeout(f,33)}
function passo(){const st=document.querySelector('#call .stage25'),v=st&&st.querySelector('video');
 if(!v||!st.classList.contains('vid')){bt.remove();limpa();return}
 if(bt.parentNode!==st)st.append(bt);bt.setAttribute('aria-pressed',on);
 if(!on||falhou||document.body.classList.contains('q-leve'))return limpa();
 if(!cv||gl.isContextLost())criar();
 if(video!==v||cv.parentNode!==st){limpa();video=v;v.after(cv);laco(v)}}
bt.onclick=e=>{e.stopPropagation();on=!on;lento=0;esc=1;falhou=false;try{localStorage.setItem('rs_ultra',on?'1':'0')}catch(x){}passo();toast(on?'Ultra nitidez ligada':'Ultra nitidez desligada')};
setInterval(()=>{try{passo()}catch(e){falhou=true;limpa()}},500);
})();
