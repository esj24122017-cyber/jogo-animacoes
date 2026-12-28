/* @@JS_V5 — emojis completos, teclado, cores de nome */
const EGRP=[['clock','Recentes'],['smile','Pessoas',[[0x1F600,0x1F64F],[0x1F910,0x1F92F],[0x1F970,0x1F97F],[0x1F44A,0x1F4AA],[0x1F9D0,0x1F9DF],[0x1FAE0,0x1FAF8]]],['leaf','Natureza',[[0x1F400,0x1F43F],[0x1F980,0x1F9AE],[0x1F330,0x1F344],[0x1F300,0x1F320]]],['food','Comida',[[0x1F345,0x1F37F],[0x1F950,0x1F96F],[0x1F32D,0x1F32F],[0x1FAD0,0x1FADB]]],['ball','Atividades',[[0x1F380,0x1F3CA],[0x1F93A,0x1F94F],[0x1F3CF,0x1F3F0]]],['car','Viagem',[[0x1F680,0x1F6FC],[0x1F3D4,0x1F3DF]]],['bulb','Objetos',[[0x1F4A0,0x1F4FF],[0x1F500,0x1F53D],[0x1F9E0,0x1F9FF],[0x1FA70,0x1FAAF]]],['sym','Símbolos',[[0x1F493,0x1F49F],[0x1F9E1,0x1F9E1],[0x2600,0x27BF],[0x1F534,0x1F53D],[0x1F7E0,0x1F7EB]]]];
const EP=/\p{Emoji_Presentation}/u,EK='mc_emo_rec';let ESET;
function emoSets(){if(ESET)return ESET;ESET=EGRP.slice(1).map(g=>{const a=[];g[2].forEach(([x,y])=>{for(let c=x;c<=y;c++){const e=String.fromCodePoint(c);if(EP.test(e))a.push(e)}});return a});return ESET}
function emojiPicker(){const w=document.createElement('div');w.className='ep';const q=document.createElement('input');q.className='in';q.placeholder='Buscar ou rolar…';const tb=document.createElement('div');tb.className='et';const g=document.createElement('div');g.className='eg';
let rec=[];try{rec=JSON.parse(localStorage.getItem(EK))||[]}catch(e){}
const pick=e=>{const i=$('#inp');i.value+=e;ui();rec=[e,...rec.filter(x=>x!=e)].slice(0,32);try{localStorage.setItem(EK,JSON.stringify(rec))}catch(x){}};
const fill=a=>{g.innerHTML='';a.forEach(e=>{const b=document.createElement('button');b.textContent=e;b.onclick=()=>pick(e);g.append(b)});g.scrollTop=0};
const show=k=>{tb.querySelectorAll('button').forEach((b,j)=>b.classList.toggle('on',j==k));fill(k?emoSets()[k-1]:(rec.length?rec:CFG.ui.emojis))};
EGRP.forEach((x,k)=>{const b=document.createElement('button');b.innerHTML=ic(x[0],22);b.title=x[1];b.onclick=()=>show(k);tb.append(b)});
q.oninput=()=>{const v=q.value.trim();if(!v)return show(0);const all=emoSets().flat();fill(EP.test(v)?all.filter(e=>v.includes(e)):all.filter(e=>(EN[e]||'').includes(v.toLowerCase())))};
w.append(q,tb,g);show(rec.length?0:1);sheet('Emojis',w)}
const EN={'😀':'feliz sorriso','😂':'rindo risada kkk','😭':'chorando','😡':'bravo raiva','❤️':'coração amor','🔥':'fogo','💎':'diamante','⛏️':'picareta','👍':'joinha ok','🎉':'festa','💀':'caveira','🐷':'porco','🧟':'zumbi'};
/* teclado: o app acompanha a área visível e mantém a última mensagem à vista */
(function(){const A=$('#app'),V=window.visualViewport;if(!V)return;let near=true;const L=$('#list');
L.addEventListener('scroll',()=>{near=L.scrollHeight-L.scrollTop-L.clientHeight<80},{passive:true});
const fit=()=>{const kb=innerHeight-V.height>120;A.style.setProperty('--vh',V.height+'px');A.style.top=V.offsetTop+'px';A.classList.toggle('kb',kb);if(near)L.scrollTop=1e9};
V.addEventListener('resize',fit);V.addEventListener('scroll',fit);fit();
$('#inp').addEventListener('focus',()=>{near=true;setTimeout(fit,60);setTimeout(fit,320)})})();
/* cor fixa por usuário no nome, como no Discord */
const UC=u=>{let h=0;for(const c of u)h=h*31+c.charCodeAt(0)|0;return 'hsl('+(Math.abs(h)%360)+' 62% 55%)'};
new MutationObserver(r=>r.forEach(x=>x.addedNodes.forEach(n=>{if(n.classList&&n.classList.contains('row')){const a=n.querySelector('.av');a&&n.style.setProperty('--uc',UC(a.dataset.u||''))}}))).observe($('#list'),{childList:true});
/* @@JS_V7 — página única de criação, toasts próprios */
function toast(t){document.querySelectorAll('.tst').forEach(x=>x.remove());const bad=/inválid|não |indispon|digite|informe|escolha|uso|acima|silenci|bloque|máximo|precisa/i.test(t),e=document.createElement('div');e.className='tst'+(bad?' bad':'');e.innerHTML=`<span class="tsi">${bad?'!':'✓'}</span><span>${esc(t)}</span>`;document.body.append(e);setTimeout(()=>{e.classList.add('out');setTimeout(()=>e.remove(),220)},2600)}
const slug=n=>n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/\s+/g,'_').replace(/[^a-z0-9_.]/g,'').slice(0,20);
function tut(){const P=S.p||{},edit=!!P.user,d={theme:document.documentElement.dataset.theme||'light',btn:'lado',teste:'0',...P,nome:P.nome||'',user:P.user||'',mcB:P.mcB??(P.edition=='Bedrock'?P.mc||'':''),mcJ:P.mcJ??(P.edition=='Java'?P.mc||'':''),tags:(Array.isArray(P.tags)&&P.tags.length?P.tags:(!edit&&CFG.tags.some(t=>t.id=='player')?['player']:[])).slice(0,1)},T=$('#tut');let manual=edit;T.hidden=false;T.style.zIndex='2147483000';T.style.pointerEvents='auto';document.querySelectorAll('.page,.menu,#sheet').forEach(x=>{if(x.id=='sheet')x.hidden=true;else x.remove()});
T.innerHTML=`<div class="cr ent"><div class="top"><h2>${edit?'Editar perfil':'Bem-vindo ao Resenha'}</h2><p>${edit?'Mude o que quiser. Fica salvo neste aparelho.':'Só o nome é obrigatório. O resto você completa depois em Editar perfil.'}</p></div>
<section class="card"><h3><i>1</i>Você</h3><div class="hd"><button class="avb" id="avb" type="button" aria-label="Escolher foto"><img class="pv" id="pv" alt=""><span class="avc">${ic('image',18)}</span></button><div class="hc">
<label class="fl"><span>Nome</span><input class="in" id="fn" maxlength="24" placeholder="Como te chamam" autocomplete="off" autocapitalize="words"></label><small class="er" id="e_fn"></small>
<label class="fl"><span>Usuário</span><div class="in at" id="w_fu"><b>@</b><input id="fu" maxlength="20" placeholder="gerado pelo nome" autocomplete="off" autocapitalize="none" spellcheck="false"></div></label><small class="er" id="e_fu"></small></div></div></section>
<section class="card"><h3><i>2</i>No Minecraft <small class="mu">(opcional)</small></h3><p class="hint">O nick é como a call por proximidade te encontra no jogo. Pode preencher depois em Editar perfil.</p>
<div class="two"><label class="fl"><span>${ic('cube',14)} Bedrock</span><input class="in" id="fb" maxlength="16" placeholder="Nick" autocomplete="off"></label><label class="fl"><span>${ic('cup',14)} Java</span><input class="in" id="fj" maxlength="16" placeholder="Nick" autocomplete="off"></label></div><small class="er" id="e_mc"></small></section>
<section class="card"><h3><i>3</i>Sua tag <small class="mu">(opcional)</small></h3><div class="prv" id="prv"></div><div class="tgr" id="tgr"></div><small class="er" id="e_tg"></small></section>
<section class="card more"><details class="fl"><summary>Aparência e preferências</summary><div id="fs"></div></details><details class="fl"><summary>Regras do chat</summary><div id="fr"></div></details></section>
<div class="foot"><button class="btn pr big" id="go" type="button">${edit?'Salvar':'Entrar no Resenha'}</button><small class="mu">${edit?'Você pode editar de novo quando quiser.':'Ao entrar você concorda com as regras. Seu perfil fica neste aparelho.'}</small></div></div>`;
const pv=$('#pv'),fn=$('#fn'),fu=$('#fu'),setAv=()=>pv.src=d.avatar||defAv(d.user||d.nome||'?');
const prv=()=>{const p=$('#prv');p.innerHTML=`<img class="av" src="${pv.src}"><div><div class="nm"><span>@${esc(d.user||'usuario')}</span></div><span class="mu">Olá, pessoal! 👋</span></div>`;const g=d.tags[0]&&tagCv(d.tags[0]);g&&p.querySelector('.nm').append(g)};
fn.value=d.nome;fu.value=d.user;$('#fb').value=d.mcB;$('#fj').value=d.mcJ;setAv();
fn.oninput=()=>{d.nome=fn.value;if(!manual){fu.value=d.user=slug(fn.value)}if(!d.avatar)setAv();prv()};
fu.oninput=()=>{manual=!!fu.value;fu.value=d.user=fu.value.toLowerCase().replace(/[^a-z0-9_.]/g,'');prv()};
$('#fb').oninput=e=>d.mcB=e.target.value.trim();$('#fj').oninput=e=>d.mcJ=e.target.value.trim();
$('#avb').onclick=()=>{const x=$('#fi');x.accept='image/*';x.value='';x.onchange=e=>{const f=e.target.files[0];if(!f)return;const ok=u=>{d.avatar=u;setAv();prv()};const fb=()=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas'),k=Math.min(1,128/Math.max(im.width,im.height));c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.7))};im.onerror=()=>toast('Imagem inválida');im.src=r.result};r.readAsDataURL(f)};try{let done=0;avMake(f,u=>{done=1;ok(u)});setTimeout(()=>{if(!done)fb()},1500)}catch(e){fb()}};if(x.showPicker)try{x.showPicker()}catch(e){x.click()}else x.click()};
CFG.tags.forEach(t=>{const b=document.createElement('button');b.className='tgb'+(d.tags[0]==t.id?' on':'');b.append(tagCv(t.id),t.nome);b.onclick=()=>{d.tags=[t.id];$('#tgr').querySelectorAll('.tgb').forEach(x=>x.classList.toggle('on',x==b));prv()};$('#tgr').append(b)});
$('#fs').append(field({type:'settings'},d));$('#fr').append(rulesNode());prv();
const clr=()=>{T.querySelectorAll('.er').forEach(x=>x.textContent='');T.querySelectorAll('.bad').forEach(x=>x.classList.remove('bad'))};
const fail=(k,m,box,foc)=>{clr();$('#e_'+k).textContent=m;if(box)box.classList.add('bad');try{(foc||box).focus({preventScroll:true})}catch(x){}try{(box||$('#e_'+k)).scrollIntoView({block:'center',behavior:'smooth'})}catch(x){}};
T.addEventListener('input',clr);T.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.tgb'))clr()});
for(const x of['fn','fu','fb','fj'])$('#'+x).addEventListener('keydown',e=>{if(e.key=='Enter'){e.preventDefault();$('#go').click()}});
if(!edit&&!matchMedia('(pointer:coarse)').matches)setTimeout(()=>{try{fn.focus()}catch(e){}},80);
$('#go').onclick=()=>{d.nome=fn.value.trim();
if(!d.nome)return fail('fn','Digite seu nome',fn);
if(!/^[a-z0-9_.]{2,20}$/.test(d.user))return fail('fu','Use de 2 a 20 letras, números, _ ou .',$('#w_fu'),fu);
if(!d.tags.length)d.tags=['player'];
if(d.user!==P.user){const pe=(RM&&RM.peers?RM.peers():PEERS)||[];if(pe.some(q=>!q.isMe&&q.presence&&q.presence.u==d.user&&!(uid&&q.presence.uid===uid)))return fail('fu','Esse @ já está em uso por alguém online',$('#w_fu'),fu)}
S.p={...d,mc:d.mcB||d.mcJ,edition:d.mcB?'Bedrock':'Java',avatar:d.avatar||defAv(d.user)};save();T.hidden=true;theme(S.p.theme);
if(edit){U[S.p.user]={...(U[S.p.user]||{}),av:S.p.avatar,tags:S.p.tags,mc:S.p.mc,ed:S.p.edition};try{window._sync()}catch(e){console.warn('sync perfil',e)}T.hidden=true;try{header()}catch(e){}document.querySelectorAll('img.av[data-u]').forEach(i=>i.src=av(i.dataset.u));const ot=(P.tags||[])[0]||'',nt=(S.p.tags||[])[0]||'';localStorage.setItem('tag_last',nt);toast('Perfil atualizado')}else start()}}
