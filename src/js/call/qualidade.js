/* @@JS_QUALIDADE — modos de qualidade, luz na borda ao compartilhar a tela e modo leve automático */
(()=>{
const ler_=()=>{try{const v=localStorage.getItem('rs_qual');return v=='media'||v=='leve'?v:'alta'}catch(e){return'alta'}};
/* desempenho automático: opcional, começa desligado */
window.AUTODES=(()=>{try{return localStorage.getItem('rs_autodes')=='1'}catch(e){return false}})();
let modo=ler_(),fraco=false,ruins=0,trilha=null,aplicado='';
const nivel=()=>window.ECO?'leve':window.AUTODES&&fraco?'leve':modo;
const TELA={alta:[1920,1080,30],media:[1280,720,30],leve:[1280,720,15]};
document.head.insertAdjacentHTML('beforeend',`<style>
#luz{position:fixed;inset:0;z-index:2147483000;pointer-events:none;--a:#1f6bffcc;--b:#9b5cffcc;
background:linear-gradient(180deg,var(--a),transparent) top/100% 26px,linear-gradient(0deg,var(--b),transparent) bottom/100% 26px,linear-gradient(90deg,var(--b),transparent) left/26px 100%,linear-gradient(270deg,var(--a),transparent) right/26px 100%;background-repeat:no-repeat;border:2px solid #6d7dff}
#luz[hidden]{display:none}
@keyframes luz{50%{opacity:.55;filter:hue-rotate(45deg)}}
body.q-media #luz{animation:none}
body.q-leve #luz{animation:none;background:none;border-width:3px}
html body.q-leve *,html body.q-leve *::before,html body.q-leve *::after{animation:none!important;transition:none!important;backdrop-filter:none!important;box-shadow:none!important;text-shadow:none!important}
html body.q-leve .fx-rip{display:none!important}
@media(prefers-reduced-motion:reduce){#luz{animation:none}}</style>`);
const luz=document.createElement('div');luz.id='luz';luz.hidden=true;document.body.append(luz);
function aplicar(){const n=nivel(),s=VID.scr,t=s&&s.getVideoTracks()[0];
 luz.hidden=!t;
 ['alta','media','leve'].forEach(k=>document.body.classList.toggle('q-'+k,k==n));
 if(t&&!s._nat&&(t!==trilha||n!=aplicado)){trilha=t;aplicado=n;const[w,h,f]=TELA[n];t.applyConstraints({width:{max:w},height:{max:h},frameRate:{max:f}}).catch(()=>{})}}
setInterval(aplicar,2000);aplicar();
/* automático: duas medições seguidas abaixo de 40 quadros por segundo ligam o modo leve até fechar o app */
setInterval(()=>{if(!window.AUTODES||fraco||modo=='leve'||document.hidden)return;let n=0;const t0=performance.now();
 const q=t=>{n++;if(t-t0<2000)return requestAnimationFrame(q);if(!window.AUTODES||document.hidden||t-t0>4000)return;ruins=n*1000/(t-t0)<40?ruins+1:0;
  if(ruins>=2){fraco=true;aplicar();toast('Modo leve ligado para o app rodar melhor')}};requestAnimationFrame(q)},8000);
window.QUAL={get:()=>modo,set:v=>{modo=v;ruins=0;fraco=false;try{localStorage.setItem('rs_qual',v)}catch(e){}aplicar()},
 auto:v=>{window.AUTODES=!!v;ruins=0;fraco=false;try{localStorage.setItem('rs_autodes',v?'1':'0')}catch(e){}aplicar()}};
})();
