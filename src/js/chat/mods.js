/* Pasta de mods e resource packs: o chat leva só o cartão (nome, total e 4 ícones); os arquivos vão direto de um aparelho ao outro (WebRTC) */
(()=>{
const MD='\u2063MODS:',MAXN=200,MAXT=1024**3,PED=16384,MEUS=new Map,EST=new Map;
const mb=b=>b>=1048576?(b/1048576).toFixed(1).replace('.',',')+' MB':Math.ceil(b/1024)+' KB';
const nomeSeguro=n=>String(n).replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').replace(/^\.+/,'').slice(0,120)||'mod.jar';
/* o que cada tipo de cartão aceita: m = mods (.jar), r = resource pack (Java .zip, Bedrock .mcpack/.mcaddon) */
const TIPO={m:{ext:/\.jar$/i,um:'mod',varios:'mods',mime:'application/java-archive',vazio:'Nenhum mod (.jar) nessa pasta',pasta:'mods'},
 r:{ext:/\.(zip|mcpack|mcaddon)$/i,um:'pack',varios:'packs',mime:'application/octet-stream',vazio:'Escolha um resource pack (.zip, .mcpack ou .mcaddon)',pasta:'packs'}},tipo=o=>TIPO[o&&o.k=='r'?'r':'m'];
const icOk=s=>typeof s=='string'&&s.length<12000&&/^data:image\/(webp|png);base64,[A-Za-z0-9+\/=]+$/.test(s);
/* leitor mínimo de .jar (zip): só o índice e as entradas pedidas, sem carregar o mod inteiro */
async function zipIdx(f){const t=new DataView(await f.slice(-65557).arrayBuffer());let e=t.byteLength-22;while(e>=0&&t.getUint32(e,true)!=0x06054b50)e--;if(e<0)return{};
 const tam=t.getUint32(e+12,true),ini=t.getUint32(e+16,true),d=new DataView(await f.slice(ini,ini+tam).arrayBuffer()),m={};
 for(let p=0;p+46<=d.byteLength&&d.getUint32(p,true)==0x02014b50;){const n=d.getUint16(p+28,true),nm=new TextDecoder().decode(new Uint8Array(d.buffer,p+46,n));m[nm]={met:d.getUint16(p+10,true),c:d.getUint32(p+20,true),u:d.getUint32(p+24,true),o:d.getUint32(p+42,true)};p+=46+n+d.getUint16(p+30,true)+d.getUint16(p+32,true)}
 return m}
async function entrada(f,x){if(!x||x.u>2e6)return null;const h=new DataView(await f.slice(x.o,x.o+30).arrayBuffer()),i=x.o+30+h.getUint16(26,true)+h.getUint16(28,true),b=f.slice(i,i+x.c);
 return x.met?new Response(b.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob():b}
async function lerPack(f){const r={n:f.name.replace(TIPO.r.ext,''),v:'',s:f.size,ic:''};try{const z=await zipIdx(f),
 k=Object.keys(z).find(k=>/^([^/]+\/)?(pack|pack_icon)\.png$/i.test(k));
 if(k){const img=await createImageBitmap(await entrada(f,z[k])),c=document.createElement('canvas');c.width=c.height=40;const g=c.getContext('2d');g.imageSmoothingEnabled=img.width>64;g.drawImage(img,0,0,40,40);r.ic=c.toDataURL('image/webp',.8)}}catch(e){}
 r.n=r.n.slice(0,60);return r}
async function lerMod(f){const r={n:f.name.replace(/\.jar$/i,''),v:'',s:f.size,ic:''};try{const z=await zipIdx(f),txt=async k=>z[k]?(await entrada(f,z[k])).text():'';let logo='';
 const fab=await txt('fabric.mod.json'),toml=await txt('META-INF/neoforge.mods.toml')||await txt('META-INF/mods.toml'),old=await txt('mcmod.info');
 if(fab){const j=JSON.parse(fab.replace(/[\x00-\x1f]+/g,' '));r.n=j.name||r.n;r.v=j.version||'';logo=typeof j.icon=='object'?Object.values(j.icon).pop():j.icon}
 else if(toml){const g=k=>(new RegExp('^\\s*'+k+'\\s*=\\s*["\']([^"\']+)','m').exec(toml)||[])[1];r.n=g('displayName')||r.n;r.v=g('version')||'';logo=g('logoFile')}
 else if(old){const j=JSON.parse(old),o=(j.modList||j)[0];r.n=o.name||r.n;r.v=o.version||'';logo=o.logoFile}
 const k=[logo&&String(logo).replace(/^\//,''),'pack.png','logo.png','icon.png'].find(k=>k&&z[k]);
 if(k){const img=await createImageBitmap(await entrada(f,z[k])),c=document.createElement('canvas');c.width=c.height=40;const g=c.getContext('2d'),e=40/Math.max(img.width,img.height);g.imageSmoothingEnabled=img.width>64;g.drawImage(img,(40-img.width*e)/2,(40-img.height*e)/2,img.width*e,img.height*e);r.ic=c.toDataURL('image/webp',.8)}}catch(e){}
 r.n=String(r.n).slice(0,60);r.v=String(r.v).startsWith('$')?'':String(r.v).slice(0,24);return r}

async function enviar(lista,k){const T=TIPO[k]||TIPO.m,fs=[...lista].filter(f=>T.ext.test(f.name));if(!fs.length)return toast(T.vazio);
 const total=fs.reduce((t,f)=>t+f.size,0);if(fs.length>MAXN||total>MAXT)return toast('Limite: '+MAXN+' arquivos e 1 GB');
 toast('Lendo '+fs.length+' '+(fs.length==1?T.um:T.varios)+'…');const meta=[];for(const f of fs)meta.push(await(k=='r'?lerPack(f):lerMod(f)));
 const id=crypto.randomUUID(),pasta=(fs[0].webkitRelativePath||'').split('/')[0]||(k=='r'?(fs.length==1?meta[0].n:'Meus resource packs'):'Meus mods');
 const ic=meta.filter(m=>m.ic).concat(meta.filter(m=>!m.ic)).slice(0,4).map(m=>m.ic.length<3500?m.ic||m.n[0]:m.n[0]);
 MEUS.set(id,{fs,meta});send({type:'text',x:MD+JSON.stringify({id,k:k=='r'?'r':undefined,p:pasta.slice(0,50),c:fs.length,s:total,ic})})}
window.escolheMods=()=>{const i=document.createElement('input');i.type='file';i.multiple=true;
 if('webkitdirectory'in i&&!/Android|iPhone|iPad/i.test(navigator.userAgent))i.webkitdirectory=true;else i.accept='.jar';
 i.onchange=()=>enviar(i.files,'m').catch(e=>{console.warn(e);toast('Não consegui ler a pasta')});i.click()};
window.enviaPacks=fs=>enviar(fs,'r').catch(e=>{console.warn(e);toast('Não consegui ler o pack')});
/* no celular o seletor esconde .mcpack quando há filtro de extensão: deixa escolher tudo e confere depois */
window.escolhePacks=()=>{const i=document.createElement('input');i.type='file';i.multiple=true;
 if(!/Android|iPhone|iPad/i.test(navigator.userAgent))i.accept='.zip,.mcpack,.mcaddon';i.onchange=()=>enviaPacks(i.files);i.click()};

/* conexão direta: oferta e resposta vão pela sala; os bytes não */
const gelo=pc=>new Promise(ok=>{if(pc.iceGatheringState=='complete')return ok();const t=setTimeout(ok,3000);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState=='complete'){clearTimeout(t);ok()}})});
const PEND=new Map;
function servir(dc,m){dc.bufferedAmountLowThreshold=262144;const env=async d=>{if(dc.bufferedAmount>1048576)await new Promise(ok=>dc.onbufferedamountlow=ok);dc.send(d)},js=o=>env(JSON.stringify(o));
 dc.onmessage=async e=>{try{const q=JSON.parse(e.data);
  if(q.lista){for(let i=0;i<m.meta.length;i++)await js({item:i,...m.meta[i]});await js({fim:'lista'})}
  if(Array.isArray(q.get)){for(const i of q.get){const f=m.fs[i];if(!f)continue;await js({arq:i,n:f.name,s:f.size});for(let o=0;o<f.size;o+=PED)await env(await f.slice(o,o+PED).arrayBuffer());await js({fimArq:i})}await js({fim:'tudo'})}}catch(e){console.warn('mods',e)}}}
async function sinal(d){if(!d||!S.p||d.to!=S.p.user||(S.p.blk||[]).includes(d.from))return;
 if(d.k=='pede'){const m=MEUS.get(d.id);if(!m)return RM.emit('mods',{to:d.from,from:S.p.user,k:'nao',n:d.n});
  const pc=new RTCPeerConnection(d.r?ICE:semRelay());pc.ondatachannel=e=>servir(e.channel,m);await pc.setRemoteDescription(d.sdp);await pc.setLocalDescription(await pc.createAnswer());await gelo(pc);
  pc.onconnectionstatechange=()=>{if(/failed|closed/.test(pc.connectionState))pc.close()};RM.emit('mods',{to:d.from,from:S.p.user,k:'resp',n:d.n,sdp:pc.localDescription.toJSON()})}
 else{const p=PEND.get(d.n);p&&p(d)}}
let ligado;setInterval(()=>{if(RM&&RM.on&&ligado!==RM){ligado=RM;RM.on('mods',e=>sinal(e&&e.data).catch(x=>console.warn('mods',x)))}},500);
/* 1º só rota direta (rede local, IPv6 ou furo de NAT); o servidor de retransmissão só entra se a direta não abrir */
async function tentar(u,id,relay){const pc=new RTCPeerConnection(relay?ICE:semRelay()),dc=pc.createDataChannel('mods'),n=crypto.randomUUID();dc.binaryType='arraybuffer';
 try{await pc.setLocalDescription(await pc.createOffer());await gelo(pc);
  const r=await new Promise((ok,no)=>{const t=setTimeout(()=>no(Error('Quem enviou não respondeu. Peça para abrir o app.')),12000);PEND.set(n,d=>{clearTimeout(t);PEND.delete(n);d.k=='resp'?ok(d):no(Error('Esse envio expirou. Peça para enviar de novo.'))});RM.emit('mods',{to:u,from:S.p.user,k:'pede',id,n,r:relay,sdp:pc.localDescription.toJSON()})});
  await pc.setRemoteDescription(r.sdp);await new Promise((ok,no)=>{const t=setTimeout(()=>{const e=Error('Não consegui conectar os dois aparelhos.');e.rota=1;no(e)},relay?15000:8000);dc.onopen=()=>{clearTimeout(t);ok()}})}catch(e){pc.close();throw e}
 return{pc,dc}}
const conectar=(u,id)=>tentar(u,id,0).catch(e=>{if(!e.rota)throw e;return tentar(u,id,1)});

function listar(dc){return new Promise((ok,no)=>{const l=[];dc.onclose=()=>no(Error('A conexão caiu.'));dc.onmessage=e=>{const q=JSON.parse(e.data);if(q.fim)ok(l);else if(l.length<MAXN)l[q.item]={n:String(q.n).slice(0,60),v:String(q.v).slice(0,24),s:+q.s||0,ic:icOk(q.ic)?q.ic:''}};dc.send('{"lista":1}')})}
/* APK: grava direto no aparelho, em blocos de 512 KB, com a mesma cara do gravador do navegador */
const b64=bl=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]||'');r.onerror=no;r.readAsDataURL(bl)});
function gravadorApk(nome,mime){const A=window.ResenhaApp,id=A.arqAbrir(nome,mime);if(!id)throw Error('Não consegui criar o arquivo no aparelho.');let buf=[],z=0;
 const solta=async()=>{if(!z)return;const bl=new Blob(buf);buf=[];z=0;if(!A.arqParte(id,await b64(bl)))throw Error('Não consegui gravar. Veja se há espaço livre.')};
 return{async write(d){buf.push(d);z+=d.byteLength;if(z>=524288)await solta()},async close(){await solta();if(!A.arqFechar(id))throw Error('Não consegui salvar o arquivo.')},async abort(){A.arqCancelar(id)}}}
function receber(dc,ids,dir,total,prog,T){return new Promise((ok,no)=>{let a=null,fila=Promise.resolve(),feito=0,n=0;const erro=e=>{dc.onmessage=dc.onclose=null;a&&a.w&&a.w.abort().catch(()=>{});no(e)};
 dc.onclose=()=>erro(Error('A conexão caiu. Toque para tentar de novo.'));
 const passo=async d=>{if(typeof d!='string'){if(!a||(a.r+=d.byteLength)>a.s||(feito+=d.byteLength)>MAXT)throw Error('Arquivo maior que o anunciado.');a.w?await a.w.write(d):a.b.push(d);return prog(feito/total,n+1,ids.length)}
  const q=JSON.parse(d);if('arq'in q){a={n:nomeSeguro(q.n),s:+q.s,r:0,b:[]};if(!T.ext.test(a.n))throw Error('Arquivo recusado.');if(dir)a.w=await(await dir.getFileHandle(a.n,{create:true})).createWritable();else if(window.ResenhaApp&&ResenhaApp.arqAbrir)a.w=gravadorApk(a.n,T.mime);else if(window.ResenhaApp&&a.s>4e7)throw Error('Arquivo grande: atualize o app (APK) para baixar.')}
  else if('fimArq'in q){if(!a||a.r!=a.s)throw Error('Arquivo incompleto.');if(a.w)await a.w.close();else{const l=document.createElement('a');l.href=URL.createObjectURL(new Blob(a.b,{type:T.mime}));l.download=a.n;document.body.append(l);l.click();l.remove();setTimeout(u=>URL.revokeObjectURL(u),60000,l.href)}a=null;n++}
  else if(q.fim){dc.onclose=null;ok(n)}};
 dc.onmessage=e=>{fila=fila.then(()=>passo(e.data)).catch(erro)};dc.send(JSON.stringify({get:ids}))})}

const pinta=id=>document.querySelectorAll('.pmc[data-m="'+CSS.escape(id)+'"]').forEach(c=>{const e=EST.get(id)||{};c.querySelector('.pmp').textContent=e.t||'';const g=c.querySelector('progress');g.hidden=e.p==null;g.value=e.p||0;c.querySelectorAll('button').forEach(b=>b.disabled=!!e.ocupado)});
const diz=(id,o)=>{EST.set(id,o);pinta(id)};
async function baixar(u,o,ids,dir,con){diz(o.id,{t:'Conectando…',ocupado:1});let c=con;try{c=c||await conectar(u,o.id);
 const lista=await listar(c.dc),quais=ids||lista.map((_,i)=>i),total=quais.reduce((t,i)=>t+(lista[i]?lista[i].s:0),0)||1;let ult=0;
 const n=await receber(c.dc,quais,dir,total,(p,k,q)=>{if(Date.now()-ult<200&&p<1)return;ult=Date.now();diz(o.id,{t:'Baixando '+k+' de '+q+' ('+Math.round(p*100)+'%)',p,ocupado:1})},tipo(o));
 diz(o.id,{t:n+' '+(n==1?tipo(o).um+' baixado':tipo(o).varios+' baixados')+(dir?' em “'+dir.name+'”':window.ResenhaApp&&ResenhaApp.arqAbrir?' em Downloads/Resenha':'')})}catch(e){diz(o.id,{t:e.message})}finally{c&&c.pc.close()}}
/* a pasta tem de ser escolhida no toque, antes de conectar */
const destino=async o=>window.showDirectoryPicker?showDirectoryPicker({mode:'readwrite',id:tipo(o).pasta}):null;
const slot=v=>icOk(v)?`<i><img src="${v}" alt=""></i>`:`<i>${esc(String(v||'').slice(0,1).toUpperCase())}</i>`;
async function selecionar(u,o){diz(o.id,{t:'Carregando a lista…',ocupado:1});let c;try{c=await conectar(u,o.id);const l=await listar(c.dc);c.pc.close();diz(o.id,{});
 const w=document.createElement('div');w.className='pml';w.innerHTML=l.map((m,i)=>`<label>${slot(m.ic||m.n)}<span><b>${esc(m.n)}</b><small>${esc(m.v?m.v+', ':'')}${mb(m.s)}</small></span><input type="checkbox" value="${i}" checked></label>`).join('')+'<button class="btn pr"></button>';
 const b=w.querySelector('button'),sel=()=>[...w.querySelectorAll('input:checked')].map(x=>+x.value),conta=()=>{const n=sel().length;b.textContent='Baixar '+n+' '+(n==1?tipo(o).um:tipo(o).varios);b.disabled=!n};w.onchange=conta;conta();
 b.onclick=async()=>{const ids=sel();let dir;try{dir=await destino(o)}catch(e){return}$('#sheet').hidden=true;baixar(u,o,ids,dir)};sheet(o.p,w)}catch(e){c&&c.pc.close();diz(o.id,{t:e.message})}}
function cartao(m,o){const c=document.createElement('div'),meu=S.p&&m.u==S.p.user;c.className='pmc';c.dataset.m=o.id;
 c.innerHTML=`<div class="pmt"><div class="pmg">${[0,1,2,3].map(i=>slot((o.ic||[])[i])).join('')}</div><b>${esc(o.p||'Mods')}</b></div><small>${o.k=='r'?'Resource pack: ':''}${+o.c} ${o.c==1?tipo(o).um:tipo(o).varios}, ${mb(+o.s)}. ${meu?'Deixe o app aberto para a pessoa baixar.':'Só baixe se você confia em @'+esc(m.u)+'.'}</small><small class="pmp"></small><progress max="1" hidden></progress>${meu?'':'<div class="pma"><button class="btn pr">Baixar tudo</button><button class="btn">Selecionar</button></div>'}`;
 if(!meu){const[a,b]=c.querySelectorAll('button');a.onclick=async e=>{e.stopPropagation();let dir;try{dir=await destino(o)}catch(x){return}baixar(m.u,o,null,dir)};b.onclick=e=>{e.stopPropagation();selecionar(m.u,o)}}
 return c}
const el0=el;el=(m,p)=>{if(m.type=='text'&&typeof m.x=='string'&&m.x.startsWith(MD))try{const o=JSON.parse(m.x.slice(MD.length)),d=el0({...m,x:' ',lp:null},p),b=d.querySelector('.bub');[...b.childNodes].forEach(n=>{if(!(n.nodeType==1&&n.matches('.nm,.ft,.tgs')))n.remove()});b.insertBefore(cartao(m,o),b.querySelector('.ft'));setTimeout(pinta,0,o.id);return d}catch(e){console.warn('mods',e)}return el0(m,p)};
document.head.insertAdjacentHTML('beforeend','<style>.pmc{display:flex;flex-direction:column;gap:8px;width:min(300px,70vw);padding:4px 0;white-space:normal}.pmt{display:flex;gap:12px;align-items:center}.pmt b{font-size:16px;line-height:1.25;overflow-wrap:anywhere}.pmg{display:grid;grid-template-columns:1fr 1fr;gap:3px;width:92px;aspect-ratio:1;flex:none;padding:4px;border-radius:10px;background:#0005}.pmg i,.pml i{display:grid;place-items:center;min-width:0;min-height:0;overflow:hidden;border-radius:5px;background:#ffffff14;font:700 16px system-ui;font-style:normal}.pmg img,.pml img{width:100%;height:100%;object-fit:contain;image-rendering:pixelated}.pmc small{opacity:.75}.pmc .pmp:empty{display:none}.pmc progress{width:100%;height:6px;accent-color:#1f6bff}.pmc progress[hidden]{display:none}.pma{display:flex;gap:6px}.pma .btn{flex:1;justify-content:center}.pml label{display:flex;align-items:center;gap:10px;padding:7px 0;cursor:pointer}.pml i{width:36px;height:36px;flex:none}.pml span{flex:1;min-width:0;display:flex;flex-direction:column}.pml input{width:20px;height:20px;accent-color:#1f6bff}.pml .btn{width:100%;position:sticky;bottom:0;justify-content:center}</style>');
})();
