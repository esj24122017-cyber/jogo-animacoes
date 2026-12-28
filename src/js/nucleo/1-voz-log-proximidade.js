
/* @@JS */
/* @@JS_VOZ — sistema-voz.js + minehost-client.js */
/* @@JS_LOG: tudo que importa vai para o Log do MineHost (a guia host envia; os amigos mandam pela sala) */
window.RLQ=[];window.rlog=(t,err)=>{const d=new Date(),x=(err?'ERRO: ':'')+String(t).replace(/\s+/g,' ').replace(/([?&]k=)[\w-]+/g,'$1***').slice(0,220);if(x===rlog.x&&d-rlog.t<10000)return;rlog.x=x;rlog.t=+d;RLQ.push(d.toTimeString().slice(0,8)+' '+x);if(RLQ.length>100)RLQ.shift()};
addEventListener('error',e=>e.message&&rlog(e.message+' (linha '+e.lineno+')',1));addEventListener('unhandledrejection',e=>rlog(e.reason&&e.reason.message||e.reason,1));
for(const k of['warn','error']){const o=console[k].bind(console);console[k]=(...a)=>{o(...a);rlog(a.map(v=>v&&v.message||v).join(' '),k=='error')}}
/* celular/tablet: modo leve (sem eco, sem a cadeia pesada do microfone, sem anéis animados). No PC tudo continua completo. */
// v5.2.12: UM AudioContext a 48 kHz (a taxa do Opus/WebRTC). Sem isso o Chrome criava na taxa da placa (44,1 kHz / 16 kHz com fone Bluetooth)
// e reamostrava microfone + cada voz: som arrastado (lento) e com buracos (picotado).
const novoAC=()=>{try{return new AudioContext({latencyHint:MOB?'balanced':'interactive',sampleRate:48000})}catch(e){return new AudioContext()}};
const MOB=(()=>{try{const u=navigator.userAgent||'';return /Android|iPhone|iPad|iPod|Mobile|Silk/i.test(u)||(navigator.maxTouchPoints>1&&/Macintosh/.test(u))||(matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches)}catch(e){return false}})();

const LEVE=/Android/i.test(navigator.userAgent||''); // Android: áudio nativo, sem WebAudio
const VOZES_LEVES = new Set();
// [atraso s, repetição, corte Hz, volume]: caverna, mata, montanha, neve, pântano, Nether, End
const ECO_LEVE = { 1: [.11, .38, 1800, .35], 2: [.045, .2, 2500, .2], 3: [.26, .3, 3000, .3], 4: [.03, .05, 5000, .08], 5: [.08, .25, 900, .25], 6: [.17, .45, 700, .4], 7: [.38, .5, 4500, .35] };
function biomaLeve(ac) {
  if (ac._bl) return ac._bl;
  const inp = new GainNode(ac), d = new DelayNode(ac, { maxDelayTime: .5 }), lp = new BiquadFilterNode(ac, { type: 'lowpass' }), fb = new GainNode(ac, { gain: 0 }), wet = new GainNode(ac, { gain: 0 });
  inp.connect(d).connect(lp).connect(wet).connect(ac.destination); lp.connect(fb).connect(d);
  let atual = 0;
  return ac._bl = { inp, usar(id) { if (!ECO_LEVE[id] || id === atual) return; atual = id; const [a, r, c, v] = ECO_LEVE[id], t = ac.currentTime;
    d.delayTime.setTargetAtTime(a, t, .3); fb.gain.setTargetAtTime(r, t, .3); lp.frequency.setTargetAtTime(c, t, .3); wet.gain.setTargetAtTime(v, t, .3) } };
}
// APK antigo (sem aviso de tela) fica sempre no áudio nativo; navegador usa a visibilidade da página
const telaLigada = () => window.ResenhaApp ? !!window.ResenhaApp.temTela && window._tela !== false : !document.hidden;
const trocaTela = () => { if (!LEVE || typeof AC == 'undefined' || !AC) return;
  const todas = () => VOZES_LEVES.forEach(f => f());
  if (telaLigada() && typeof INCALL != 'undefined' && INCALL) AC.resume().then(todas, todas);
  else { todas(); if (!telaLigada()) AC.suspend().catch(() => {}) } };
const podeLigar = () => !LEVE || telaLigada();
window.rsTela = on => { window._tela = on; trocaTela() };
document.addEventListener('visibilitychange', trocaTela);
// indicador de "estou falando" sem analisador: lê o nível que o WebRTC já calcula
if (LEVE) setInterval(async () => { window._meuNivel = 0;
  if (typeof INCALL == 'undefined' || !INCALL || !telaLigada()) return;
  const pc = Object.values(PC).find(p => p.connectionState == 'connected'); if (!pc) return;
  try { (await pc.getStats()).forEach(r => { if (r.type == 'media-source' && r.kind == 'audio') window._meuNivel = Math.min(1, (r.audioLevel || 0) * 4) }) } catch (e) {} }, 500);
if (!MOB) { let t = 0; const semFim = () => document.getAnimations().filter(a => a.effect && a.effect.getTiming().iterations === Infinity);
  addEventListener('blur', () => { clearInterval(t); const p = () => semFim().forEach(a => a.pause()); p(); t = setInterval(p, 5000) });
  addEventListener('focus', () => { clearInterval(t); semFim().forEach(a => a.play()) }); }

const OPUS=s=>{try{const m=/a=rtpmap:(\d+) opus\/48000/i.exec(s);if(!m)return s;const pt=m[1],want={useinbandfec:'1',usedtx:'0',stereo:'0','sprop-stereo':'0',cbr:'0',maxaveragebitrate:'64000',maxplaybackrate:'48000','sprop-maxcapturerate':'48000'};
 return s.replace(new RegExp('a=fmtp:'+pt+' ([^\\r\\n]*)'),(_,p)=>{const o={};p.split(';').forEach(x=>{const [k,v]=x.split('=');if(k)o[k.trim()]=v});Object.assign(o,want);return 'a=fmtp:'+pt+' '+Object.entries(o).map(([k,v])=>v===undefined?k:k+'='+v).join(';')})}catch(e){return s}};


// Microfone -> redutor de ruído NATIVO do aparelho (o antigo) -> corte de graves -> limitador suave
// v5.2.7: o RNNoise foi retirado. Ele mudava a escala do sinal, entrava num ganho de 1,6x e passava por 3 compressores em cascata + limitador duro:
// o resultado chegava estourado e rouco. Agora é só o tratamento nativo (eco + ruído + ganho automático) e UM limitador suave, sem ganho extra.
/* anti-sopro: quando os graves dominam (sopro/vento no microfone), corta abaixo de 600 Hz e abaixa o volume; na voz normal o som passa intacto */
/* preferências do microfone (Filtros): redução de ruído e volume automático podem ser desligados (bom com fone); o eco fica sempre ligado */
window.vozPref = k => { try { return localStorage.getItem('rs_mic_' + k) !== '0' } catch (e) { return true } };
window.vozCons = () => ({ audio: { echoCancellation: { ideal: true }, noiseSuppression: { ideal: vozPref('ruido') }, autoGainControl: { ideal: vozPref('ganho') }, channelCount: 1, sampleRate: { ideal: 48000 } } });
const vozTipo = s => { s.getAudioTracks().forEach(t => { try { t.contentHint = 'speech' } catch (e) {} }); return s };
async function criarMicrofone(ac) {
  
  let bruto = (window._preMic && window._preMic.getAudioTracks().some(t => t.readyState == 'live')) ? window._preMic : await navigator.mediaDevices.getUserMedia(vozCons()); window._preMic = null; vozTipo(bruto); let mm = false, fim = false;
  // microfone direto na conexão: só o eco/ruído/ganho nativos do aparelho (sem filtros, compressor ou efeitos)
  const stream = new MediaStream(bruto.getAudioTracks()); mm = false; fim = false; let rel = false;
  const guarda = t => { if (t) t.onended = () => setTimeout(() => religar(), 500) };
  const vivo = () => stream.getAudioTracks().some(t => t.readyState == 'live');
  const religar = async () => { if (rel || fim || vivo()) return; rel = true; try {
    const n = vozTipo(await navigator.mediaDevices.getUserMedia(vozCons())).getAudioTracks()[0]; if (fim) return n.stop(); n.enabled = !mm;
    const velho = stream.getAudioTracks()[0];
    for (const pc of Object.values(PC)) for (const s of pc.getSenders()) if (velho && s.track === velho) await s.replaceTrack(n).catch(() => {});
    if (velho) { stream.removeTrack(velho); velho.stop() } stream.addTrack(n); guarda(n) } catch (e) { console.warn('microfone', e && e.name) } finally { rel = false } };
  /* mudou uma preferência no meio da call: abre o microfone de novo e troca a faixa sem derrubar ninguém */
  /* o navegador reaproveita a captura aberta (com o tratamento antigo): por isso fecha a faixa velha ANTES de abrir a nova */
  const trocar = async () => { if (fim || rel) return; rel = true; try { const velho = stream.getAudioTracks()[0]; if (velho) velho.stop();
    const n = vozTipo(await navigator.mediaDevices.getUserMedia(vozCons())).getAudioTracks()[0]; if (fim) return n.stop(); n.enabled = !mm;
    for (const pc of Object.values(PC)) for (const s of pc.getSenders()) if (velho && s.track === velho) await s.replaceTrack(n).catch(() => {});
    if (velho) stream.removeTrack(velho); stream.addTrack(n); guarda(n) } finally { rel = false } };
  guarda(stream.getAudioTracks()[0]);
  return { stream, filtro: null, vivo, religar, trocar, mudo: m => { mm = !!m; stream.getAudioTracks().forEach(t => t.enabled = !m) }, parar: () => { fim = true; stream.getAudioTracks().forEach(t => t.stop()) } };
}

/* ===================== @@JS_PROX — voz por proximidade (lado do site) =====================
   Quem faz o quê (detalhes em PROTOCOLO.md):
   MineHost (PC)  : lê o Minecraft, calcula a física de cada par ouvinte>falante e publica UM texto curto assinado
                    em http://127.0.0.1:47615/prox?k=CHAVE
   Host (PC)      : a guia aberta pelo MineHost (?prox=PORTA&k=CHAVE) lê esse texto num worker e repassa {p,sg} na sala
   Amigos         : conferem a assinatura com a chave pública do link (#sala~~~~CHAVE) e só APLICAM os números
   Nada de física roda no navegador: com o site minimizado (celular no jogo) basta o áudio seguir tocando. */

// acha o jogador no pacote: exato, sem diferenciar maiúsculas, ou com o ponto do Floodgate (.Nick do Bedrock)
function pxk(pl, n) {
  if (!pl || !n) return null;
  if (pl[n]) return n;
  const l = String(n).toLowerCase().replace(/^\./, ''), ks = Object.keys(pl);
  return ks.find(k => k.toLowerCase() === l) || ks.find(k => k.toLowerCase() === '.' + l) || null;
}
// Texto curto v2:  2|hora|alcance|nome,nome,...|ouvinte>falante=vol,pan,corte,eco,dist;...|quem fala
const _GTK = n => String(n || '').toLowerCase().replace(/^\.+/, '').replace(/\s+/g, '_'), _GTX = ['staff', 'admin', 'moder', 'moder_azul', 'helper', 'lead', 'curator'];
window._GT = (() => { try { return JSON.parse(localStorage.getItem('mc_gt') || '{}') } catch (e) { return {} } })();
window.gtAbsorb = g => { let ch = 0; for (const n in g) { const k = _GTK(n), v = g[n].filter(t => !_GTX.includes(t)); if (k && v.join() !== (window._GT[k] || []).join()) { window._GT[k] = v; ch = 1 } } if (ch) try { localStorage.setItem('mc_gt', JSON.stringify(window._GT)) } catch (e) {} return ch };
window.gtHas = (pid, t) => { try { let mc; if (pid == localStorage.getItem('mc_id')) mc = S.p && S.p.mc; else { const p = (PEERS || []).find(p => p.presence && p.presence.pid == pid), u = p && p.presence && p.presence.u; mc = u && typeof U != 'undefined' && U[u] && U[u].mc } const l = mc && window._GT[_GTK(mc)]; return !!l && l.includes(t) } catch (e) { return false } };
function pxParse(s) {
  const a = String(s || '').split('|'); if (a[0] !== '2' || a.length < 6) return null;
  const o = { t: +a[1] || 0, voice: +a[2] || 48, players: {}, mix: {}, talk: a[5] ? a[5].split(',') : [], mute: a[6] ? a[6].split(',') : [], deaf: a[7] ? a[7].split(',') : [] };
  o.dims = {}; if (a[9]) for (const r of a[9].split(',')) { const i = r.lastIndexOf('='); if (i > 0) o.dims[r.slice(0, i)] = +r.slice(i + 1) || 0 }
  if (a[8]) { const g = {}; for (const r of a[8].split(',')) { const i = r.indexOf('='); if (i > 0) g[r.slice(0, i)] = r.slice(i + 1).split('+').filter(Boolean) } try { if (window.gtAbsorb(g)) o.gtNew = 1 } catch (e) {} }
  if (a[3]) for (const n of a[3].split(',')) if (n) o.players[n] = 1;
  if (a[4]) for (const r of a[4].split(';')) {
    const i = r.indexOf('='); if (i < 1) continue;
    const [v, p, c, e, d, a, h, rv] = r.slice(i + 1).split(',').map(Number);
    o.mix[r.slice(0, i)] = { v: v || 0, p: p || 0, c: c || 20000, e: e || 0, d: d || 0, a: Number.isFinite(a) ? a : null, h: h || 0, r: Number.isFinite(rv) ? rv : (e > 0 ? 1 : 0) }; // r = espaço do reverb (servidor antigo: só caverna)
  }
  return o;
}
/*PX3-BEGIN*/
// ===== v3: estado cru (quadro binário) -> mistura calculada AQUI, só para o ouvinte (eu). Espelho de prox.py::_px_mix (vetores: golden_vectors.json) =====
// Quadro: cabeçalho >BBBdHHB (ver=3, fx, rid, t_ms, q, voz, n) · jogador >BiiihBBB (id,x4,y4,z4,yaw*10,f,mundo,st) · cauda: n + n×(idA,idB,paredes). Veja PROTOCOLO.md.
const PX3A = { 0: [0, 0, 1, 1], 1: [2, .07, .94, .88], 2: [2, .11, .86, .72], 3: [3, .04, 1, 1], 4: [4, .02, .92, .82], 5: [3, .17, 1, 1], 6: [0, .04, 1, .95], 7: [5, .1, .92, .76], 8: [6, .3, .95, .66], 9: [7, .24, 1, 1], 10: [1, .36, 1, .9] }, PX3C = [1, .35, 1, .9], PX3M = 3, PX3FX = ['echo', 'water', 'walls', 'rays', 'pan', 'spec', 'biome'];
function px3Dec(u) {
  if (!u || u.byteLength < 17 || u[0] !== 3) return null;
  const v = new DataView(u.buffer, u.byteOffset, u.byteLength), n = v.getUint8(15); if (u.byteLength < 16 + 18 * n + 1) return null;
  const F = { fx: v.getUint8(1), rid: v.getUint8(2), t: v.getFloat64(3), q: v.getUint16(11), voice: v.getUint16(13), pl: [], walls: [] }; let o = 16;
  for (let i = 0; i < n; i++, o += 18) { const yv = v.getInt16(o + 13); F.pl.push({ id: v.getUint8(o), x: v.getInt32(o + 1) / 4, y: v.getInt32(o + 5) / 4, z: v.getInt32(o + 9) / 4, yaw: yv === -32768 ? null : yv / 10, f: v.getUint8(o + 15), w: v.getUint8(o + 16), st: v.getUint8(o + 17) }) }
  const nw = v.getUint8(o++); if (u.byteLength < o + 3 * nw) return null; for (let i = 0; i < nw; i++, o += 3) F.walls.push([v.getUint8(o), v.getUint8(o + 1), v.getUint8(o + 2)]);
  return F;
}
function px3Roster(s) { const R = JSON.parse(s); if (!R || !Array.isArray(R.names) || !Array.isArray(R.worlds)) return null; return R }
const px3Cls = (b, d) => { d = String(d || '').toLowerCase(); if (b === 0 || b === 4 || b === 5 || b === 6 || b === 7) { if (d.includes('nether')) return 8; if (d.includes('the_end') || d.endsWith('_end')) return 9 } return b };
const px3Esp = (cls, cob, fx) => { if (!fx.biome) cls = cls === 8 ? 8 : (cls === 9 ? 9 : 0); if (cls === 8 || cls === 9) return PX3A[cls]; if (cob && fx.echo) return PX3C; return fx.biome ? (PX3A[cls] || PX3A[0]) : PX3A[0] };
const px3Sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t) }, px3R2 = x => Math.round(x * 100) / 100;
// mistura do ouvinte `li` (índice em F.pl) com todos os outros; pos = posições alternativas (extrapolação) na mesma ordem de F.pl
function px3MixOne(F, R, li, pos) {
  const fx = {}, P = F.pl, Rv0 = F.voice, out = {}; PX3FX.forEach((k, i) => fx[k] = !!(F.fx >> i & 1));
  const E = P.map(p => { const w = p.f & 1, c = p.f >> 1 & 1, g = (p.f & 4) ? 3 : 0, b = p.f >> 3 & 15, dim = (R.worlds[p.w] || {}).n || ''; return { w, c, g, dim, esp: px3Esp(px3Cls(b, dim), c, fx) } });
  const W = new Map(); for (const [a, b, n] of F.walls) W.set(a < b ? a + '|' + b : b + '|' + a, n);
  const L = P[li], el = E[li], EL = el.esp, lp = pos ? pos[li] : L, lname = R.names[L.id];
  for (let si = 0; si < P.length; si++) {
    if (si === li) continue; const S = P[si], es = E[si]; if (el.dim !== es.dim) continue;
    const sp0 = pos ? pos[si] : S, dx = sp0.x - lp.x, dy = sp0.y - lp.y, dz = sp0.z - lp.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (d >= Rv0 + PX3M) continue;
    const ES = es.esp, Rv = Rv0 * (EL[2] + ES[2]) / 2; let v;
    if (d <= 2) v = 1; else if (d >= Rv) v = 0; else { const g = 1 - (d - 2) / (Rv - 2); v = g * g * (3 - 2 * g) }
    const f = []; let pan = 0, az = 0, ev = 0, wet = 0;
    if (fx.spec && es.g === 3 && el.g !== 3) v = 0;
    const x = Math.min(1, d / Rv0); f.push(1 - .55 * Math.pow(x, 1.3));
    if (fx.biome) f.push(Math.pow((EL[3] + ES[3]) / 2, .3 + 1.2 * x));
    const w = Math.min(5, W.get(L.id < S.id ? L.id + '|' + S.id : S.id + '|' + L.id) || 0);
    if (fx.walls && w) { v *= 1 - w / 5 * .65; f.push(Math.max(.035, .45 - w * .08)) }
    const sub = (el.w ? 1 : 0) + (es.w ? 1 : 0); if (fx.water && sub) f.push(sub === 2 ? .035 : .02);
    if (fx.echo || fx.biome) { wet = (EL[1] * .65 + ES[1] * .35) * (.6 + .8 * x); if (fx.water && sub) wet *= .25 }
    const h = Math.hypot(dx, dz);
    if (fx.pan && L.yaw !== null && h > 1.5) {
      const r = L.yaw * Math.PI / 180, lat = (dx * -Math.cos(r) + dz * -Math.sin(r)) / h; pan = Math.max(-1, Math.min(1, lat)) * .85;
      const fr = (dx * -Math.sin(r) + dz * Math.cos(r)) / h, t = px3Sm((.2 - fr) / 1.2); f.push(1 - .72 * t * t); if (fr < 0) v *= 1 + fr * .15;
      az = Math.round(Math.atan2(lat, fr) * 180 / Math.PI); ev = Math.round(Math.atan2(dy, h) * 180 / Math.PI)
    }
    let cut = 20000; for (const k of f) cut *= Math.max(0, Math.min(1, k)); cut = Math.max(380, cut);
    out[lname + '>' + R.names[S.id]] = { v: px3R2(v), p: px3R2(pan) + 0, c: Math.trunc(cut), e: px3R2(Math.min(.6, wet)), d: Math.trunc(d), a: az, h: ev, r: wet > .005 ? EL[0] : 0 };
  }
  return out;
}
// objeto no mesmo formato do pxParse (o resto do site não muda): mix só com as linhas em que EU sou o ouvinte
function px3Build(F, R, me, pos) {
  const o = { t: F.t, voice: F.voice, players: {}, mix: {}, talk: [], mute: [], deaf: [], dims: {} };
  for (const p of F.pl) { const n = R.names[p.id]; if (!n) continue; o.players[n] = 1; o.dims[n] = (R.worlds[p.w] || {}).d | 0; if (p.st & 1) o.mute.push(n); if (p.st & 2) o.deaf.push(n); if (p.st & 4) o.talk.push(n) }
  const k = pxk(o.players, me); if (!k) return o; const li = F.pl.findIndex(p => R.names[p.id] === k); if (li >= 0) o.mix = px3MixOne(F, R, li, pos);
  return o;
}
/*PX3-END*/
// par ouvinte(eu)>falante: undefined = eu não estou no jogo (ouve todo mundo); null = fora do alcance; objeto = números do MineHost
function pxPar(dados, eu, outro) {
  const pl = dados && dados.players; if (!pl) return undefined;
  const a = pxk(pl, eu); if (!a) return undefined;
  const b = pxk(pl, outro); if (!b) return null;
  return (dados.mix && dados.mix[a + '>' + b]) || null;
}
// SOM DAS DIMENSÕES: cada mundo tem uma assinatura leve na mistura final (1 filtro de graves, 1 de agudos e 1 brilho para tudo, não por voz).
// Nether: graves quentes e agudos suaves · End: mais ar, graves finos e um brilho lento · Overworld: som natural. Ao mudar de dimensão toca um "sopro" curto e baixo.
// Desligar: localStorage rs_dimfx = '0'.
const DIMFX = { 0: [0, 0, 0], 1: [3.5, -3, 0], 2: [-3, 2.5, .1] }; // [graves dB, agudos dB, brilho]
function dimStage(ac, ent, sai) {
  const lo = new BiquadFilterNode(ac, { type: 'lowshelf', frequency: 180 }), hi = new BiquadFilterNode(ac, { type: 'highshelf', frequency: 5200 }),
    dl = new DelayNode(ac, { delayTime: .022, maxDelayTime: .06 }), lfo = new OscillatorNode(ac, { frequency: .33 }), lg = new GainNode(ac, { gain: .0035 }), wet = new GainNode(ac, { gain: 0 });
  ent.connect(lo).connect(hi).connect(sai); hi.connect(dl).connect(wet).connect(sai); lfo.connect(lg).connect(dl.delayTime); lfo.start();
  return { lo, hi, wet, cur: null };
}
function dimSet(ac, id) {
  const st = ac._dimst; if (!st) return; id = DIMFX[id] ? id : 0; if (st.cur === id) return;
  let k = 1; try { if (localStorage.getItem('rs_dimfx') === '0') k = 0 } catch (e) {}
  const t = ac.currentTime, f = DIMFX[id], prev = st.cur; st.cur = id;
  st.lo.gain.setTargetAtTime(f[0] * k, t, 1.6); st.hi.gain.setTargetAtTime(f[1] * k, t, 1.6); st.wet.gain.setTargetAtTime(f[2] * k, t, 2);
  if (prev !== null && k) dimPortal(ac, id);
}
function dimTick(P, nick) { if (typeof AC == 'undefined' || !AC || !AC._dimst || !P || !P.dims) return; const k = pxk(P.dims, nick); if (k) dimSet(AC, P.dims[k]) }
function dimPortal(ac, id) { // sopro de passagem: Nether = rumor grave · End = ar com duas notas cristalinas · volta ao Overworld = expiração suave
  const out = ac._pxOut; if (!out) return; const t = ac.currentTime, n = ac.sampleRate * 1.4 | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = new AudioBufferSourceNode(ac, { buffer: b }), bp = new BiquadFilterNode(ac, { type: id == 2 ? 'bandpass' : 'lowpass', Q: id == 2 ? 3 : .7 }), g = new GainNode(ac, { gain: 0 });
  const [f0, f1, pk] = id == 1 ? [90, 420, .09] : id == 2 ? [900, 3800, .035] : [2600, 700, .04];
  bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + 1.1);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(pk, t + .28); g.gain.setTargetAtTime(0, t + .3, .22);
  src.connect(bp).connect(g).connect(out); src.start(t); src.stop(t + 1.4);
  src.onended = () => { try { src.disconnect(); bp.disconnect(); g.disconnect() } catch (e) {} };
  if (id) (id == 1 ? [55] : [659, 988]).forEach((fr, i) => { const o = new OscillatorNode(ac, { type: 'sine', frequency: fr }), og = new GainNode(ac, { gain: 0 }), s = t + i * .12;
    og.gain.setValueAtTime(0, s); og.gain.linearRampToValueAtTime(id == 1 ? .06 : .018, s + .2); og.gain.setTargetAtTime(0, s + .25, .3); o.connect(og).connect(out); o.start(s); o.stop(s + 1.6); o.onended = () => { try { o.disconnect(); og.disconnect() } catch (e) {} } });
}
// Saída única das vozes: passa por um <audio> (o celular mantém a página viva enquanto ele toca, mesmo minimizada)
function proxSaida(ac) {
  if (LEVE) { proxKeep(ac); return null }
  if (ac._pxOut) return ac._pxOut;
  const g = new GainNode(ac), lim = MOB ? g : new GainNode(ac), dst = ac.createMediaStreamDestination();
  // As vozes vão DIRETO para a placa de som (PC e celular). Passar por MediaStreamDestination -> <audio> cria um 2º relógio e um 2º buffer
  // (atraso e picotes quando os relógios derivam). O <audio> leva só o sinal inaudível, para o navegador manter a página viva.
  if (!MOB) ac._dimst = dimStage(ac, g, lim);
  lim.connect(ac.destination);
  // sinal inaudível (~-54 dB, 40 Hz): mantém a saída "tocando" mesmo no silêncio, para o navegador/celular não suspender o áudio quando o jogo abre
  try { const o = new OscillatorNode(ac, { frequency: 40 }), og = new GainNode(ac, { gain: .002 }); o.connect(og).connect(dst); o.start() } catch (e) {}
  let el = document.getElementById('pxout');
  if (!el) { el = document.createElement('audio'); el.id = 'pxout'; el.autoplay = true; el.setAttribute('playsinline', ''); document.body.append(el); }
  el.srcObject = dst.stream;
  el.play().catch(() => {});
  // celular: tela ligada = saída direta (sem picote); tela apagada = pelo <audio>, que o sistema continua tocando
  if (MOB) { let peloAudio = false; const rota = () => {
      const quer = document.hidden; if (quer === peloAudio) return;
      const trocar = () => { if (quer !== document.hidden || quer === peloAudio) return; lim.disconnect(); lim.connect(quer ? dst : ac.destination); peloAudio = quer };
      if (quer) el.play().then(trocar, () => {}); else trocar(); // se o <audio> for recusado, continua na saída direta
    }; document.addEventListener('visibilitychange', rota); rota() }
  setTimeout(() => { try { if (typeof INCALL != 'undefined' && INCALL && (el.paused || ac.state != 'running')) toast('Toque na tela para ativar o som'); } catch (e) {} }, 2500);
  if ('mediaSession' in navigator) try { navigator.mediaSession.metadata = new MediaMetadata({ title: 'Call por proximidade', artist: 'Resenha' }); navigator.mediaSession.playbackState = 'playing'; } catch (e) {}
  proxKeep(ac);
  return ac._pxOut = g;
}
// Vigia: ao abrir o Minecraft o sistema pode pausar o <audio>, suspender o AudioContext ou derrubar o microfone. Religa tudo, sem depender de a guia estar visível
function proxKeep(ac) {
  if (ac._pxKeep) return; ac._pxKeep = 1;
  const fix = () => {
    if (typeof INCALL != 'undefined' && !INCALL) return;
    try { if (podeLigar() && ac.state != 'running') ac.resume().catch(() => {}); } catch (e) {}
    document.querySelectorAll('audio.vozm').forEach(a => { if (a.paused) a.play().catch(() => {}) });
    if (LEVE) VOZES_LEVES.forEach(f => f());
    const el = document.getElementById('pxout'); if (el && el.srcObject && el.paused) el.play().catch(() => {});
    try { navigator.mediaSession && (navigator.mediaSession.playbackState = 'playing'); } catch (e) {}
    try { if (!document.hidden && typeof MIC != 'undefined' && MIC && MIC.religar) MIC.religar(); } catch (e) {}
  };
  setInterval(fix, 1000);
  ['visibilitychange', 'focus', 'pageshow', 'touchstart', 'pointerdown', 'online'].forEach(ev => addEventListener(ev, fix, { passive: true }));
  ac.addEventListener('statechange', fix);
  const el = document.getElementById('pxout'); if (el) el.addEventListener('pause', () => setTimeout(fix, 250));
  try { navigator.mediaSession.setActionHandler('play', fix); navigator.mediaSession.setActionHandler('pause', fix); } catch (e) {}
}
// Áudio espacial: só 3 modos.  2D = igual nos dois lados · 3D = esquerda/direita (estéreo) · 3D+ = HRTF (frente, trás, lados e altura, com fones)
const D3={mode:(()=>{let m='3d';try{m=localStorage.getItem('rs_3d')||'3d'}catch(e){}return({off:'2d',auto:'3d',suave:'3d',on:'3d',frente:'3d',amplo:'3d','3dplus':'3d','3dp':'3d'})[m]||m})(),ui:null,
  M:[['2d','Normal','2D','Igual nos dois lados'],['3d','Estéreo','3D','Esquerda e direita'],['3dp','Imersivo','3D+','Use fones']]};
if(!D3.M.some(x=>x[0]==D3.mode))D3.mode='3d';
// azimute (0 = frente, +90 = direita, ±180 = atrás) e altura em graus; sem o campo novo do servidor, deduz do lado (pan)
const d3Pos=m=>{let az=m.a,el=m.h||0;if(az==null||isNaN(az))az=Math.asin(Math.max(-1,Math.min(1,m.p/.85)))*180/Math.PI;return[az*Math.PI/180,el*Math.PI/180]};
// REVERB POR ESPAÇO (bioma): o MineHost diz em que espaço o ouvinte está; o site mistura a voz num barramento compartilhado (1 por AudioContext)
// 1 caverna · 2 mata (curto, denso) · 3 desfiladeiro/montanha (ecos espaçados) · 4 neve (quase seco) · 5 pântano · 6 Nether (grande e escuro) · 7 End (vazio vasto)
// t = duração (s) · c = curvatura do decaimento · k0→k1 = brilho (abafa com o tempo) · pre = pré-atraso · taps = ecos discretos [tempo s, ganho]
const RV = { 1: { t: 1.8, c: 3.0, k0: .50, k1: .05, pre: .008 }, 2: { t: .55, c: 4.0, k0: .60, k1: .12, pre: .012 }, 3: { t: 1.7, c: 3.4, k0: .55, k1: .10, pre: .02, taps: [[.17, .5], [.41, .3], [.78, .16]] },
  4: { t: .28, c: 5.0, k0: .35, k1: .10, pre: .005 }, 5: { t: .75, c: 3.6, k0: .40, k1: .08, pre: .01 }, 6: { t: 2.5, c: 2.6, k0: .30, k1: .03, pre: .015 }, 7: { t: 3.0, c: 2.2, k0: .60, k1: .15, pre: .03, taps: [[.33, .35], [.72, .22], [1.25, .12]] } };
function irEspaco(ac, id) {
  const m = ac._ir || (ac._ir = {}); if (m[id]) return m[id];
  const P = RV[id], sr = ac.sampleRate, n = Math.floor(sr * P.t), pre = Math.floor(sr * P.pre), buf = ac.createBuffer(2, n, sr);
  for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); let lp = 0, seed = 12345 + c * 7919 + id * 101;
    for (let i = pre; i < n; i++) { seed = (seed * 1664525 + 1013904223) >>> 0; const r = seed / 2147483648 - 1, t = (i - pre) / (n - pre), k = P.k0 + (P.k1 - P.k0) * t; lp += (r - lp) * k; // passa-baixa que fecha com o tempo
      d[i] = lp * Math.pow(1 - t, P.c) * Math.min(1, (i - pre) / (sr * .01)) }
    for (const [tt, g] of (P.taps || [])) { const at = Math.floor(sr * (tt + (c ? .013 : 0))); for (let k = 0; k < 90 && at + k < n; k++) d[at + k] += g * Math.exp(-k / 22) * (k % 2 ? -.6 : 1) * .6 } }
  return m[id] = buf;
}
function rvBus(ac) {
  if (ac._rv) return ac._rv;
  const inp = new GainNode(ac), out = proxSaida(ac), slots = {}; let cur = 0, lim = 0;
  return ac._rv = { inp, usar(id) {
    id = RV[id] ? id : 0; if (id === cur) return; cur = id; const t = ac.currentTime;
    for (const k in slots) slots[k].g.gain.setTargetAtTime(+k === id ? 1 : 0, t, .8); // troca de espaço: crossfade lento (cada bioma entra aos poucos)
    if (id && !slots[id]) { const g = new GainNode(ac, { gain: 0 }), c = new ConvolverNode(ac, { buffer: irEspaco(ac, id) }); inp.connect(c).connect(g).connect(out); slots[id] = { c, g }; g.gain.setTargetAtTime(1, t, .8) }
    clearTimeout(lim); lim = setTimeout(() => { for (const k in slots) if (+k !== cur) { try { slots[k].c.disconnect(); slots[k].g.disconnect() } catch (e) {} delete slots[k] } }, 7000); // libera o que já ficou mudo
  } };
}
// Voz de um amigo: só aplica volume, lado, abafado e eco que vieram prontos do MineHost
function criarVozRemota(ac, stream) {
  if (LEVE) { // tela ligada: lado + abafado (3 nós). Tela apagada: só o <audio> nativo
    const el = new Audio(); el.className = 'vozm'; el.autoplay = true; el.srcObject = stream; document.body.append(el);
    el.play().catch(() => {});
    let v = (typeof PX != 'undefined' && PX) ? 0 : 1, lado = 0, corte = 20000, g = null, esp = 0, forca = 0;
    const aplicar = () => {
      const geral = ({ min: .35, med: .7, max: 1 })[window.V10 && V10.vol ? V10.vol() : 'med'];
      const fx = telaLigada() && ac.state == 'running';
      if (fx && !g) try { g = { src: ac.createMediaStreamSource(stream), lp: new BiquadFilterNode(ac, { type: 'lowpass', frequency: corte }), pan: new StereoPannerNode(ac), vol: new GainNode(ac, { gain: 0 }) };
        g.src.connect(g.lp).connect(g.pan).connect(g.vol).connect(ac.destination); g.eco = new GainNode(ac, { gain: 0 }); g.vol.connect(g.eco).connect(biomaLeve(ac).inp) } catch (e) { g = null }
      if (g) { const t = ac.currentTime, ir = (p, x) => { if (p._x !== x) { p._x = x; p.setTargetAtTime(x, t, .1) } };
        ir(g.lp.frequency, corte); ir(g.pan.pan, lado); ir(g.vol.gain, fx ? v : 0); ir(g.eco.gain, fx && esp ? Math.min(1, forca * 1.5) : 0); if (esp) biomaLeve(ac).usar(esp) }
      el.muted = !!(fx && g);
      el.volume = Math.max(0, Math.min(1, v * geral)) * (!(fx && g) && corte < 2000 ? .6 : 1);
    };
    VOZES_LEVES.add(aplicar); aplicar();
    return {
      atualizar(dados, eu, outro) {
        const m = pxPar(dados, eu, outro), kv = window.PXVOL ? PXVOL.get(outro) : 1;
        v = (m === undefined ? 1 : m ? m.v : 0) * kv;
        lado = m && D3.mode != '2d' ? Math.round(Math.max(-1, Math.min(1, m.p)) * 20) / 20 : 0;
        corte = 20000; // sem abafado
        esp = 0; forca = 0; aplicar(); // sem eco
      },
      parar() { VOZES_LEVES.delete(aplicar); if (g) Object.values(g).forEach(n => n.disconnect()); el.pause(); el.srcObject = null; el.remove() }
    };
  }
  const tag = new Audio(); tag.srcObject = stream; tag.muted = true; tag.play().catch(() => {}); // sem isso o Chrome entrega silêncio ao WebAudio
  const src = ac.createMediaStreamSource(stream), lp = new BiquadFilterNode(ac, { type: 'lowpass', frequency: 20000 }), pan = new StereoPannerNode(ac), vol = new GainNode(ac, { gain: (typeof PX != 'undefined' && PX) ? 0 : 1 }), out = proxSaida(ac);
  const alt = new BiquadFilterNode(ac, { type: 'highshelf', frequency: 4500, gain: 0 }), par = new BiquadFilterNode(ac, { type: 'peaking', frequency: 1800, Q: .6, gain: 0 });
  if (MOB) src.connect(lp).connect(pan).connect(vol).connect(out);
  else src.connect(lp).connect(alt).connect(par).connect(pan).connect(vol).connect(out);
  let envio = null, extra = [], hr = null, rota = 'st', ap = null;
  if (false) { // eco/caverna desligado: só no PC (no celular gasta bateria e CPU à toa)
    envio = new GainNode(ac, { gain: 0 });
    try { vol.connect(envio).connect(rvBus(ac).inp); extra = [envio] } // reverb compartilhado: 1 convolução para todas as vozes
    catch (e) { envio = null } // sem reverb: melhor seco do que eco com realimentação
  }
  // 3D+: o PannerNode em modo HRTF só existe (e só gasta CPU) enquanto o modo 3D+ está ligado
  const girar = r => { if (r === rota) return; try {
    if (r === 'hr') { if (!hr) { hr = new PannerNode(ac, { panningModel: 'HRTF', distanceModel: 'inverse', refDistance: 1, maxDistance: 10000, rolloffFactor: 0, coneInnerAngle: 360, coneOuterAngle: 0, coneOuterGain: 0 });
      // APRIMORADOR DE VOZ (parte do 3D+): tira ronco, realça a inteligibilidade (presença) e dá um pouco de ar, com compressão leve e sem estourar
      ap = { hp: new BiquadFilterNode(ac, { type: 'highpass', frequency: 90, Q: .7 }), pr: new BiquadFilterNode(ac, { type: 'peaking', frequency: 3000, Q: .9, gain: 3 }), ar: new BiquadFilterNode(ac, { type: 'highshelf', frequency: 8500, gain: 2 }), cp: new DynamicsCompressorNode(ac, { threshold: -26, knee: 20, ratio: 2.5, attack: .01, release: .25 }) };
      ap.hp.connect(ap.pr); ap.pr.connect(ap.ar); ap.ar.connect(ap.cp) }
      par.disconnect(pan); par.connect(ap.hp); ap.cp.connect(hr); hr.connect(vol) }
    else { if (hr) { par.disconnect(ap.hp); ap.cp.disconnect(); hr.disconnect() } par.connect(pan) } rota = r } catch (e) {} };
  let uL = '', uV = -1;
  // cada setTargetAtTime em filtro faz o motor de áudio recalcular amostra por amostra: repetir o mesmo valor 10-20x por segundo gastava CPU e picotava
  const mira = new Map(), ir = (p, val, t, tc, folga = .01) => { const a = mira.get(p); if (a !== undefined && Math.abs(val - a) < folga) return; mira.set(p, val); p.setTargetAtTime(val, t, tc) };
  const lugar = (az, el, t, d) => { const k = az.toFixed(2) + el.toFixed(2) + Math.round(d || 0); if (k === uL) return; uL = k; // parado = não agenda nada // fonte a 1 m do ouvinte (o volume por distância já vem do MineHost); ouvinte olha para -Z, +X é a direita
    const R = 1 + Math.min(6, (d || 0) * .12), x = R * Math.sin(az) * Math.cos(el), y = R * Math.sin(el), z = -R * Math.cos(az) * Math.cos(el);
    if (hr.positionX) { hr.positionX.setTargetAtTime(x, t, .05); hr.positionY.setTargetAtTime(y, t, .05); hr.positionZ.setTargetAtTime(z, t, .05) } else hr.setPosition(x, y, z) };
  return {
    atualizar(dados, eu, outro) {
      const m = pxPar(dados, eu, outro), kv = (window.PXVOL ? PXVOL.get(outro) : 1), v = (m === undefined ? 1 : m ? m.v : 0) * kv; // kv = volume que a pessoa escolheu para esse jogador (radar)
      const t = ac.currentTime, md = MOB && D3.mode == '3dp' ? '3d' : D3.mode;
      if (Math.abs(v - uV) > .004 || (v === 0 && uV !== 0)) { uV = v; vol.gain.setTargetAtTime(v, t, .09) }
      if (m && md == '3dp') { girar('hr'); if (rota == 'hr') { let [az, el] = d3Pos(m); el = Math.max(-1.35, Math.min(1.35, el * 1.35)); lugar(az, el, t, m.d); ir(alt.gain, Math.max(-9, Math.min(6, el * 5)), t, .2, .1); ir(par.gain, m.c < 6000 ? -5 : 0, t, .2) } ir(pan.pan, 0, t, .15) }
      else { girar('st'); ir(alt.gain, 0, t, .2); ir(par.gain, 0, t, .2); ir(pan.pan, m && md == '3d' ? Math.max(-1, Math.min(1, m.p)) : 0, t, .15, .02) }
      // corte em CENTS (escala de oitavas): a transição soa uniforme. Fecha rápido (parede, água), abre devagar (sair do abafado)
      const alvo = 0; // sem abafado ir(lp.detune, alvo, t, alvo < (mira.get(lp.detune) || 0) ? .07 : .26, 25);
      if (envio) { const rv = m && m.r ? Math.min(.55, m.e * .6) : 0; ir(envio.gain, rv, t, .45); if (m) try { rvBus(ac).usar(m.r) } catch (e) {} }
    },
    parar() { [src, lp, alt, par, pan, vol, hr, ...(ap ? Object.values(ap) : []), ...extra].forEach(n => { try { n && n.disconnect() } catch (e) {} }); tag.srcObject = null }
  };
}
