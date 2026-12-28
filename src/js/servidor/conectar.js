
/* @@JS_HUB — botão único "Conectar" (testa microfone, áudio, sala, servidor e nick, e já entra) + painel de calls ativas (link único) */
function micErro(e){const n=e&&e.name||'';if(!window.isSecureContext||!navigator.mediaDevices||n=='Insecure')return'O microfone só funciona em https ou localhost';if(n=='NotAllowedError'||n=='SecurityError')return'Microfone bloqueado: libere nas permissões do navegador';if(n=='NotFoundError'||n=='OverconstrainedError')return'Nenhum microfone encontrado';if(n=='NotReadableError'||n=='AbortError')return'O microfone está em uso por outro app';return'Microfone indisponível'}
(()=>{
let CONN=0;const sleep=ms=>new Promise(r=>setTimeout(r,ms)),HOSTQ=['127.0.0.1','localhost'].includes(location.hostname)&&/[?&]prox=/.test(location.search);
const nickOk=()=>/^[\w .]{3,16}$/.test(String(S.p&&S.p.mc||'').trim());
function status(t){let d=$('#cnx');if(!t){d&&d.remove();return}if(!d){d=document.createElement('div');d.id='cnx';document.body.append(d)}d.textContent=t}
/* UM botão: testa tudo e conecta. Começa SEM await para destravar o áudio dentro do toque (exigência do celular) */
async function conectar(m,btn){
 if(CONN)return;CONN=1;if(btn)btn.disabled=true;
 const say=t=>{status(t);const x=btn&&btn.querySelector&&btn.querySelector('.cx');if(x)x.textContent=t;else if(btn&&!x)btn.textContent=t};
 try{
  try{AC=AC||novoAC();AC.resume&&AC.resume();const b=AC.createBuffer(1,1,22050),s=AC.createBufferSource();s.buffer=b;s.connect(AC.destination);s.start(0);if(m=='p')proxSaida(AC)}catch(e){}
  say('Testando o microfone…');
  if(S.p.teste!='1'){let st;
   try{if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw{name:'Insecure'};
    st=await Promise.race([navigator.mediaDevices.getUserMedia(vozCons()),sleep(15000).then(()=>{throw{name:'AbortError'}})])}
   catch(e){return toast(micErro(e))}
   const tr=st.getAudioTracks()[0];if(!tr||tr.readyState!='live'){st.getTracks().forEach(t=>t.stop());return toast('Microfone indisponível')}
   window._preMic=st}
  say('Testando o áudio…');try{await AC.resume()}catch(e){}
  if(!RM&&S.p.teste!='1')return toast('Sem conexão com a sala. Verifique a internet e recarregue');
  if(RM&&RM.p2p&&RM.ok===0&&S.p.teste!='1'){say('Conectando à sala…');for(let i=0;i<24&&RM.ok===0;i++)await sleep(250);if(RM.ok===0)toast('Sala ainda sem conexão: seguindo e tentando em segundo plano')}
  if(m=='p'){say('Procurando o servidor…');
   for(let i=0;i<12&&!window.SRVST;i++)await sleep(250);if(!srvOn())return toast('Servidor não encontrado: o dono precisa deixar o MineHost aberto com o servidor ligado');
   if(!nickOk())return toast('Digite seu nick do jogo');
   const n=String(S.p.mc).trim().replace(/ /g,'_');S.p.mc=n.replace(/^\./,'');save();PN=n}
  say('Conectando…');await go(m,null);
  if(INCALL){const s=$('#sheet');s&&(s.hidden=true)}
 }catch(e){console.warn('conectar',e);toast('Não consegui conectar: '+(e&&e.message||'erro'))}
 finally{CONN=0;status('');if(window._preMic){window._preMic.getTracks().forEach(t=>t.stop());window._preMic=null}if(btn)btn.disabled=false}}
window.conectar=conectar;
const peersIn=m=>(typeof PEERS!='undefined'&&PEERS||[]).filter(p=>!p.isMe&&p.presence&&p.presence.call==m).length+(INCALL&&CM==m?1:0);
function hubRows(){const sv=window.SRVST,on=!!(sv&&sv.on),np=peersIn('p'),nn=peersIn('n'),pl=n=>n+(n==1?' pessoa':' pessoas');
 const r=[{m:'p',i:'radar',t:'Call por proximidade',d:INCALL&&CM=='p'?'Você está nela':on?'Servidor ligado · '+(np?pl(np):'ninguém ainda'):(sv?'Servidor desligado':'Procurando o servidor…'),off:!!(sv&&!sv.on&&!HOSTQ),n:np+(on?.5:0)},
  {m:'n',i:'phone',t:'Call normal',d:INCALL&&CM=='n'?'Você está nela':nn?pl(nn)+' na call':'Ninguém ainda · toque para iniciar',off:false,n:nn}];
 return r.sort((a,b)=>b.n-a.n)}
function hub(){const w=document.createElement('div');w.className='cpk hub';
 const draw=()=>{const rows=hubRows(),sig=JSON.stringify(rows.map(r=>[r.m,r.d,r.off,INCALL&&CM==r.m]));if(w._s===sig)return;w._s=sig;w.innerHTML='';rows.forEach(r=>{const me=INCALL&&CM==r.m,b=document.createElement('button');b.className='btn'+(me?' on':'');b.disabled=r.off;
  b.innerHTML=`<span class="ci">${ic(r.i,24)}</span><span><b>${r.t}</b><small>${esc(r.d)}</small></span><b class="cx">${me?'Voltar':'Conectar'}</b>`;
  b.onclick=()=>{if(me){$('#sheet').hidden=true;return openCall()}if(INCALL)hang();if(r.m=='p'&&!nickOk())return nickSheet();conectar(r.m,b)};w.append(b)});
  if(window.parearMH&&!LNA.nopc&&!(window.SRVST&&SRVST.on)){const h=document.createElement('button');h.className='btn';h.textContent='Sou o dono: conectar o MineHost deste PC';h.onclick=()=>parearMH();w.append(h)}};
 draw();sheet('Calls ativas',w);
 const t=setInterval(()=>{if($('#sheet').hidden||!w.isConnected){clearInterval(t);return}if(!CONN)draw()},1500)}
function nickSheet(){const w=document.createElement('div');w.className='cpk';
 w.innerHTML=`<label><small class="mu">Seu nick no Minecraft</small><input class="in" id="pnk" maxlength="16" value="${esc(S.p.mc||'')}"></label><button class="btn pr" id="pgo"><span class="cx">Conectar</span></button>`;
 sheet('Seu nick no jogo',w);$('#pgo').onclick=e=>{const n=$('#pnk').value.trim();if(!/^[\w .]{3,16}$/.test(n))return toast('Digite seu nick do jogo');S.p.mc=n.replace(/^\./,'');save();conectar('p',e.currentTarget)}}
callPick=function(m){if(INCALL){if(CM==m)return openCall();hang()}if(m=='p'&&!nickOk())return nickSheet();conectar(m)};
callMenu=function(){hub()};
/* link único: ao abrir, mostra a call por proximidade e as outras que estiverem ativas (1 vez por visita; sempre com ?call=1) */
let armed=0;const arm=()=>{if(armed)return;armed=1;setTimeout(()=>{try{if(INCALL||BLK||!S.p)return;const want=new URLSearchParams(location.search).get('call')=='1',act=peersIn('p')||peersIn('n')||(window.SRVST&&SRVST.on);
 if(!want&&(!act||sessionStorage.getItem('hub_seen')))return;try{sessionStorage.setItem('hub_seen','1')}catch(e){}hub()}catch(e){}},4500)};
const st4=start;start=(...a)=>{const r=st4(...a);arm();return r};
document.head.insertAdjacentHTML('beforeend','<style>#cnx{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:9999;background:#111c;color:#fff;padding:10px 16px;border-radius:20px;font-weight:600;font-size:14px;max-width:90vw;text-align:center;pointer-events:none}.hub .btn{display:flex;align-items:center;gap:12px;text-align:left;width:100%;padding:14px}.hub .btn .cx{margin-left:auto;background:var(--ac,#1f6bff);color:#fff;padding:8px 14px;border-radius:10px;font-size:14px;white-space:nowrap}.hub .btn:disabled{opacity:.5}.hub small{display:block;opacity:.75;font-weight:400}</style>');
})();
