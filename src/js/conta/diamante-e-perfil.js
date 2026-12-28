
/* @@JS_V26 — diamante sólido no menu lateral, topo limpo, página de perfil */
(()=>{
const D=document,q=s=>D.querySelector(s),E=(t,id,h)=>{const e=D.createElement(t);if(id)e.id=id;if(h!=null)e.innerHTML=h;return e};
const cor=c=>/^#[0-9a-f]{6}$/i.test(c)?c:'#2b0a0c',img=s=>typeof s=='string'&&/^data:image\//.test(s)?esc(s):'';
const meu=()=>S.p.pf=S.p.pf||{};
const mmss=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const publica=()=>{const{banner,cover,...t}=meu();try{RM&&RM.presence({pf:t,av:S.p.avatar})}catch(e){}};
function foto(max,cb){const i=E('input');i.type='file';i.accept='image/*';i.onchange=()=>{const f=i.files[0];if(!f)return;const u=URL.createObjectURL(f),m=new Image();m.onload=()=>{const k=Math.min(1,max/m.width),c=E('canvas');c.width=m.width*k;c.height=m.height*k;c.getContext('2d').drawImage(m,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.82));URL.revokeObjectURL(u)};m.onerror=()=>toast('Não consegui abrir essa imagem');m.src=u};i.click()}
function grava(){try{save()}catch(e){toast('Não consegui salvar')}publica()}
let ed=0,quem=null;
window.openProfile=u=>{if(!S.p)return;quem=u&&u!=S.p.user?u:null;ed=0;let r=q('#pf25');if(!r){r=E('div','pf25');D.body.append(r);r.onclick=e=>{if(e.target==r)r.remove()}}desenha()};
function desenha(){const r=q('#pf25');if(!r)return;const me=!quem,u=quem||S.p.user,peer=PEERS.find(p=>p.presence&&p.presence.u==u),o=U[u]||{};
 const d=me?meu():(peer&&peer.presence.pf)||{},tags=(me?S.p.tags:o.tags)||[];if(me&&!d.desde){d.desde=Date.now();grava()}
 const f=(k,ph,max,cls)=>ed?`<input data-f="${k}" class="${cls||''}" maxlength="${max}" placeholder="${ph}" aria-label="${ph}" value="${esc(String(d[k]||''))}">`:d[k]?`<div class="${cls||''}">${esc(String(d[k]))}</div>`:me?`<div class="${cls||''} vz">${ph}</div>`:'';
 const dur=Math.min(3600,Math.max(30,+d.dur||208)),data=t=>new Date(t).toLocaleDateString('pt-BR',{day:'numeric',month:'short',year:'numeric'});
 r.innerHTML=`<article style="--c:${cor(d.cor)}" role="dialog" aria-label="Perfil de @${esc(u)}">
 <div class="bn" ${img(d.banner)?`style="background-image:url('${img(d.banner)}')"`:''}>${ed?'<button data-a="bn">Trocar capa</button>':''}<button class="x" data-a="x" aria-label="Fechar">✕</button>${me?`<button class="pen" data-a="ed" aria-label="Editar perfil">${ed?'✓':'✎'}</button>`:''}</div>
 <div class="av0"><img src="${esc(av(u))}" alt="">${ed?'<button data-a="av">Foto</button>':''}<i class="${me||peer?'on':''}">🌙</i></div><div class="bdg"></div>
 <div class="card"><div class="scr25">${f('nome','Seu nome',32,'nm')||`<div class="nm">${esc(u)}</div>`}<div class="us">${esc(u)}</div>${f('pron','★ Pronomes',40)}${f('status','Frase de status',80,'st')}
 <hr><h5>SOBRE MIM</h5>${ed?`<textarea data-f="sobre" maxlength="190" rows="3" aria-label="Sobre mim">${esc(d.sobre||'')}</textarea>`:`<p>${esc(d.sobre||(me?'Conte algo sobre você':'—'))}</p>`}
 <h5>MEMBRO DESDE</h5><p>◆ ${d.desde?esc(data(d.desde)):'—'}${(me?S.p.mc:o.mc)?` · ⛏ ${esc(me?S.p.mc:o.mc)}`:''}</p>
 ${ed||d.song?`<div class="sp"><h5>OUVINDO SPOTIFY</h5><div class="m"><button class="cv" data-a="cv" ${ed?'':'disabled'} aria-label="Capa do álbum" ${img(d.cover)?`style="background-image:url('${img(d.cover)}')"`:''}>${img(d.cover)?'':'♪'}</button><div>${f('song','Música',60,'sg')}${f('artist','Artista',60)}${f('album','Álbum',60)}${ed?f('dur','Duração em segundos',4):''}</div></div><div class="pbar"><b></b></div><div class="tm"><span>0:00</span><span>${mmss(dur)}</span></div>${d.song?`<button class="go" data-a="sp">Ouvir no Spotify</button>`:''}</div>`:''}
 ${ed?`<h5>COR DO TEMA</h5><input type="color" data-f="cor" value="${cor(d.cor)}" aria-label="Cor do tema"><button class="lk" data-a="old">Editar nome, tag e jogo</button>`:''}</div></div></article>`;
 tags.forEach(t=>{const g=tagCv(t);g&&r.querySelector('.bdg').append(g)});
 r.querySelectorAll('[data-f]').forEach(i=>i.oninput=()=>{meu()[i.dataset.f]=i.value;if(i.type=='color')r.querySelector('article').style.setProperty('--c',i.value)});
 r.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=b.dataset.a;if(a=='x'){if(ed)grava();r.remove()}else if(a=='ed'){if(ed)grava();ed^=1;desenha()}else if(a=='bn')foto(700,x=>{meu().banner=x;grava();desenha()});else if(a=='cv')foto(160,x=>{meu().cover=x;grava();desenha()});else if(a=='av')foto(128,x=>{S.p.avatar=x;U[S.p.user]={...U[S.p.user],av:x};grava();desenha()});else if(a=='sp')window.open('https://open.spotify.com/search/'+encodeURIComponent((d.song||'')+' '+(d.artist||'')),'_blank','noopener');else if(a=='old'){grava();r.remove();tut()}})}
const m0=moreAct;moreAct=i=>i.id=='profile'?tut():m0(i);
D.addEventListener('click',e=>{const m=e.target.closest('#sheet .mb b');if(m){q('#sheet').hidden=true;openProfile(m.textContent.replace(/^@/,''))}else if(e.target.closest('#me25'))openProfile()});
let pub=0;setInterval(()=>{if(!S.p||q('#app').hidden)return;if(!pub&&RM){pub=1;publica()}
 const s=q('#pcs');if(s&&!q('#me25')){const b=E('button','me25',`<img src="${esc(av(S.p.user))}" alt=""><span>@${esc(S.p.user)}<small>Ver perfil</small></span>`);s.append(b)}},700);
})();
