
/* Ao entrar pelo navegador, o chat mostra uma mensagem com os botões para baixar o app. */
(()=>{
if(window.ResenhaApp||window.ResenhaPC||navigator.standalone||matchMedia('(display-mode: standalone)').matches)return;
const base='https://github.com/resenhaax/resenhaax.github.io/releases/latest/download/';
const apk=base+'Resenha.apk',exe=base+'Resenha-Setup.exe',portatil=base+'Resenha-PC.exe';
const ua=navigator.userAgent,android=/Android/i.test(ua),ios=/iPhone|iPad|iPod/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),win=/Windows/i.test(ua);
const L=$('#list');let fechado=false;
const c=document.createElement('div');c.className='convite';
c.innerHTML=`<img src="icone-192.png" alt=""><div><span class="msis"><b>Resenha</b><i class="selo">app</i></span><div class="cv-card"><p>Tem app do Resenha para celular e PC.</p><div class="cv-a"><button type="button" class="cv-b">Dar uma olhada</button><button type="button" class="cv-x">Agora não</button></div></div></div>`;
c.onclick=e=>e.stopPropagation();
/* o chat é redesenhado inteiro às vezes: recoloca o convite no fim */
const por=()=>{if(fechado||window.CHN=='mc'||L.firstChild===c)return;L.prepend(c)};
const obs=new MutationObserver(por);obs.observe(L,{childList:true});
const sair=()=>{fechado=true;obs.disconnect();c.remove()};
c.querySelector('.cv-b').onclick=()=>baixarResenha();
c.querySelector('.cv-x').onclick=sair;
addEventListener('appinstalled',sair);
por();
/* campo "Baixar o Resenha" do menu: continua ali mesmo depois do "Agora não" */
window.baixarResenha=()=>{document.getElementById('pgbx')?.remove();const w=document.createElement('div');w.id='pgbx';
 const m=document.getElementById('pcs'),pc=innerWidth>=900&&m;w.style.left=(pc?m.getBoundingClientRect().right:0)+'px';
 const ua=navigator.userAgent,so=/Android/i.test(ua)?'a':/iPhone|iPad/i.test(ua)?'i':'w';
 const main={a:['Baixar para Android',apk],w:['Baixar para Windows',exe],i:['Como instalar no iPhone','#pg-so']}[so];
 const dl=(k,t,d,href,cta)=>`<li${k==so?' class="eu"':''}><div><b>${t}</b><small>${d}</small></div>${href?`<a href="${href}" rel="noopener">${cta}</a>`:''}</li>`;
 const ft=(t,d)=>`<div><b>${t}</b><small>${d}</small></div>`;
 w.innerHTML=`<header>Baixar o Resenha<button class="btn">Voltar</button></header><div class="pgl">
 <section class="hero"><div><h1>A call da galera do Minecraft, direto no seu aparelho.</h1><p>Chat no canal Geral, chamadas de voz e vídeo e aviso de quando o servidor liga.</p><a class="cta" href="${main[1]}" rel="noopener">${main[0]}</a></div>
 <div class="mock" aria-hidden="true"><em>Call no Geral</em><span><i>M</i><i>D</i><i>J</i></span><u></u></div></section>
 <section class="ft">${ft('Calls com a tela apagada','No Android a conversa continua enquanto o celular está bloqueado.')}${ft('Sempre à mão no PC','No Windows o app fica na bandeja, pronto para abrir.')}${ft('Aviso do servidor','Saiba quando ligou e entre na call por proximidade.')}</section>
 <section id="pg-so"><h2>Escolha o seu aparelho</h2><ul>${dl('a','Android','Arquivo APK. Se o celular pedir, permita instalar desta fonte.',apk,'Baixar APK')}${dl('w','Windows','Instalador recomendado.',exe,'Baixar instalador')}${dl('p','Windows sem instalação','Use se o instalador não abrir.',portatil,'Baixar portátil')}${dl('i','iPhone e iPad','No Safari, toque em Compartilhar e em “Adicionar à Tela de Início”.')}</ul></section></div>`;
 const h=w.querySelector('.cta');if(so=='i')h.onclick=e=>{e.preventDefault();w.querySelector('#pg-so').scrollIntoView({behavior:'smooth'})};
 w.querySelector('button').onclick=()=>w.remove();document.body.append(w)};
addEventListener('click',e=>{if(e.target.closest('#pcs [data-a]:not([data-a=baixar])'))document.getElementById('pgbx')?.remove()},true);
})();
