/* @@JS_PAREAR — o MineHost encontra ESTA guia já aberta: mostra um aviso sobre a tela e, ao aceitar, conecta na hora (sem abrir outra guia) */
(()=>{const q=new URLSearchParams(location.search);if(q.get('prox')&&q.get('k'))return;
const B='http://127.0.0.1:47615';LNA.base=B;let aberto=0,no=0;try{no=+sessionStorage.getItem('mh_no')||0}catch(e){}
const css=document.createElement('style');css.textContent='#mhp{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:99999;width:min(420px,calc(100vw - 24px));padding:14px 16px;border-radius:14px;background:#1b1f2a;color:#fff;box-shadow:0 10px 40px #000a;font:500 14px system-ui,sans-serif;display:grid;gap:10px;border:1px solid #3fb97a}#mhp b{font-size:15px}#mhp div{display:flex;gap:8px;justify-content:flex-end}#mhp button{border:0;border-radius:9px;padding:8px 14px;font:600 13px system-ui;cursor:pointer;background:#2c3242;color:#fff}#mhp button.ok{background:#3fb97a;color:#06180e}';document.head.append(css);
function cartao(j){if(aberto)return;aberto=1;const d=document.createElement('div');d.id='mhp';
 d.innerHTML='<b>MineHost encontrou seu servidor</b><span></span><div><button id="mhp_n">Agora não</button><button class="ok" id="mhp_s">Conectar</button></div>';
 d.querySelector('span').textContent='“'+(j.n||'Servidor')+'” está ligado. Conectar o chat e a voz por proximidade nesta mesma guia?';document.body.append(d);
 d.querySelector('#mhp_n').onclick=()=>{no=1;try{sessionStorage.setItem('mh_no','1')}catch(e){}d.remove()};
 d.querySelector('#mhp_s').onclick=async()=>{const b=d.querySelector('#mhp_s');b.textContent='Conectando…';b.disabled=true;
  try{const r=await(await LNA.fetch(B+'/api/pair',{cache:'no-store'},true)).json();if(!r.ok||!r.port||!r.k)throw 0;
   const sala=(location.hash||'').replace(/^#/,'').split('~~~~')[0];
   const u=location.origin+location.pathname+'?prox='+r.port+'&k='+encodeURIComponent(r.k)+'&v='+(r.v||48)+'&c='+(r.c||24)+'&n='+encodeURIComponent(r.n||'Servidor')+'&j='+encodeURIComponent(r.j||'')+'&b='+encodeURIComponent(r.b||'')+'#'+sala+(r.pk?'~~~~'+r.pk:'');
   location.replace(u)}catch(e){b.textContent='Não deu: tente de novo';b.disabled=false}}}
async function olhar(){if(LNA.nopc||aberto||no||document.hidden)return;try{await LNA.ready;const st=LNA.state();if(st!='unknown'?st!='granted':!localStorage.getItem('mc_mh'))return;const j=await(await LNA.fetch(B+'/api/hello',{cache:'no-store'},false,true)).json();if(j&&j.ok&&j.match&&j.offer){const a=document.getElementById('app');if(a&&!a.hidden)cartao(j)}}catch(e){}}
/* 1ª vez no PC do dono: o Chrome só mostra o pedido de permissão depois de um toque; sem este botão o link puro nunca procurava o MineHost */
window.parearMH=async()=>{no=0;try{sessionStorage.removeItem('mh_no')}catch(e){}
 if(!await LNA.ask(B))return toast('Não achei o MineHost: deixe-o aberto, com o servidor ligado, e permita o acesso no Chrome');
 try{localStorage.setItem('mc_mh','1')}catch(e){}
 try{const j=await(await LNA.fetch(B+'/api/hello',{cache:'no-store'},true)).json();
  if(!j.match)return toast('O link do site configurado no MineHost é outro');
  if(!j.offer)return toast('MineHost encontrado. Ligue o servidor (ou ele já está conectado em outra janela)');
  const s=document.getElementById('sheet');s&&(s.hidden=true);aberto=0;cartao(j)}catch(e){toast('O MineHost não respondeu: tente de novo')}};
if(!LNA.nopc){setInterval(olhar,5000);setTimeout(olhar,1200)}})();
