// medidor automático: grava o tempo de cada quadro durante a partida e monta um relatório copiável
const N=3600,T=new Float32Array(N),J=new Float32Array(N),D=new Float32Array(N); // intervalo, jogo+desenho, só desenho
let i=0,total=0,antes=0,mostrado=0,travadas=0,segundos=0,desenho=0,dados=null;
const piores=[];
export const marcaDesenho=ms=>desenho+=ms;
const media=a=>a.reduce((s,x)=>s+x,0)/(a.length||1);
const ultimos=(v,n)=>Array.from({length:Math.min(n,total,N)},(_,k)=>v[(i-1-k+N)%N]);
function placa(){try{const g=document.createElement('canvas').getContext('webgl2'),e=g.getExtension('WEBGL_debug_renderer_info'),n=g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER);g.getExtension('WEBGL_lose_context')?.loseContext();return n}catch{return'desconhecida'}}
export function relatorio(){
 const q=ultimos(T,N),j=media(ultimos(J,N)),d=media(ultimos(D,N)),o=[...q].sort((a,b)=>b-a),m=media(q),ruim=media(o.slice(0,Math.max(1,o.length/100|0)));
 const {R,cfg,API,escala}=dados,gpu=dados.gpu??=placa(),fps=m?1000/m:0,info=R.info.render;
 const avisos=[];
 if(!q.length)avisos.push('Ainda não há medição: jogue alguns segundos e abra de novo.');
 if(/swiftshader|llvmpipe|basic render/i.test(gpu))avisos.push('O navegador está desenhando pelo processador, sem a placa de vídeo. Ligue a aceleração de hardware.');
 if(q.length){
  if(j>12)avisos.push(`O próprio jogo gasta ${j.toFixed(1)} ms por quadro: o processador é o limite. Feche outros programas.`);
  else if(fps<50)avisos.push(`O jogo gasta só ${j.toFixed(1)} ms por quadro. A demora está fora dele: placa de vídeo, navegador ou outro programa (a transmissão do Nexo Pad também usa a placa).`);
  if(travadas>segundos/20)avisos.push('Há travadas frequentes: veja a lista abaixo e compare com o que acontecia no jogo.');
  if(!avisos.length)avisos.push('Desempenho normal.')}
 return `ARENA DOS OVOS 6.3.0 — DESEMPENHO (${new Date().toLocaleString('pt-BR')})
FPS médio: ${fps.toFixed(0)}
FPS nos piores momentos (1%): ${ruim?(1000/ruim).toFixed(0):0}
Quadro: média ${m.toFixed(1)} ms | pior ${(o[0]||0).toFixed(0)} ms
Jogo (processador): ${j.toFixed(1)} ms, sendo ${d.toFixed(1)} ms de desenho
Travadas (quadro acima de 50 ms): ${travadas} em ${segundos.toFixed(0)} s de partida
Desenho: ${info.drawCalls??info.calls??0} chamadas, ${((info.triangles||0)/1000).toFixed(0)} mil triângulos
Resolução: ${(escala()*100).toFixed(0)}% de ${cfg.res}% | tela ${innerWidth}x${innerHeight} (zoom ${devicePixelRatio})
Opções: FPS máx ${cfg.fps||'livre'}, sombras ${cfg.sombra?'sim':'não'}, bordas ${cfg.aa?'sim':'não'}, automática ${cfg.auto?'sim':'não'}
Gráficos: ${API} | ${gpu}
Aparelho: ${navigator.hardwareConcurrency||'?'} núcleos, ${navigator.deviceMemory||'?'} GB | ${navigator.userAgent}

DIAGNÓSTICO
- ${avisos.join('\n- ')}

ÚLTIMAS TRAVADAS
${piores.join('\n')||'nenhuma'}

ERROS E AVISOS
${(window.__log||[]).filter(l=>!l.includes('TSL.NormalNode')).slice(-8).join('\n')||'nenhum'}`}
function abrir(){
 document.exitPointerLock?.();document.getElementById('perf')?.remove();
 const c=document.createElement('div'),t=document.createElement('textarea'),b=(n,f)=>{const e=document.createElement('button');e.type='button';e.textContent=n;e.onclick=f;return e};
 c.id='perf';c.style.cssText='position:fixed;inset:0;z-index:60;background:#000e;display:flex;flex-direction:column;gap:8px;padding:12px';
 t.readOnly=true;t.value=relatorio();t.style.cssText='position:static;width:auto;height:auto;flex:1;min-height:0;background:#111;color:#e8e8e8;border:1px solid #555;padding:10px;font:12px/1.5 Consolas,monospace;user-select:text;-webkit-user-select:text';
 const copiar=b('Copiar',async()=>{try{await navigator.clipboard.writeText(t.value)}catch{t.select();document.execCommand('copy')}copiar.textContent='Copiado ✓'});
 const linha=document.createElement('div');linha.style.cssText='position:static;display:flex;gap:8px;flex:none';linha.append(copiar,b('Atualizar',()=>t.value=relatorio()),b('Zerar',()=>{total=i=travadas=segundos=0;piores.length=0;t.value=relatorio()}),b('Fechar',()=>c.remove()));
 for(const e of linha.children)e.style.cssText='position:static;inset:auto;transform:none;translate:none;width:auto;height:auto;margin:0;flex:1;padding:10px;font:600 14px system-ui;background:#222;color:#fff;border:1px solid #666;border-radius:6px;cursor:pointer';
 c.append(t,linha);document.body.append(c)}
export function iniciarMedidor(d){dados=d;
 const $=id=>document.getElementById(id),m=document.createElement('button');m.type='button';m.textContent='Desempenho';m.onclick=abrir;$('b').after(m);
 const f=$('fps');f.style.pointerEvents='auto';f.style.cursor='pointer';f.onpointerdown=e=>{e.preventDefault();e.stopPropagation();abrir()};
 addEventListener('keydown',e=>{if(e.code==='F2'){e.preventDefault();abrir()}})}
// chamado uma vez por quadro desenhado
export function medir(t,custo){
 const ativo=dados&&dados.jogando()&&!document.hidden&&document.getElementById('menu').hidden;
 if(!ativo){antes=0;desenho=0;return}
 const dt=antes?t-antes:0;antes=t;const ren=desenho;desenho=0;
 if(!dt||dt>2000)return;
 T[i]=dt;J[i]=custo;D[i]=ren;i=(i+1)%N;total++;segundos+=dt/1000;
 if(dt>50){travadas++;piores.push(`aos ${segundos.toFixed(0)} s: ${dt.toFixed(0)} ms (jogo ${custo.toFixed(0)} ms, desenho ${ren.toFixed(0)} ms)`);if(piores.length>8)piores.shift()}
 if(t-mostrado>1000){mostrado=t;const u=ultimos(T,60);document.getElementById('fps').textContent=`${(1000/media(u)).toFixed(0)} FPS · pior ${Math.max(...u).toFixed(0)} ms ▸`}}
