/* limpeza automática e limites obrigatórios */
(()=>{
/* sobras de versões antigas e cópias corrompidas */
try{Object.keys(localStorage).forEach(k=>{if(k.endsWith('_corrompido')||k=='rs_voz'||k=='mc_vozpro')localStorage.removeItem(k)})}catch(e){}
const MIDIAS=20; /* no máximo 20 fotos/áudios/arquivos guardados; os mais antigos saem */
const limpa=()=>{if(!S.p)return;let n=0,midia=0,mudou=0;const ini=GL.start();
 for(let i=S.m.length-1;i>=0;i--){const m=S.m[i];
  if((typeof m.t=='number'&&m.t<ini)||++n>CFG.ui.max||(m.src&&++midia>MIDIAS)){S.m.splice(i,1);mudou=1;document.querySelector('#list [data-id="'+CSS.escape(String(m.id))+'"]')?.remove()}}
 if(mudou)save()};
setTimeout(limpa,3000);setInterval(limpa,60000);
/* vale também para o que chega: quem manda mais de 12 mensagens em 5 s é ignorado */
const ritmo={},inc=incoming;
incoming=m=>{if(m&&m.u&&Math.abs(Date.now()-m.t)<10000){const a=ritmo[m.u]=(ritmo[m.u]||[]).filter(t=>Date.now()-t<5000);if(a.length>=12)return;a.push(Date.now())}inc(m)};
})();
