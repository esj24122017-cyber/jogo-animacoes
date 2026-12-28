
/* @@JS_ANDROID — dentro do APK: botão Minecraft, salvar arquivos, segundo plano. No navegador: guarda o pedido de instalação. */
(()=>{
const APK_URL='https://github.com/resenhaax/resenhaax.github.io/releases/latest/download/Resenha.apk';
const A=window.ResenhaApp;
const mk=(t,css,h)=>{const e=document.createElement(t);if(css)e.style.cssText=css;if(h!=null)e.innerHTML=h;return e};
const ready=f=>document.body?f():addEventListener('DOMContentLoaded',f);
function toast(t){const d=mk('div','position:fixed;left:50%;bottom:90px;transform:translateX(-50%);max-width:86vw;padding:10px 14px;border-radius:12px;background:#1b1f2a;color:#fff;font:600 13px system-ui,sans-serif;z-index:100000;text-align:center',null);d.textContent=t;document.body.append(d);setTimeout(()=>d.remove(),2600)}
if(A){ready(()=>{
 const ICON='data:image/png;base64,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';
 /* escondido por padrão: liga em Configurações → Minecraft */
 const mcOn=()=>{try{return localStorage.getItem('mc_btn')=='1'}catch(e){return false}};
 let b=null;
 const abrir=()=>{let ok=false;try{ok=A.abrirMinecraft()}catch(e){}if(!ok)toast('Minecraft não encontrado. Segure o botão para escolher o app.')};
 const escolher=()=>{let l=[];try{l=JSON.parse(A.pacotes())}catch(e){}
  if(!l.length){toast('Nenhum Minecraft/launcher instalado');return}
  const o=mk('div','position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:100001;display:flex;align-items:center;justify-content:center;padding:20px');
  const c=mk('div','background:#1b1f2a;color:#fff;border-radius:16px;padding:16px;min-width:240px;display:flex;flex-direction:column;gap:8px;font:600 14px system-ui,sans-serif','<div style="opacity:.7;font-size:12px">Abrir com:</div>');
  l.forEach(x=>{const k=mk('button','border:0;border-radius:10px;padding:12px;background:'+(x.s?'#3ba55d':'#2d3242')+';color:#fff;font:inherit;text-align:left',null);k.textContent=x.n;k.onclick=()=>{try{A.escolherPacote(x.p)}catch(e){}o.remove();toast('Ok: '+x.n)};c.append(k)});
  o.append(c);o.onclick=e=>{if(e.target===o)o.remove()};document.body.append(o)};
 const criar=()=>{if(b)return;const bt=b=mk('button','position:fixed;right:10px;top:58%;z-index:9998;width:46px;height:46px;border-radius:14px;border:0;background:#1b1f2a url('+ICON+') center/cover no-repeat;box-shadow:0 2px 8px #0006;opacity:.92;touch-action:none;padding:0');
  bt.setAttribute('aria-label','Abrir Minecraft');document.body.append(bt);
  let sx=null,sy,ox,oy,drag=0,lp=0;
  bt.onpointerdown=e=>{sx=e.clientX;sy=e.clientY;const r=bt.getBoundingClientRect();ox=r.left;oy=r.top;drag=0;lp=setTimeout(()=>{lp=0;drag=2;escolher()},650);try{bt.setPointerCapture(e.pointerId)}catch(x){}};
  bt.onpointermove=e=>{if(sx==null||drag==2)return;const dx=e.clientX-sx,dy=e.clientY-sy;if(!drag&&Math.hypot(dx,dy)<8)return;drag=1;clearTimeout(lp);lp=0;bt.style.right='auto';bt.style.left=Math.max(0,Math.min(innerWidth-46,ox+dx))+'px';bt.style.top=Math.max(0,Math.min(innerHeight-46,oy+dy))+'px'};
  bt.onpointerup=()=>{clearTimeout(lp);if(sx!=null&&!drag)abrir();sx=null};
  bt.onpointercancel=()=>{clearTimeout(lp);sx=null}};
 const tirar=()=>{if(b){b.remove();b=null}};
 window.mcBtnOn=mcOn;
 window.mcBtnSet=v=>{try{localStorage.setItem('mc_btn',v?'1':'0')}catch(e){}try{A.definirBotaoMinecraft&&A.definirBotaoMinecraft(!!v)}catch(e){}v?criar():tirar()};
 if(mcOn())criar();try{A.definirBotaoMinecraft&&A.definirBotaoMinecraft(mcOn())}catch(e){}
 /* arquivos e fotos recebidos: salva em Downloads/Resenha */
 document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[download]');if(!a||!a.href)return;e.preventDefault();e.stopPropagation();
  (async()=>{try{const bl=await(await fetch(a.href)).blob();const fr=new FileReader();fr.onload=()=>{const d=String(fr.result);A.salvar(a.getAttribute('download')||'arquivo',bl.type||'',d.slice(d.indexOf(',')+1))};fr.readAsDataURL(bl)}catch(x){toast('Não consegui salvar o arquivo')}})()},true);
 /* avisa o app quando há call: ele segura CPU/Wi-Fi só nesse período */
 let on=false,asked=false;
 setInterval(()=>{let c=false;try{c=!!INCALL}catch(e){}if(!c){const e=document.getElementById('pxout');c=!!(e&&e.srcObject)}
  if(c!==on){on=c;try{A.emCall(c)}catch(e){}
   if(c&&!asked){asked=true;try{if(!localStorage.getItem('bat_ok')){localStorage.setItem('bat_ok','1');A.pedirBateria()}}catch(e){}}}},2000);
})}
/* no navegador: guarda o pedido de instalação para o convite do chat (js/chat/convite-app.js) */
if(!A)addEventListener('beforeinstallprompt',e=>{e.preventDefault();window.__pwa=e});
})();
