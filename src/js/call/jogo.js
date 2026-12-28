/* @@JS_JOGO — Perguntas na call: uma pergunta por vez, para uma pessoa por vez. Todos na call veem a mesma coisa. */
(()=>{
/* três níveis: leve, pessoal e mais próximo. Só sobe quando a brincadeira rende: precisa de tempo E de perguntas */
const Q=['O que você faria hoje se não precisasse dormir?','Qual foi a coisa mais aleatória que te fez rir essa semana?','Que comida você defende mesmo que todo mundo critique?','Qual música você está ouvindo sem parar?','Se pudesse acordar em outro lugar amanhã, onde seria?','Qual mania sua quase ninguém percebe?','O que sempre melhora um dia ruim pra você?','Que filme ou série você veria de novo agora?','Qual era seu maior medo bobo quando criança?','Você é mais de planejar ou de ver no que dá?','O que você aprendeu sozinho e tem orgulho?','Qual lembrança sempre te faz rir?',
'O que faz você confiar em alguém?','Como você demonstra que se importa?','O que as pessoas entendem errado sobre você?','Qual foi a coisa mais legal que já fizeram por você?','Com quem você conversa quando não está bem?','Que sonho você quase não conta pra ninguém?','O que faz uma conversa te prender até tarde?','Qual detalhe numa pessoa você sempre repara?','Quando você sente saudade, você fala ou espera?','O que você queria ouvir mais vezes?','Como é um dia perfeito pra você?','O que te deixa sem graça de um jeito bom?',
'Qual foi sua primeira impressão de mim, e o que mudou?','Que música te faria lembrar desta call?','O que você ainda quer descobrir sobre mim?','Você é de dar o primeiro passo ou de deixar pistas?','O que te faz querer ficar mais cinco minutos aqui?','Que passeio você toparia fazer comigo?','Qual momento nosso você lembra com carinho?','O que você queria me perguntar e ainda não perguntou?','Tem algo que você gosta em mim e nunca falou?','Quando você gosta de alguém, o que muda no seu jeito?'];
const nivel=(n,seg)=>n>=14&&seg>=720?3:n>=6&&seg>=300?2:1,TETO=[0,12,24,Q.length];
document.head.insertAdjacentHTML('beforeend',`<style>#jgc{position:absolute;inset:0;z-index:6;border-radius:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:22px;overflow:auto;text-align:center;color:#fff;background:radial-gradient(120% 90% at 50% 0,#3b2470,#15121f 70%)}
body>#jgc{position:fixed;inset:90px 12px 150px;z-index:66;border-radius:24px}
#jgc img{width:76px;height:76px;border-radius:50%;object-fit:cover;box-shadow:0 0 0 3px #b98cff,0 0 30px #8f5bff}#jgc img[hidden],#jgc button[hidden]{display:none}
#jgc small{font-family:inherit;font-weight:700;font-size:15px;color:#c3b0ff}#jgc p{margin:0;max-width:620px;min-height:2.6em;font-family:inherit;font-weight:800;font-size:clamp(20px,3.2vw,34px);line-height:1.3}
#jgc b{font-size:28px;font-variant-numeric:tabular-nums;color:#c3b0ff;border:3px solid #7a4dff;border-radius:99px;min-width:74px;padding:6px 10px}#jgc b:empty{display:none}#jgc b.fim{color:#ff8a8a;border-color:#ff5c5c}
#jgc div{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}#jgc button{border:0;border-radius:14px;padding:12px 24px;background:#fff1;color:#fff;font-family:inherit;font-weight:700;font-size:15px;cursor:pointer}#jgc button.pr{background:#7a4dff}
body.jg-on #camb{display:none}body #call .ct.jgv{box-shadow:0 0 0 3px #b98cff,0 0 34px #8f5bff!important;border-color:#b98cff!important}body #call #jg[aria-pressed=true]{background:#7a4dff!important}</style>`);
const bt=document.createElement('button');bt.type='button';bt.id='jg';bt.className='cbtn';bt.title='Jogos';bt.setAttribute('aria-label',bt.title);
bt.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.5 8.5 0 0 1-12.3 7.6L3 21l1.9-5.7A8.5 8.5 0 1 1 21 11.5zM10 9a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.8-.9 1.4M12.5 15.5v.01"/></svg>';
let card=null,est=null,anim=0,rel=0,fim=0,sai=0,fase='',dono='',time=[],usadas=new Set(),ligado=null,feitas=0,ini=0;
const eu=()=>myPeer()||'me',gente=()=>parts().map(p=>({id:p.me?eu():p.pid||p.k,k:p.k,u:p.u,me:p.me}));
const nome=id=>{const g=gente().find(p=>p.id==id);return g?'@'+g.u:'Alguém'},manda=d=>RM&&RM.emit('jogo',{cm:CM,...d});
function embaralha(el,txt){clearInterval(anim);const C='!<>-_\\/[]{}=+*^?#$%&@01ABXZ',t0=Date.now();
 anim=setInterval(()=>{const n=(Date.now()-t0)/1600*(txt.length+8);el.textContent=[...txt].map((c,i)=>c==' '||i<n-8?c:C[Math.random()*C.length|0]).join('');if(n-8>=txt.length){clearInterval(anim);el.textContent=txt}},30)}
function fechar(){clearInterval(anim);clearInterval(rel);clearTimeout(sai);card&&card.remove();card=null;est=null;fase='';dono='';time=[];feitas=0;ini=0;document.body.classList.remove('jg-on');bt.setAttribute('aria-pressed',false);marcar()}
const encerrar=()=>{manda({fim:1});fechar()};
function marcar(){const g=est&&gente().find(p=>p.id==est.who);document.querySelectorAll('#call .ct').forEach(t=>t.classList.toggle('jgv',!!g&&t.dataset.k==g.k))}
/* o cartão fica no lugar do vídeo principal */
function lugar(){const st=document.querySelector('#call .stage25')||document.body;if(card&&card.parentNode!==st)st.append(card)}
const resta=()=>Math.max(0,Math.ceil((fim-Date.now())/1000));
function relogio(s){clearInterval(rel);fim=Date.now()+s*1000;const el=card.querySelector('b'),pinta=()=>{const r=resta();el.textContent=r?r+'s':'Tempo!';el.classList.toggle('fim',r<=10);if(!r)clearInterval(rel)};pinta();rel=setInterval(pinta,250)}
function tela(titulo,texto,botoes,foto){clearInterval(anim);clearInterval(rel);if(card){const b=card.querySelector('b');b.textContent='';b.className=''}clearTimeout(sai);
 if(!card){card=document.createElement('div');card.id='jgc';card.setAttribute('role','dialog');card.innerHTML='<img alt="" hidden><small></small><p></p><b></b><div></div>';lugar()}
 const im=card.querySelector('img');im.hidden=!foto;if(foto)im.src=av(foto);card.querySelector('small').textContent=titulo;card.querySelector('p').textContent=texto;
 const cx=card.querySelector('div');cx.textContent='';botoes.forEach(([n,fn],k)=>{const b=document.createElement('button');b.type='button';b.textContent=n;if(!k&&botoes.length>1)b.className='pr';b.onclick=e=>{e.stopPropagation();fn()};cx.append(b)});
 document.body.classList.add('jg-on');bt.setAttribute('aria-pressed',true)}
function mostrar(d){est=d;fase='jogo';time=d.p;feitas=d.n||0;ini=Date.now()-(d.t||0)*1000;usadas.add(d.i);const g=gente().find(p=>p.id==d.who);
 tela(!g?'Próxima pergunta':g.me?'Sua vez · quem passa é a outra pessoa':'Vez de @'+g.u,'',[g&&g.me?['Trocar pergunta',()=>proxima(true)]:['Próxima',()=>proxima()],['Encerrar',encerrar]],g&&g.u);embaralha(card.querySelector('p'),Q[d.i]);relogio(Number.isFinite(d.r)?Math.min(60,Math.max(0,d.r)):60);marcar()}
/* trocar = quem responde não quis essa: vem outra, a vez continua e não conta para subir de nível */
function proxima(trocar){const aqui=gente().map(p=>p.id),l=time.filter(id=>aqui.includes(id)).sort();if(l.length<2)return encerrar();
 const n=est?feitas+(trocar?0:1):0,seg=est?Math.round((Date.now()-ini)/1000):0,nv=nivel(n,seg),livre=(de,ate)=>Q.map((_,i)=>i).filter(i=>i>=de&&i<ate&&!usadas.has(i));
 let livres=livre(TETO[nv-1],TETO[nv]);if(!livres.length)livres=livre(0,TETO[nv]);if(!livres.length){usadas.clear();livres=livre(TETO[nv-1],TETO[nv])}
 const at=est?l.indexOf(est.who):-1,who=trocar&&at>=0?est.who:at<0?l[Math.random()*l.length|0]:l[(at+1)%l.length];
 const d={i:livres[Math.random()*livres.length|0],who,p:l,n,t:seg};manda(d);mostrar(d)}
/* só começa depois que a outra pessoa topar */
function convidar(){if(gente().length<2)return toast('Chame alguém para a call antes');fase='espera';dono=eu();time=[dono];manda({pede:1});
 tela('Convite enviado','Esperando a outra pessoa topar…',[['Cancelar',encerrar]])}
bt.onclick=()=>window.jogosBotao?jogosBotao(!!fase,convidar,encerrar):fase?encerrar():convidar();
function recebe(e){const d=e&&e.data;if(e.isMe||!INCALL||!d||d.cm!==CM||!sameCall(e.peer))return;const de=e.peer;
 if(d.pede){if(window.JG2||fase=='jogo'||(fase=='espera'&&dono==eu()&&eu()<de))return;dono=de;fase='convite';
  return tela(nome(de)+' chamou você','Quer jogar um jogo de perguntas?',[['Quero jogar',()=>{fase='espera';manda({sim:1,para:de});tela('Boa!','Sorteando a primeira pergunta…',[['Sair',fechar]])}],['Agora não',()=>{manda({nao:1,para:de});fechar()}]])}
 if(d.sim){if(d.para!==eu()||dono!==eu())return;if(!time.includes(de))time.push(de);if(est){const n={...est,p:time,r:resta(),t:Math.round((Date.now()-ini)/1000)};manda(n);return mostrar(n)}return proxima()}
 if(d.nao){if(d.para===eu()&&fase=='espera'){tela('Tudo bem',nome(de)+' não quer jogar agora.',[['Fechar',fechar]]);sai=setTimeout(fechar,5000)}return}
 if(d.fim){if(de===dono||time.includes(de))fechar();return}
 if(fase&&Number.isInteger(d.i)&&Q[d.i]&&typeof d.who=='string'&&Array.isArray(d.p)&&d.p.includes(eu())&&!(est&&de===est.who&&d.i!==est.i&&d.who!==est.who))mostrar({i:d.i,who:d.who,p:d.p,r:d.r,n:+d.n||0,t:+d.t||0})}
setInterval(()=>{try{if(RM&&RM.on&&ligado!==RM){ligado=RM;RM.on('jogo',recebe)}
 if(!INCALL){if(card)fechar();usadas.clear();return}if(fase=='jogo'){const aqui=gente().map(p=>p.id);if(time.filter(id=>aqui.includes(id)).length<2)fechar()}const cb=document.querySelector('#call .cb');if(cb&&bt.parentNode!==cb)cb.insertBefore(bt,cb.querySelector('#hg'));lugar();marcar()}catch(e){}},500);
})();
