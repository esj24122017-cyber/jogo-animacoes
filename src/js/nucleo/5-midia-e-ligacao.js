/* @@JS_MEDIA */
function pick(e){const f=e.target.files[0];if(!f)return;if(f.type.startsWith('image/')&&e.target.dataset.k=='img')shrink(f,600,s=>s.length>LM.mb?shrink(f,360,x=>send({type:'img',src:x}),.6):send({type:'img',src:s}));else{if(f.size>LM.mb*.74)return toast('Arquivo acima de '+LM.mb/1e3+' KB');const r=new FileReader();r.onload=()=>send({type:'file',fn:f.name.slice(0,60),sz:Math.ceil(f.size/1e3)+' KB',src:r.result});r.readAsDataURL(f)}}
async function rec(){if(window.CHN=='mc')return;const b=$('#side');if(R){R.stop();return}if(window._abrindo)return;window._abrindo=1;let s;try{s=await navigator.mediaDevices.getUserMedia(vozCons())}catch(e){return toast('Microfone indisponível')}finally{window._abrindo=0}
const c=[];R=new MediaRecorder(s,{audioBitsPerSecond:24000});R.ondataavailable=e=>c.push(e.data);R.onstop=()=>{const no=R&&R._no;s.getTracks().forEach(t=>t.stop());const bl=new Blob(c,{type:R.mimeType});R=null;b.classList.remove('rec');ui();if(no)return;const r=new FileReader();r.onload=()=>send({type:'audio',src:r.result});r.readAsDataURL(bl)};R.start();const atual=R;setTimeout(()=>{if(R===atual&&R.state=='recording'){toast('Limite do áudio atingido');R.stop()}},Math.max(10,Math.floor(LM.mb/4300))*1000);b.classList.add('rec');b.innerHTML=ic('stop',22)}

/* @@JS_CALL */
const ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302','stun:stun.cloudflare.com:3478']},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}],iceCandidatePoolSize:2,bundlePolicy:'max-bundle'},COL=['#3b4a6b','#5b3b6b','#2f6b4f','#6b4a2f','#6b2f3f','#2f5f6b'];
/* TURN do projeto (src/dados/rede.json): vale para todos e substitui o retransmissor público */
try{const x=JSON.parse(document.getElementById('cfg-rede').textContent);if(x&&Array.isArray(x.iceServers)&&x.iceServers.length)ICE.iceServers=[ICE.iceServers[0],...x.iceServers]}catch(e){console.warn('rede.json',e)}
try{const x=JSON.parse(localStorage.getItem('rs_ice')||'null');if(x&&Array.isArray(x.iceServers)&&x.iceServers.length)ICE.iceServers=x.iceServers.concat(ICE.iceServers)}catch(e){}/* TURN próprio: localStorage.rs_ice = '{"iceServers":[{"urls":"turn:...","username":"...","credential":"..."}]}' */
let CM='n',PN='',PX=null,MIC=null,VR={},INCALL=0,LS=null,PC={},VS={},LV={},XS=[],VID={},MUTED=0,AC=null,CI,WD;
const hcol=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return COL[h%COL.length]};
const myPeer=()=>{const m=PEERS.find(p=>p.isMe);return m&&m.peer},sig=(to,k,d)=>{if(!RM||!d)return;try{RM.emit('rtc',{to,k,d:k=='ice'?{candidate:d.candidate,sdpMid:d.sdpMid,sdpMLineIndex:d.sdpMLineIndex,usernameFragment:d.usernameFragment}:{type:d.type,sdp:d.sdp}})}catch(e){console.warn('sig',e)}};
/* Android: nível de quem fala lido direto do receptor WebRTC (level() só conhece o próprio microfone) */
const nivelRx=r=>()=>Math.min(1,((r.getSynchronizationSources()[0]||{}).audioLevel||0)*4);
function level(s){if(LEVE)return()=>window._meuNivel||0;try{AC=AC||novoAC();const an=AC.createAnalyser();an.fftSize=256;const so=AC.createMediaStreamSource(s);so.connect(an);const b=new Uint8Array(an.fftSize),f=()=>{an.getByteTimeDomainData(b);let m=0;for(const v of b)m+=(v-128)**2;return Math.min(1,Math.sqrt(m/b.length)/30)};f.stop=()=>{try{so.disconnect()}catch(e){}};return f}catch(e){return()=>0}}
/* anti-corte: RED manda uma cópia do áudio anterior junto (cobre pacote perdido); 160 ms de folga no receptor cobre a oscilação da rede */
function usaRed(pc){try{const c=RTCRtpReceiver.getCapabilities('audio').codecs,red=c.filter(x=>/\/red$/i.test(x.mimeType));if(!red.length)return;const ord=[...red,...c.filter(x=>!red.includes(x))];pc.getTransceivers().forEach(t=>{if(t.sender.track&&t.sender.track.kind=='audio'&&t.setCodecPreferences)t.setCodecPreferences(ord)})}catch(e){}}
function folga(r,ms=160){try{if(r._ms===ms)return;r._ms=ms;if('jitterBufferTarget'in r)r.jitterBufferTarget=ms;else r.playoutDelayHint=ms/1000}catch(e){}}
/* rota DIRETA primeiro: a ligação nasce só com STUN; o servidor de retransmissão (TURN) só entra se em 6 s não conectar direto */
const semRelay=()=>({...ICE,iceServers:ICE.iceServers.filter(s=>![].concat(s.urls).some(u=>/^turns?:/i.test(u)))});
function liberaRelay(pc){if(pc._tr||pc.connectionState=='connected'||pc.signalingState=='closed')return;pc._tr=1;try{pc.setConfiguration(ICE);if(pc._i)pc.restartIce()}catch(e){console.warn('relay',e)}}
async function mkpc(pid,init){if(PC[pid]&&PC[pid].signalingState!='closed')return PC[pid];const pc=new RTCPeerConnection(semRelay());PC[pid]=pc;setTimeout(()=>{if(PC[pid]===pc)liberaRelay(pc)},3000);pc._i=init;pc._q=(CEDO[pid]||[]).splice(0);pc._mk=0;pc._pol=String(myPeer()||'')>String(pid);window.pongDC&&pongDC(pc,pid);LS.getTracks().forEach(t=>pc.addTrack(t,LS));XS.forEach(s=>s.getTracks().forEach(t=>pc.addTrack(t,s)));usaRed(pc);
pc.onicecandidate=e=>e.candidate&&sig(pid,'ice',e.candidate);
pc.onnegotiationneeded=async()=>{if(!(pc._i||pc._d))return;try{pc._mk=1;const o=await pc.createOffer();if(pc.signalingState!='stable')return;o.sdp=OPUS(o.sdp);await pc.setLocalDescription(o);sig(pid,'offer',pc.localDescription)}catch(e){console.warn('offer',e)}finally{pc._mk=0}};
pc.oniceconnectionstatechange=()=>{const st=pc.iceConnectionState;clearTimeout(pc._rt);if(/connected|failed|disconnected/.test(st))rlog('voz com '+(pres(pid).u||'amigo')+': '+({connected:'conectada',failed:'falhou',disconnected:'caiu'}[st]),st=='failed');if(st=='failed'){liberaRelay(pc);try{pc.restartIce()}catch(x){}}else if(st=='disconnected')pc._rt=setTimeout(()=>{if(pc.iceConnectionState=='disconnected'){try{pc.restartIce()}catch(x){}}},3000)};
pc.ontrack=e=>{const s=e.streams[0];if(!s)return;if(e.track.kind=='audio')folga(e.receiver);if(e.track.kind=='video'){VS[pid]=s;const off=()=>{delete VS[pid];callUi()};e.track.onended=off;e.track.onmute=off;e.track.onunmute=()=>{VS[pid]=s;callUi()};callUi()}else if(CM=='p'){try{podeLigar()&&AC&&AC.resume()}catch(x){}VR[pid]&&VR[pid].parar();VR[pid]=criarVozRemota(AC,s);LV[pid]&&LV[pid].stop&&LV[pid].stop();LV[pid]=LEVE?nivelRx(e.receiver):level(s);proxTick()}else{let a=document.getElementById('a'+pid);if(!a){a=document.createElement('audio');a.id='a'+pid;a.autoplay=true;a.playsInline=true;document.body.append(a)}a.srcObject=s;a.play&&a.play().catch(()=>{});LV[pid]=LEVE?nivelRx(e.receiver):level(s)}};return pc}
const CEDO={},RQ={},PC0={},flush=async pc=>{const q=pc._q.splice(0);for(const c of q)await pc.addIceCandidate(c).catch(()=>{})};
function dropPC(k){VR[k]&&(VR[k].parar(),delete VR[k]);try{PC[k]&&PC[k].close()}catch(e){}delete PC[k];delete VS[k];LV[k]&&LV[k].stop&&LV[k].stop();delete LV[k];const e=document.getElementById('a'+k);e&&e.remove()}
/* some da sala (troca de host, queda curta): espera 8 s antes de derrubar; saiu da call de verdade: derruba na hora */
function cleanPC(){Object.keys(PC).forEach(k=>{if(sameCall(k)){PC[k]._gone=0;return}if(!PEERS.some(p=>p.peer==k&&!p.isMe)){const pc=PC[k];pc._gone=pc._gone||Date.now();if(Date.now()-pc._gone<8000)return}dropPC(k)})}
function retomaAudio(){document.querySelectorAll('audio').forEach(a=>{if(a.srcObject&&a.paused)a.play().catch(()=>{})})}
['pointerdown','keydown'].forEach(ev=>addEventListener(ev,()=>{if(!INCALL)return;retomaAudio();try{podeLigar()&&AC&&AC.state!='running'&&AC.resume().catch(()=>{})}catch(e){}},true));
function watch(){if(!INCALL)return;try{if(podeLigar()&&AC&&AC.state!='running')AC.resume().catch(()=>{})}catch(e){}cleanPC();retomaAudio();MIC&&MIC.religar&&MIC.religar();PEERS.forEach(p=>{if(p.isMe||!sameCall(p.peer))return;const k=p.peer,pc=PC[k];if(!pc){PC0[k]=PC0[k]||Date.now();if(Date.now()-PC0[k]>4000){delete PC0[k];mkpc(k,true).catch(()=>{})}return}delete PC0[k];if(pc.connectionState=='failed'){pc._f=pc._f||Date.now();if(Date.now()-pc._f>6000){dropPC(k);mkpc(k,true).catch(()=>{})}}vigia(k,pc)})}
/* v5.2.13 — VIGIA DA VOZ: antes, se a rota ficava lenta (relay) ou a conexão travava, só sair e entrar na call resolvia.
   Agora, a cada 2 s, cada ligação é conferida (estado, pacotes chegando, atraso do buffer, ida e volta). Problema por ~6 s =
   1º tenta renegociar a rota (restartIce); se voltar, recria a ligação sozinha (o outro lado é avisado por 'reset'). Tudo vai para o Log do MineHost. */
const RESET={};
function recria(k,why){const n=Date.now(),u=pres(k).u||'amigo',h=RESET[k]=(RESET[k]||[]).filter(t=>n-t<300000);
 if(h.length&&n-h[h.length-1]<20000)return;
 if(h.length>=4){rlog('voz com '+u+': a rota continua ruim ('+why+'). Configure um TURN próprio (rs_ice) para melhorar.',1);return}
 h.push(n);rlog('voz com '+u+': recriando ('+why+')',0);try{sig(k,'reset',{r:1})}catch(e){}dropPC(k);PC0[k]=n-3500}
function cura(k,pc,why){const n=Date.now(),u=pres(k).u||'amigo';if(pc._cura&&n-pc._cura<15000)return;pc._cura=n;
 if(!pc._ri||n-pc._ri>45000){pc._ri=n;rlog('voz com '+u+': '+why+'; renegociando a rota',0);try{pc.restartIce()}catch(e){}return}
 recria(k,why)}
async function qStats(pc){const r={};try{const st=await pc.getStats(),rep={};let pid=null;st.forEach(s=>{rep[s.id]=s;if(s.type=='transport'&&s.selectedCandidatePairId)pid=s.selectedCandidatePairId;
 if(s.type=='inbound-rtp'&&(s.kind||s.mediaType)=='audio'){r.pk=s.packetsReceived;r.pl=s.packetsLost;r.jd=s.jitterBufferDelay;r.je=s.jitterBufferEmittedCount}});
 st.forEach(s=>{if(s.type=='remote-inbound-rtp'&&(s.kind||s.mediaType)=='audio')r.ol=s.fractionLost});
 let cp=pid&&rep[pid];if(!cp)st.forEach(s=>{if(s.type=='candidate-pair'&&(s.selected||(s.nominated&&s.state=='succeeded')))cp=cp||s});
 if(cp){r.rtt=cp.currentRoundTripTime;const a=rep[cp.localCandidateId],b=rep[cp.remoteCandidateId];r.tl=a&&a.candidateType;r.tr=b&&b.candidateType}}catch(e){}return r}
/* qualidade da ligação (como as barrinhas do Discord): perda nos dois sentidos + ida e volta. _nivel aparece no cartão; _fraca faz o envio ficar mais leve */
function medeSinal(pc,q,s){let perda=s.ol||0;
 if(s.pk!=null&&s.pl!=null){if(q.lp!=null){const rec=s.pk-q.lr,per=Math.max(0,s.pl-q.lp);if(rec+per>20)perda=Math.max(perda,per/(rec+per))}q.lr=s.pk;q.lp=s.pl}
 const rtt=s.rtt||0;pc._nivel=perda>.08||rtt>.4?1:perda>.03||rtt>.2?2:3;pc._relay=s.tl=='relay'||s.tr=='relay';pc._ms=s.rtt!=null?Math.round(rtt*1000):null;pc._perda=perda;
 /* entra no modo leve após 2 medições ruins e só sai após 5 boas, para não ficar alternando */
 if((s.ol||0)>.06||rtt>.4){q.boa=0;if((q.ruim=(q.ruim||0)+1)>=2)pc._fraca=1}else{q.ruim=0;if((q.boa=(q.boa||0)+1)>=5)pc._fraca=0}
 /* rede boa = pouco atraso; perdendo pacote = mais folga (sobe na hora, desce aos poucos) */
 const quer=pc._fraca?300:perda>.03?220:140;q.alvo=quer>=(q.alvo||140)?quer:Math.max(quer,q.alvo-10);
 pc.getReceivers().forEach(r=>{if(r.track&&r.track.kind=='audio')folga(r,q.alvo)})}
function pintaSinal(){if(!INCALL||document.hidden)return;
 const vivas=Object.values(PC).filter(p=>p.connectionState=='connected'&&p._ms!=null).sort((x,y)=>x._ms-y._ms),meio=vivas[vivas.length>>1];
 document.querySelectorAll('#cg .ct[data-k],#call .stage25[data-k]:not([data-k=""])').forEach(t=>{const eu=t.dataset.k=='me',pc=eu?meio:PC[t.dataset.k];let e=t.querySelector('.sinal');
 if(!pc&&!eu){e&&e.remove();return}
 if(!e){e=document.createElement('small');e.className='sinal';t.append(e)}
 const on=pc&&(eu||pc.connectionState=='connected'),n=on?pc._nivel||0:0;
 const txt=!on||!n?'':(pc._ms!=null?pc._ms+' ms':'')+(!eu&&pc._relay?' · via servidor':'');
 const chave=n+txt;if(e.dataset.s===chave)return;e.dataset.s=chave;const cor=['#888','#ff6b6b','#f0b232','#4ade80'][n];
 e.innerHTML='<span style="display:flex;align-items:flex-end;gap:2px;height:11px">'+[5,8,11].map((h,i)=>'<i style="width:3px;border-radius:1px;height:'+h+'px;background:'+(i<n?cor:'#fff3')+'"></i>').join('')+'</span><span>'+txt+'</span>';
 e.title=n?'Conexão '+['','fraca','média','boa'][n]:''})}
setInterval(pintaSinal,1000);
/* trocou de Wi-Fi para dados móveis (ou a internet voltou): procura a rota nova na hora, sem esperar a ligação cair */
let trocaT=0;const trocouRede=()=>{clearTimeout(trocaT);trocaT=setTimeout(()=>{if(INCALL)Object.values(PC).forEach(pc=>{try{pc.restartIce()}catch(e){}})},800)};
addEventListener('online',trocouRede);
{const c=navigator.connection;if(c&&c.addEventListener){let tipo=c.type;c.addEventListener('change',()=>{if(c.type!==tipo){tipo=c.type;trocouRede()}})}}
async function vigia(k,pc){const n=Date.now(),cs=pc.connectionState,u=pres(k).u||'amigo';
 if(cs!=pc._cs){pc._cs=cs;pc._cst=n}const dt=n-(pc._cst||n);
 if((cs=='new'||cs=='connecting')&&dt>15000)return recria(k,'não conectou em 15 s');
 if(cs=='disconnected'&&dt>8000)return cura(k,pc,'conexão caiu');
 if(pc.signalingState=='have-local-offer'){pc._of=pc._of||n;if(n-pc._of>8000){pc._of=n;sig(k,'offer',pc.localDescription)}}else pc._of=0;
 if(cs!='connected'||pc._q2)return;pc._q2=1;
 try{const s=await qStats(pc);if(pc!==PC[k])return;const q=pc._qs||(pc._qs={bad:0,dead:0,log:0});
  if(s.je!=null&&q.je!=null&&s.je>q.je)q.ms=(s.jd-q.jd)/(s.je-q.je)*1000;if(s.je!=null){q.jd=s.jd;q.je=s.je}
  if(n-q.log>30000&&s.tl){q.log=n;rlog('voz com '+u+': rota '+s.tl+'/'+s.tr+(s.rtt!=null?', ida e volta '+Math.round(s.rtt*1000)+' ms':'')+(q.ms!=null?', buffer '+Math.round(q.ms)+' ms':''),0)}
  medeSinal(pc,q,s);
  /* passou pelo servidor de retransmissão: tenta voltar para a rota direta (até 3 vezes; o ICE prefere a direta quando ela abre) */
  if(pc._relay&&pc._i&&(q.dir||0)<3){if(!q.dirT)q.dirT=n;else if(n-q.dirT>45000){q.dirT=n;q.dir=(q.dir||0)+1;rlog('voz com '+u+': tentando voltar para a rota direta',0);try{pc.restartIce()}catch(e){}}}
  const lento=(q.ms>700)||(s.rtt>.8);q.bad=lento?q.bad+1:0;
  let esp=CM!='p';if(!esp&&PX){const i=pxInfo(pres(k).pn||'');esp=!!(i&&i.v>.05)}/* só espera pacotes de quem está ao alcance (o outro lado corta o microfone de quem está longe) */
  q.dead=(esp&&q.pk!=null&&s.pk!=null&&s.pk<=q.pk)?q.dead+1:0;if(s.pk!=null)q.pk=s.pk;
  if(q.bad>=3){q.bad=0;cura(k,pc,'atraso alto'+(q.ms>700?' ('+Math.round(q.ms)+' ms de buffer)':' (ida e volta '+Math.round(s.rtt*1000)+' ms)'))}
  else if(q.dead>=3){q.dead=0;cura(k,pc,'áudio parou de chegar')}
 }catch(e){}finally{pc._q2=0}}
/* sinalização em fila por pessoa + colisão de ofertas resolvida (educado = id maior) + ICE que chega cedo fica guardado */
function rtc(e){if(e.isMe||!INCALL)return;const{to,k,d}=e.data||{};if(to!=myPeer()||!d||typeof d!='object')return;const p=e.peer;RQ[p]=(RQ[p]||Promise.resolve()).then(()=>rtcDo(p,k,d)).catch(x=>console.warn('rtc',k,x))}
async function rtcDo(p,k,d){if(!INCALL)return;const pp=pres(p);if(pp.call&&pp.call!=CM)return;
if(k=='offer'){let pc=PC[p];if(pc&&(pc.signalingState=='closed'||pc.connectionState=='failed')){dropPC(p);pc=null}pc=pc||await mkpc(p,false);const col=pc._mk||pc.signalingState!='stable';if(col&&!pc._pol)return;if(col)await pc.setLocalDescription({type:'rollback'});await pc.setRemoteDescription({type:'offer',sdp:d.sdp});await flush(pc);const w=await pc.createAnswer();w.sdp=OPUS(w.sdp);await pc.setLocalDescription(w);pc._d=1;sig(p,'answer',pc.localDescription)}
else if(k=='answer'){const pc=PC[p];if(!pc||pc.signalingState!='have-local-offer')return;await pc.setRemoteDescription({type:'answer',sdp:d.sdp});await flush(pc)}
else if(k=='reset'){dropPC(p);PC0[p]=Date.now()-3000}
else if(k=='ice'){const pc=PC[p];if(!pc){const q=CEDO[p]=CEDO[p]||[];if(q.length<40)q.push(d);return}if(pc.remoteDescription)await pc.addIceCandidate(d).catch(()=>{});else pc._q.push(d)}}
function parts(){const a=[{k:'me',u:S.p.user,me:1,mute:MUTED}];PEERS.forEach(p=>{if(!p.isMe&&sameCall(p.peer)&&near(p.presence.pn))a.push({k:p.peer,pid:p.peer,u:p.presence.u||'?',mute:p.presence.mute})});if(S.p.teste=='1')BOTS.forEach(b=>a.push({k:b.u,u:b.u}));return a}
function callUi(){const g=$('#cg');if(!g)return;const a=parts();cleanPC();
g.className='cg n'+Math.min(a.length,4);
/* só redesenha quando algo muda: sem piscar e sem recriar os vídeos */
const s=JSON.stringify(a.map(p=>[p.k,p.u,p.me,p.mute,VS[p.k]&&VS[p.k].id,av(p.u)]));if(g._s===s&&g.children.length==a.length)return pxLabels();g._s=s;g.innerHTML='';a.forEach(p=>{const t=document.createElement('div');t.className='ct';t.dataset.k=p.k;t.style.background=hcol(p.u);t.innerHTML=`<img class="cav" src="${esc(av(p.u))}"><span class="cn">${p.mute?ic('mute',14):''}@${esc(p.u)}${p.me?' (você)':''}</span>`;const v=VS[p.k];if(v){const e=document.createElement('video');e.autoplay=e.playsInline=true;e.muted=!!p.me;e.srcObject=v;t.prepend(e);t.classList.add('vid')}g.append(t)});pxLabels()}
/* celular (APK): o WebView não tem getDisplayMedia, então o app captura a tela (24 quadros/s, JPEG 70%, tamanho 70%) e entrega os quadros em /__tela; aqui viram um vídeo de canvas para a call */
async function telaNativa(){const A=window.ResenhaApp;A.iniciarTela();
 for(let i=0;;i++){await new Promise(r=>setTimeout(r,100));const e=A.telaEstado();if(e==2)break;if(e==3||i>600)throw 0}
 const cv=document.createElement('canvas'),x=cv.getContext('2d'),s=cv.captureStream(30),tr=s.getVideoTracks()[0],U=location.origin+'/__tela';let on=1,w=null,first,got=new Promise(r=>first=r);
 const draw=b=>{if(!on)return;if(cv.width!=b.width||cv.height!=b.height){cv.width=b.width;cv.height=b.height}x.drawImage(b,0,0);try{b.close()}catch(e){}first()};
 const main=async()=>{let last='';while(on){const t0=performance.now();try{const r=await fetch(U,{cache:'no-store'});if(r.ok){const n=r.headers.get('X-Quadro');if(n!==last){last=n;draw(await createImageBitmap(await r.blob()))}}}catch(e){}await new Promise(k=>setTimeout(k,Math.max(0,33-(performance.now()-t0))))}};
 /* o loop roda num Worker: timers da página são freados quando o app fica em segundo plano (que é quando você está mostrando outro app) */
 try{w=new Worker(URL.createObjectURL(new Blob(["const U="+JSON.stringify(U)+";let on=1,last='';onmessage=e=>{if(e.data==='stop')on=0};(async()=>{while(on){const t0=Date.now();try{const r=await fetch(U,{cache:'no-store'});if(r.ok){const n=r.headers.get('X-Quadro');if(n!==last){last=n;const b=await createImageBitmap(await r.blob());postMessage(b,[b])}}}catch(e){}await new Promise(k=>setTimeout(k,Math.max(0,33-(Date.now()-t0))))}})()"],{type:'text/javascript'})));w.onmessage=e=>draw(e.data);w.onerror=()=>{try{w.terminate()}catch(e){}w=null;main()}}catch(e){w=null;main()}
 const fim=()=>{if(!on)return;on=0;try{w&&(w.postMessage('stop'),w.terminate())}catch(e){}try{A.pararTela()}catch(e){}clearInterval(iv)};
 const st=tr.stop.bind(tr);tr.stop=()=>{fim();st()};
 const iv=setInterval(()=>{if(on&&A.telaEstado()!=2){fim();st();tr.onended&&tr.onended()}},1000);
 await Promise.race([got,new Promise(r=>setTimeout(r,4000))]);if(!cv.width||cv.width<20){fim();st();throw 0}
 s._nat=1;return s}
async function vid(kind){if(VID[kind])return stopVid(kind);let s;try{s=kind=='cam'?await navigator.mediaDevices.getUserMedia({video:{width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30}}}):(!navigator.mediaDevices.getDisplayMedia?(window.ResenhaApp&&ResenhaApp.iniciarTela?await telaNativa():(toast('Compartilhar tela no celular só funciona no app Android'),null)):await navigator.mediaDevices.getDisplayMedia({video:{frameRate:{ideal:30,max:30},width:{ideal:1920},height:{ideal:1080}},audio:false}));if(!s)return}catch(e){return toast('Não foi possível abrir')}
if(kind!='cam'&&!s._nat){const t=s.getVideoTracks()[0],c=t.getSettings(),w=c.width||screen.width*devicePixelRatio,h=c.height||screen.height*devicePixelRatio;t.contentHint='detail';{const k=Math.min(1,1920/w,1080/h);await t.applyConstraints({width:{max:Math.round(w*k)},height:{max:Math.round(h*k)},frameRate:{max:30}}).catch(()=>{})}}VID[kind]=s;XS.push(s);VS.me=s;Object.values(PC).forEach(pc=>s.getTracks().forEach(t=>pc.addTrack(t,s)));s.getVideoTracks()[0].onended=()=>stopVid(kind);$('#'+kind).classList.add('on');callUi()}
function stopVid(kind){const s=VID[kind];if(!s)return;Object.values(PC).forEach(pc=>pc.getSenders().forEach(se=>{if(se.track&&s.getTracks().includes(se.track))try{pc.removeTrack(se)}catch(e){}}));s.getTracks().forEach(t=>t.stop());XS=XS.filter(x=>x!=s);delete VID[kind];const o=XS[XS.length-1];o?VS.me=o:delete VS.me;const b=$('#'+kind);b&&b.classList.remove('on');callUi()}

/* Paper.js: anéis que pulsam ao redor de quem está falando */
function rings(){const cv=$('#pcv');if(!window.paper||!cv)return;try{cv.width=cv.clientWidth;cv.height=cv.clientHeight;paper.setup(cv);const G={};paper.view.onFrame=ev=>{if(ev.count%3||document.hidden)return;const o=cv.getBoundingClientRect(),seen={};document.querySelectorAll('#cg .ct').forEach(t=>{const k=t.dataset.k;seen[k]=1;const r=t.getBoundingClientRect(),c=new paper.Point(r.left+r.width/2-o.left,r.top+r.height/2-o.top),lv=LV[k]?LV[k]():0;let g=G[k];if(!g)g=G[k]=[0,1].map(()=>{const p=new paper.Path.Circle({center:c,radius:50,strokeColor:'#3ba55d',strokeWidth:3,opacity:0});p.data.r=50;return p});
g.forEach((p,i)=>{p.position=c;const nr=54+lv*(i?34:20);p.scale(nr/p.data.r);p.data.r=nr;p.opacity=Math.min(1,lv*3.5)*(i?.45:.9)})});Object.keys(G).forEach(k=>{if(!seen[k]){G[k].forEach(p=>p.remove());delete G[k]}})}}catch(e){}}
async function startCall(){if(INCALL||window._starting)return;window._starting=1;try{await startCall0()}finally{window._starting=0}}
async function startCall0(){if(!RM&&S.p.teste!='1')return toast('Ligação: precisa do modo online ou do modo teste');
try{AC=AC||novoAC();try{AC.resume()}catch(x){}if(CM=='p')proxSaida(AC);MIC=await criarMicrofone(AC);LS=MIC.stream}catch(e){if(S.p.teste!='1')return toast(micErro(e));LS=new MediaStream();toast('Sem microfone: ligação simulada')}
INCALL=1;MUTED=0;if(CM=='p')proxSaida(AC);/* cria a saída de áudio ainda no toque do usuário (o celular só deixa tocar assim) */const o=$('#call');o.hidden=false;let t=0;
o.innerHTML=`<div class="ch2"><span>${CM=='p'?ic('radar',16)+' Proximidade<small id="pxs" class="pxs">Aguardando o servidor…</small>':'# Geral · voz'}</span><span><span id="ct">00:00</span><button class="cbtn" id="cmin" title="Minimizar">${ic('min',18)}</button></span></div><div id="cg" class="cg"></div><canvas id="pcv"></canvas><div class="cb"><button class="cbtn" id="mu">${ic('mic',24)}</button>${CM=='p'?'<button class="cbtn" id="d3" style="font-weight:700;font-size:15px">3D</button>':''}<button class="cbtn" id="add" title="Adicionar pessoas">${ic('plus',24)}</button><button class="cbtn" id="cam" title="Câmera">${ic('video',24)}</button><button class="cbtn" id="scr">${ic('screen',24)}</button><button class="cbtn red" id="hg">${ic('phone',24)}</button></div>`;
CI=setInterval(()=>{t++;$('#ct').textContent=String(t/60|0).padStart(2,'0')+':'+String(t%60).padStart(2,'0')},1e3);
const base=LS.getAudioTracks().length?level(LS):()=>0;LV.me=()=>MUTED?0:base();LV.me.stop=base.stop;if(S.p.teste=='1')BOTS.forEach((b,i)=>LV[b.u]=()=>((Date.now()/1000+i*3)%8<3)?.25+Math.random()*.5:0);
$('#mu').onclick=e=>{MUTED=MUTED?0:1;MIC?MIC.mudo(MUTED):LS.getAudioTracks().forEach(a=>a.enabled=!MUTED);e.currentTarget.classList.toggle('on',!!MUTED);e.currentTarget.innerHTML=ic(MUTED?'mute':'mic',24);RM&&RM.presence({mute:MUTED});callUi()};
$('#add').onclick=()=>invitePick();
{const b=$('#d3');if(b){const cur=()=>D3.M.find(x=>x[0]==D3.mode)||D3.M[1];D3.ui=()=>{const c=cur();b.textContent=c[2];b.dataset.m=D3.mode;b.classList.toggle('on',D3.mode!='2d');b.title='Som: '+c[1]};D3.ui();
b.onclick=()=>{const w=document.createElement('div');w.className='cpk';D3.M.forEach(([k,t,l,d])=>{const x=document.createElement('button');x.className='btn'+(k==D3.mode?' pr':'');x.dataset.m=k;x.innerHTML=`<span class="ci" style="font-weight:800;font-size:14px;min-width:34px">${l}</span><span><b>${t}</b><small>${d}</small></span>`;x.onclick=()=>{D3.mode=k;try{localStorage.setItem('rs_3d',k)}catch(e){}D3.ui();$('#sheet').hidden=true;toast('Som: '+t);try{proxTick()}catch(e){}};w.append(x)});sheet('Som',w)}}}$('#scr').onclick=()=>vid('scr');$('#cam').onclick=()=>vid('cam');$('#hg').onclick=()=>hang();
WD=setInterval(watch,2000);AC.onstatechange=()=>{if(INCALL&&podeLigar()&&AC.state!='running')AC.resume().catch(()=>{})};window._pxNick=0;
callUi();if(RM){try{await RM.presence({call:CM,mute:0,pn:CM=='p'?PN:null});for(const p of PEERS)if(!p.isMe&&sameCall(p.peer))await mkpc(p.peer,true)}catch(e){console.warn('call',e)}}
}
function hang(q){if(!INCALL)return;INCALL=0;clearInterval(CI);clearInterval(WD);Object.keys(RQ).forEach(k=>delete RQ[k]);Object.keys(PC0).forEach(k=>delete PC0[k]);Object.keys(CEDO).forEach(k=>delete CEDO[k]);try{paper.view.onFrame=null;paper.project.clear()}catch(e){}Object.values(PC).forEach(p=>p.close());PC={};Object.values(VR).forEach(v=>v.parar());VR={};AC&&AC.resume().catch(()=>{});Object.values(LV).forEach(f=>f&&f.stop&&f.stop());window._pxz='';MIC&&MIC.parar();MIC=null;document.querySelectorAll('audio[id^=a]').forEach(a=>a.remove());[LS,...XS].forEach(s=>s&&s.getTracks().forEach(t=>t.stop()));LS=null;XS=[];VS={};LV={};VID={};$('#call').hidden=true;$('#mini')&&$('#mini').remove();try{navigator.mediaSession&&(navigator.mediaSession.playbackState='none')}catch(e){}if(!q&&RM)RM.presence({call:null,mute:null,pn:null})}
/* minimizado (celular no jogo): ao voltar, religa o áudio se o sistema pausou */
['visibilitychange','focus','pageshow'].forEach(ev=>addEventListener(ev,()=>{if(!INCALL)return;if(podeLigar()&&AC&&AC.state!='running')AC.resume().catch(()=>{});const e=document.getElementById('pxout');if(e&&e.paused)e.play().catch(()=>{})}));

