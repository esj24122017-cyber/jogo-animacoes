
/* LNA — única porta para o MineHost (127.0.0.1).
   O Chrome só deixa um site https falar com o PC da pessoa depois da permissão "loopback-network".
   Regras: (1) permissão negada = NENHUM pedido de rede (antes eram centenas de erros no console);
   (2) falhou = espera cada vez mais (0,8 s → 15 s) em vez de repetir a cada 80-400 ms;
   (3) um aviso só, com o passo a passo; (4) permissão/MineHost voltou = retoma sozinho. */
window.LNA=(()=>{
 const NAMES=['loopback-network','local-network-access'];
 /* celular, tablet e o APK não têm MineHost: nunca tentam falar com 127.0.0.1 nem mostram aviso. Só a guia host (?prox=) é exceção. */
 const NOPC=!/[?&]prox=/.test(location.search)&&(!!window.ResenhaApp||/Android|iPhone|iPad|iPod|Mobile|Silk/i.test(navigator.userAgent||'')||(navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent||'')));
 let pm=null,fails=0,until=0,box=null,hideUntil=0,tentou=0,base='';const subs=new Set;
 const init=(async()=>{for(const n of NAMES){try{pm=await navigator.permissions.query({name:n});break}catch(e){}}
  if(pm)pm.onchange=()=>{if(pm.state=='granted'){fails=0;until=0;tentou=0}hide();subs.forEach(f=>{try{f(pm.state)}catch(e){}})}})();
 const state=()=>pm?pm.state:'unknown';
 const err=(k,m)=>{const e=new Error('LNA '+m);e.lna=k;return e};
 function hide(){if(box){box.remove();box=null}}
 function aviso(){if(NOPC||Date.now()<hideUntil||!document.body)return;const st=state();
  const msg=st=='denied'?'O Chrome bloqueou o acesso ao MineHost neste PC. Clique no cadeado à esquerda do endereço → Configurações do site → “Acesso à rede local” (ou “Apps no dispositivo”) → Permitir. Depois recarregue a página.'
   :(st=='granted'||st=='unknown')?(fails>=3?'Não achei o MineHost neste PC. Abra o MineHost e deixe-o aberto: a conexão volta sozinha.':'')
   :'Para a voz por proximidade, toque em “Tentar de novo” e escolha “Permitir” no aviso do Chrome. O MineHost precisa estar aberto.';
  if(!msg){hide();return}
  if(!box){box=document.createElement('div');box.id='lnabox';box.style.cssText='position:fixed;left:12px;right:12px;bottom:12px;z-index:99999;max-width:440px;margin:auto;padding:14px;border-radius:12px;background:#1b1f2a;color:#fff;border:1px solid #f0b232;font:500 14px system-ui;display:grid;gap:10px';
   box.innerHTML='<p style="margin:0"></p><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" data-x="1">Agora não</button><button class="btn pr" data-x="2">Tentar de novo</button></div>';
   box.querySelector('[data-x="1"]').onclick=()=>{hideUntil=Date.now()+60000;hide()};box.querySelector('[data-x="2"]').onclick=()=>ask();document.body.append(box)}
  box.querySelector('p').textContent=msg}
 /* toque do usuário: único jeito garantido de o Chrome mostrar o pedido de permissão */
 async function ask(b){await init;if(NOPC)return false;if(b)base=b;if(!base)return false;fails=0;until=0;tentou=0;
  try{const r=await fetch(base+'/api/info',{cache:'no-store',targetAddressSpace:'loopback'});if(r.ok){hide();subs.forEach(f=>{try{f(state())}catch(e){}});return true}}catch(e){}
  fails=1;aviso();return false}
 async function lf(u,o,force,silent){await init;if(NOPC)throw err('celular','sem MineHost neste aparelho');const st=state();
  if(st=='denied'){silent||aviso();throw err('negado','permissão negada')}
  if(!force){if(st=='prompt'&&tentou){silent||aviso();throw err('gesto','precisa do toque do usuário')}
   if(Date.now()<until)throw err('espera','em espera')}
  try{const r=await fetch(u,Object.assign({},o,{targetAddressSpace:'loopback'}));fails=0;until=0;tentou=0;if(box&&state()!='denied')hide();return r}
  catch(e){fails++;if(state()=='prompt')tentou=1;until=Date.now()+Math.min(15000,400*2**Math.min(fails,6));if(!silent&&(fails>=3||state()!='granted'))aviso();throw e}}
 return{nopc:NOPC,fetch:lf,ask,state,aviso,hide,on:f=>subs.add(f),wait:()=>Math.max(0,until-Date.now()),
  blocked:()=>{const s=state();return s=='denied'||(s=='prompt'&&!!tentou)},set base(v){base=v},get base(){return base},ready:init}})();
