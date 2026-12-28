/* @@JS_TEST */
const BOTS=[{u:'steve_bot',mc:'Steve',ed:'Java',tags:['helper'],c:'#3b7a4a'},{u:'alex_bot',mc:'Alex',ed:'Bedrock',tags:['premium'],c:'#a14b7a'}];let BT;
function bots(on){clearInterval(BT);BT=null;if(!on){BOTS.forEach(b=>delete U[b.u]);S.m=S.m.filter(m=>!m.bot);draw();online();if(INCALL)callUi();return}
BOTS.forEach(b=>U[b.u]={av:defAv(b.mc,b.c),mc:b.mc,ed:b.ed,tags:b.tags});note('🤖 Modo teste: steve_bot e alex_bot entraram');BT=setInterval(()=>{if(Math.random()<.55)botSay()},8000);setTimeout(botSay,1500);if(INCALL)callUi()}
function botSay(re){const b=BOTS[Math.random()*BOTS.length|0],f=CFG.ui.bots;add({id:'b'+Date.now().toString(36)+Math.random().toString(36).slice(2,4),u:b.u,tags:b.tags,t:Date.now(),rx:{},type:'text',x:f[Math.random()*f.length|0],bot:1,...(re?{re}:{})})}

/* @@JS_TUT */
function field(f,d,cb){const ou=document.createElement('div');ou.style.cssText='display:flex;flex-direction:column;gap:6px';if(f.lb){const l=document.createElement('small');l.className='mu';l.textContent=f.lb;ou.append(l)}const w=document.createElement('div');ou.append(w);if(f.type=='settings'){w.style.cssText='display:flex;flex-direction:column;gap:14px';CFG.set.forEach(x=>w.append(field(x,d,cb)))}
if(f.type=='choice'){w.className='tiles';f.options.forEach(o=>{const b=document.createElement('button');b.className='btn'+(d[f.k]==o.v?' on':'');b.innerHTML=o.s?'<span class="ti">'+ic(o.s,26)+'</span>'+esc(o.t):(o.i?'<span class="ti">'+o.i+'</span>':'')+esc(o.t);b.onclick=()=>{d[f.k]=o.v;if(f.k=='theme')theme(o.v);cb&&cb(f.k);w.querySelectorAll('.btn').forEach(x=>x.classList.remove('on'));b.classList.add('on')};w.append(b)})}
if(f.type=='text'){const i=document.createElement('input');i.className='in';i.placeholder=(f.pre||'')+f.ph;i.value=d[f.k]||'';i.maxLength=20;i.oninput=()=>{if(f.clean)i.value=i.value.toLowerCase().replace(/[^a-z0-9_.]/g,'');d[f.k]=i.value.trim()};w.append(i)}
if(f.type=='photo'){w.className='opts';w.style.alignItems='center';const p=document.createElement('img');p.className='pv';p.src=d.avatar||defAv(d.user||'?');const b=document.createElement('button');b.className='btn';b.innerHTML=ic('image',18)+'Escolher foto';b.onclick=()=>{const x=$('#fi');x.accept='image/*';x.value='';x.onchange=e=>{const fl=e.target.files[0];fl&&avMake(fl,s=>{d.avatar=p.src=s;if(S.p&&d===S.p){U[S.p.user]={...(U[S.p.user]||{}),av:s};save();try{RM&&RM.presence({u:S.p.user,t:Date.now(),tags:S.p.tags,mc:S.p.mc,ed:S.p.edition,av:s})}catch(e){}}})};x.click()};w.append(p,b)}
if(f.type=='tags'){w.className='tgc';CFG.tags.forEach(t=>{const b=document.createElement('button');b.className='btn'+(d.tags.includes(t.id)?' on':'');b.append(tagCv(t.id,1),t.nome);b.onclick=()=>{const i=d.tags.indexOf(t.id);if(i>=0)d.tags.splice(i,1);else{d.tags=[t.id];w.querySelectorAll('.btn').forEach(x=>x.classList.remove('on'))}b.classList.toggle('on',d.tags.includes(t.id))};w.append(b)})}
if(f.type=='info')w.append(rulesNode());return ou}
function tut(){const d={theme:document.documentElement.dataset.theme,edition:'Bedrock',btn:'lado',teste:'0',...S.p,tags:(S.p&&S.p.tags||[]).slice(0,1)},T=$('#tut');let i=0;T.hidden=false;
const draw=()=>{const s=CFG.tut[i],last=i==CFG.tut.length-1;T.innerHTML=`<div class="tc"><div class="pg"><i style="width:${(i+1)/CFG.tut.length*100}%"></i></div><small class="mu stp">Etapa ${i+1} de ${CFG.tut.length}</small><h2>${s.title}</h2><p class="mu">${s.sub||''}</p><div id="f" style="display:flex;flex-direction:column;gap:12px"></div><div class="nav">${i?'<button class="btn" id="bk">Voltar</button>':''}<button class="btn pr" id="nx">${last?'Aceitar e entrar':'Próximo'}</button></div></div>`;
s.fields.forEach(f=>$('#f').append(field(f,d)));if(i)$('#bk').onclick=()=>{i--;draw()};
$('#nx').onclick=async()=>{if(s.fields.some(f=>f.req&&(f.type=='tags'?d.tags.length<f.max:f.k=='user'?!/^[a-z0-9_.]{2,20}$/.test(d.user||''):!d[f.k])))return toast(s.err);if(!last){i++;draw();return}
await NET;if(DB&&uid){try{const u=await DB.collection('users').doc(d.user).get();if(u.exists&&u.data().uid&&u.data().uid!==uid){i=0;draw();return toast('Esse @ já está em uso')}}catch(e){}}
S.p={...d,avatar:d.avatar||defAv(d.user)};save();T.hidden=true;theme(S.p.theme);start()}};draw()}

/* @@JS_BOOT */
function iconSetup(){const a='data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgcng9IjIyIiBmaWxsPSIjMWY2YmZmIi8+PGcgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMTQgMTQpIHNjYWxlKDMuMDQpIiBmaWxsPSJub25lIiBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iMi4yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxyZWN0IHg9IjkiIHk9IjIuNSIgd2lkdGg9IjYiIGhlaWdodD0iMTIiIHJ4PSIzIiBmaWxsPSIjZmZmIi8+PHBhdGggZD0iTTUgMTFhNyA3IDAgMCAwIDE0IDBNMTIgMTh2My41TTguNSAyMS41aDciLz48L2c+PC9zdmc+',z=a;
document.querySelectorAll('link[rel=icon]').forEach(l=>l.remove());document.head.insertAdjacentHTML('beforeend',`<link rel="icon" href="${a}"><link rel="apple-touch-icon" href="${a}"><meta name="theme-color" content="#1f6bff">`);
try{if(location.protocol=='file:')throw 0;const u=URL.createObjectURL(new Blob([JSON.stringify({name:'Resenha',short_name:'Resenha',display:'standalone',background_color:'#1A1A1A',theme_color:'#1f6bff',start_url:location.href.split('#')[0],scope:location.origin+'/',icons:[{src:a,sizes:'192x192',type:'image/png'},{src:z,sizes:'512x512',type:'image/png'}]})],{type:'application/manifest+json'}));document.head.insertAdjacentHTML('beforeend',`<link rel="manifest" href="${u}">`)}catch(e){}}
function start(){if(!lock||BLK)return;$('#app').hidden=false;wire();shown=Math.min(CFG.ui.inicial,S.m.length);draw();if(S.p.teste=='1')bots(1);if(!window.NS){NS=1;netStart()}}
(async()=>{iconSetup();
NET=net();const t0=Date.now();try{const v=localStorage.getItem('mc2');if(v){S=await unzip(v);U=S.U||{}}}catch(e){}if(S.seed!==SEED){S.m=[];S.seed=SEED}else S.m=(S.m||[]).filter(m=>m&&m.t>=GL.start());
await new Promise(r=>setTimeout(r,Math.max(0,1500-(Date.now()-t0))));$('#splash').hidden=true;
lock();if(BLK)return;if(!S.p&&window.TESTE){S.p={user:'testador',avatar:defAv('testador'),mc:'Testador',edition:'Bedrock',tags:[],theme:'light',btn:'lado',teste:'0'};save()}if(S.p){theme(S.p.theme);start()}else tut()})();

/* @@JS_CALLS — call normal e por proximidade */
const pres=pid=>{const p=PEERS.find(x=>x.peer==pid);return p&&p.presence||{}};
const sameCall=pid=>pres(pid).call==CM&&(!window.PRIV||pid==window.PRIV);
// cartão aparece enquanto o MineHost manda o par (alcance + 3 blocos de folga); sem dados ou eu fora do jogo: ninguém some
function near(nick){if(CM!='p'||!PX)return true;return pxPar(PX,PN,nick)!==null}
function pxInfo(nick){const m=PX&&pxPar(PX,PN,nick);return m?{d:m.d,v:m.v}:null}
function pxLabels(){if(CM!='p'||!INCALL)return;const st=$('#pxs');if(st){const pl=PX&&PX.players,me=pl&&pxk(pl,PN),n=pl?Object.keys(pl).length:0;
st.textContent=!PX?'Aguardando o servidor…':me?me+' · alcance '+(PX.voice||48)+' blocos · '+n+' no jogo':'"'+PN+'" não está no jogo: entre com esse nick';st.classList.toggle('warn',!!(PX&&!me))}
document.querySelectorAll('#cg .ct[data-k],#call .stage25[data-k]:not([data-k=""])').forEach(t=>{const k=t.dataset.k;if(k=='me'){t.querySelector('.cd')?.remove();return}const i=pxInfo(pres(k).pn||'');let c=t.querySelector('.cd');if(!c){c=document.createElement('small');c.className='cd';t.append(c)}
c.textContent=i?(i.d<2?'do seu lado':Math.round(i.d)+' m'):'';t.style.opacity=i?(.45+.55*i.v).toFixed(2):''})}
function proxTick(){if(CM!='p'||!PX)return;try{dimTick(PX,PN)}catch(e){}if(PX.players&&Object.keys(PX.players).length&&!pxk(PX.players,PN)&&!window._pxNick){window._pxNick=1;toast('Não achei "'+PN+'" no jogo: entre no servidor com esse nick')}Object.entries(VR).forEach(([pid,v])=>v.atualizar(PX,PN,pres(pid).pn||''));if(!MOB||Date.now()-(proxTick.l||0)>500){proxTick.l=Date.now();pxLabels()}const k=parts().map(p=>p.k).join();if(k!=proxTick.k){proxTick.k=k;callUi()}}
function mhCfg(){const q=new URLSearchParams(location.search);if(q.get('prox'))localStorage.setItem('mc_mh',JSON.stringify({porta:q.get('prox'),chave:q.get('k')}));try{return JSON.parse(localStorage.getItem('mc_mh'))}catch(e){return null}}
function callMenu(){const w=document.createElement('div');w.className='cpk';[['n','phone','Call normal','Todo mundo do #Geral junto.'],['p','radar','Call por proximidade','Você só ouve e vê quem está perto de você no jogo.']].filter(x=>x[0]!='p'||(window.SRVST&&SRVST.on)).forEach(([m,i,t,d])=>{const b=document.createElement('button');b.className='btn';b.innerHTML=`<span class="ci">${ic(i,24)}</span><span><b>${t}</b><small>${d}</small></span>`;b.onclick=()=>callPick(m);w.append(b)});sheet('Iniciar call',w)}
function callPick(m){if(INCALL){if(CM==m)return openCall();hang()}go(m)}/* a versão completa (nick e edição do jogo) fica em @@JS_SRV */
async function go(m){$('#sheet').hidden=true;if(m=='p'&&!srvOn())return toast('O servidor está desligado');const first=!PEERS.some(p=>!p.isMe&&p.presence&&p.presence.call==m);CM=m;await startCall();if(!INCALL)return;
if(first&&!(m=='p'&&window.SRV_ON))send({type:'call',cm:m})}
