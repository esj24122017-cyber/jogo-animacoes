/* @@JS_JOGOS2 — Jogos em dupla na call. Quem convidou guarda o estado; o outro só envia cliques. */
(()=>{
const NOMES={dama:'⚫ Dama',ludo:'🎲 Ludo',velha:'❌ Velha',lig4:'🔵 Lig 4',rev:'⚪ Reversi',sint:'✨ Sintonia'};
const PARES=[['Praia','Montanha'],['Acordar cedo','Dormir tarde'],['Mensagem','Áudio'],['Filme em casa','Passeio na rua'],['Doce','Salgado'],['Chuva','Sol'],['Plano feito','Surpresa'],['Cidade grande','Interior'],['Abraço','Palavras bonitas'],['Cozinhar junto','Pedir comida']];
document.head.insertAdjacentHTML('beforeend',`<style>#jg2{position:absolute;inset:0;z-index:6;border-radius:inherit;display:flex;flex-direction:column;align-items:center;gap:8px;padding:max(10px,env(safe-area-inset-top)) 8px max(10px,env(safe-area-inset-bottom));overflow:auto;text-align:center;color:#fff;background:#17131f;font-weight:700}
body>#jg2{position:fixed;z-index:70;border-radius:0}#jg2 *{font-family:inherit;box-sizing:border-box}
#jg2 button{border:0;cursor:pointer;color:#fff;touch-action:manipulation}#jg2 .ac{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}#jg2 .ac button{border-radius:14px;padding:11px 16px;background:#fff2;font-weight:700;font-size:15px}#jg2 .ac .on{background:#7a4dff}
#jg2 .tb{display:grid;width:min(100%,62vh,520px);flex:none;border:5px solid #3b2a1d;border-radius:8px;box-shadow:0 8px 24px #0008}
#jg2 .tb button{padding:0;aspect-ratio:1;min-width:0;min-height:0;display:flex;flex-wrap:wrap;align-content:center;justify-content:center;border-radius:0}
#jg2 i{width:84%;aspect-ratio:1;border-radius:50%;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:clamp(7px,2.1vw,11px);overflow:hidden;white-space:nowrap;box-shadow:0 3px 0 #0009,inset 0 0 0 3px #8884}
#jg2 i.p0{background:radial-gradient(circle at 35% 30%,#fff,#cfcfcf);color:#111}#jg2 i.p1{background:radial-gradient(circle at 35% 30%,#555,#0b0b0d);color:#fff;border:1px solid #999}
#jg2 i.l0{background:#e5484d;color:#fff}#jg2 i.l1{background:#2f6fe0;color:#fff}#jg2 .se{outline:4px solid #ffd23f;outline-offset:-4px}
#jg2v{position:fixed;right:12px;bottom:96px;z-index:71;border:0;border-radius:20px;padding:12px 16px;background:#7a4dff;color:#fff;font:700 14px inherit}</style>`);
let card,volta,s=null,ligado=null,rel=null;
const manda=d=>RM&&s&&RM.emit('jogo2',{cm:CM,para:s.par,...d});
const gente=()=>parts().filter(p=>!p.me),nome=id=>{const g=gente().find(p=>p.pid==id);return g?g.u:'?'};
function el(tag,txt,cls,fn){const e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;if(fn){e.type='button';e.onclick=ev=>{ev.stopPropagation();fn()}}return e}
const botoes=l=>{const d=el('div','','ac');l.forEach(([n,fn,on])=>d.append(el('button',n,on?'on':'',fn)));return d};
function lugar(){const st=(innerWidth>700&&document.querySelector('#call .stage25'))||document.body;if(card&&card.parentNode!==st)st.append(card)}
function mostra(v){if(!card)return;card.style.display=v?'flex':'none';volta?.remove();volta=null;if(!v){volta=el('button','🎮 Voltar ao jogo','',()=>mostra(true));volta.id='jg2v';document.body.append(volta)}}
function fechar(){clearInterval(rel);rel=null;card?.remove();volta?.remove();card=volta=null;s=null;window.JG2=0}
const sair=()=>{manda({fim:1});fechar()};
function tela(...itens){if(!card){card=el('div');card.id='jg2';lugar()}window.JG2=1;card.replaceChildren(botoes([['↩ Voltar pra call',()=>mostra(false)],['Sair do jogo',sair]]),...itens)}

const inicio={menu:()=>({}),dama:()=>({b:DAMA.novo(),sel:[],q:0}),ludo:()=>({p:[[-1,-1,-1,-1],[-1,-1,-1,-1]],d:0,ult:0}),velha:()=>({b:Array(9).fill(-1)}),lig4:()=>({b:Array(42).fill(-1)}),
 rev:()=>{const b=Array(64).fill(-1);b[27]=b[36]=0;b[28]=b[35]=1;return{b}},sint:()=>({r:0,pts:0,e:[null,null],seed:Math.random()*PARES.length|0})};
const novo=t=>({t,vez:0,venc:null,votos:[null,null],seg:0,...inicio[t]()});
const envia=()=>{manda({g:s.g});desenha()};
const agir=a=>s.eu==0?acao(0,a):manda({a});
function votar(q,t){if(!NOMES[t])return;const g=s.g;g.votos[q]=t;
 if(!rel){g.seg=15;rel=setInterval(()=>{const g=s.g;if(--g.seg<=0){clearInterval(rel);rel=null;const v=g.votos.filter(Boolean);s.g=novo(v[Math.random()*v.length|0])}envia()},1000)}envia()}
const linha=(b,w,h,n)=>b.some((v,i)=>v>=0&&[[1,0],[0,1],[1,1],[-1,1]].some(([dx,dy])=>[...Array(n).keys()].every(k=>{const x=i%w+dx*k,y=(i/w|0)+dy*k;return x>=0&&x<w&&y<h&&b[y*w+x]==v})));
const vira=(b,i,q)=>{if(b[i]>=0)return[];const out=[];for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){if(!dx&&!dy)continue;let x=i%8+dx,y=(i>>3)+dy;const l=[];while(x>=0&&x<8&&y>=0&&y<8&&b[y*8+x]==1-q){l.push(y*8+x);x+=dx;y+=dy}if(l.length&&x>=0&&x<8&&y>=0&&y<8&&b[y*8+x]==q)out.push(...l)}return out};
const podeLudo=(g,t)=>{const p=g.p[g.vez][t];return g.d>0&&(p<0?g.d==6:p+g.d<=56)};
const casa=(q,p)=>(p+q*26)%52,fim=(g,v)=>{g.venc=v};
const conta=(b,v)=>b.filter(x=>x==v).length;

function acao(q,a){const g=s.g;if(!g||!a)return;
 if(a.voto)return g.t=='menu'&&votar(q,a.voto);
 if(a.menu){s.g=novo('menu');return envia()}
 if(g.t=='menu'||g.venc!==null)return;
 if(g.t=='sint'){if(a.prox){if(g.e.includes(null))return;g.r++;g.e=[null,null]}else{if(g.e[q]!==null||g.r>=PARES.length)return;g.e[q]=a.esc?1:0;if(g.e[0]===g.e[1])g.pts++}return envia()}
 if(g.vez!=q)return;const i=a.i;
 if(g.t=='velha'){if(g.b[i]!==-1)return;g.b[i]=q;if(linha(g.b,3,3,3))fim(g,q);else if(!g.b.includes(-1))fim(g,-1);else g.vez=1-q}
 if(g.t=='lig4'){let j=35+i%7;while(j>=0&&g.b[j]>=0)j-=7;if(!(j>=0))return;g.b[j]=q;if(linha(g.b,7,6,4))fim(g,q);else if(!g.b.includes(-1))fim(g,-1);else g.vez=1-q}
 if(g.t=='rev'){const v=vira(g.b,i,q);if(!v.length)return;[i,...v].forEach(k=>g.b[k]=q);const tem=p=>g.b.some((_,k)=>vira(g.b,k,p).length);
  if(tem(1-q))g.vez=1-q;else if(!tem(q)){const d=conta(g.b,0)-conta(g.b,1);fim(g,d>0?0:d<0?1:-1)}}
 if(g.t=='dama'){const l=DAMA.jogadas(g.b,q+1),k=g.sel.length,m=k&&l.find(m=>g.sel.every((p,n)=>m.p[n]==p)&&m.p[k]==i);
  if(!m){g.sel=l.some(m=>m.p[0]==i)?[i]:[];return envia()}
  g.sel.push(i);if(g.sel.length==m.p.length){const p=g.b[m.p[0]];g.q=p>2&&!m.c.length?g.q+1:0;g.b=DAMA.aplica(g.b,m);g.sel=[];g.vez=1-q;if(!DAMA.jogadas(g.b,g.vez+1).length)fim(g,q);else if(g.q>=40)fim(g,-1)}}
 if(g.t=='ludo'){if(a.dado){if(g.d)return;g.d=g.ult=1+Math.random()*6|0;if(![0,1,2,3].some(t=>podeLudo(g,t))){g.d=0;g.vez=1-q}}
  else{const t=a.t;if(!(t>=0&&t<4)||!podeLudo(g,t))return;const p=g.p[q][t]<0?0:g.p[q][t]+g.d;g.p[q][t]=p;
   if(p<=50){const k=casa(q,p);if(![0,8,13,21,26,34,39,47].includes(k))g.p[1-q]=g.p[1-q].map(o=>o>=0&&o<=50&&casa(1-q,o)==k?-1:o)}
   if(g.p[q].every(o=>o==56))fim(g,q);else if(g.d!=6)g.vez=1-q;g.d=0}}
 envia()}

const RING='61 62 63 64 65 56 46 36 26 16 06 07 08 18 28 38 48 58 69 6a 6b 6c 6d 6e 7e 8e 8d 8c 8b 8a 89 98 a8 b8 c8 d8 e8 e7 e6 d6 c6 b6 a6 96 85 84 83 82 81 80 70 60'.split(' ').map(x=>parseInt(x[0],15)*15+parseInt(x[1],15));
const RETA=[[106,107,108,109,110],[118,117,116,115,114]],BASE=[[32,34,62,64],[160,162,190,192]];
const grade=(n,w)=>{const d=el('div','','tb');d.style.gridTemplateColumns=`repeat(${w},1fr)`;for(let i=0;i<n;i++)d.append(el('button','','',()=>{}));return d};
function desenha(){if(!s||!s.g)return;const g=s.g,eu=s.eu,nk=eu==0?[S.p.user,nome(s.par)]:[nome(s.par),S.p.user],curto=q=>nk[q].slice(0,6);
 if(g.t=='menu')return tela(el('h2',g.seg?`Começa em ${g.seg}s`:'Escolham o jogo'),botoes(Object.entries(NOMES).map(([k,n])=>{const v=nk.filter((_,q)=>g.votos[q]==k);return[n+(v.length?' · @'+v.join(' @'):''),()=>agir({voto:k}),g.votos[eu]==k]})));
 const outro=botoes([['Trocar de jogo',()=>agir({menu:1})]]);
 if(g.t=='sint'){if(g.r>=PARES.length)return tela(el('h2',`Vocês combinaram ${g.pts} de ${PARES.length} ✨`),outro);
  const par=PARES[(g.seed+g.r)%PARES.length],os=!g.e.includes(null);
  return tela(el('div',`${g.r+1} de ${PARES.length} · combinaram ${g.pts}`),botoes(par.map((t,k)=>[t,()=>agir({esc:k}),g.e[eu]===k])),el('div',os?(g.e[0]==g.e[1]?'Combinou! ✨':`@${nk[1-eu]} escolheu “${par[g.e[1-eu]]}”`):'A resposta aparece quando os dois escolherem.'),...(os?[botoes([['Próxima',()=>agir({prox:1})]])]:[]),outro)}
 const status=el('h3',g.venc===null?(g.vez==eu?'Sua vez!':'Vez de @'+nk[g.vez]):g.venc<0?'Empate!':`🏆 @${nk[g.venc]} venceu!`);
 const peca=(q,txt,c='p')=>el('i',txt,c+q),extra=[];let tb;
 const põe=(c,i)=>c.onclick=()=>agir({i});
 if(g.t=='ludo'){tb=grade(225,15);const cs=[...tb.children];cs.forEach((c,i)=>{const y=i/15|0,x=i%15;c.style.background=(y<6||y>8)&&(x<6||x>8)?(y<6&&x<6?'#8f2630':y>8&&x>8?'#1f488f':'#2a2438'):'#eee';c.style.boxShadow='inset 0 0 0 1px #0003';c.style.color='#333';c.style.fontSize='10px'});
  RETA.forEach((r,q)=>r.forEach(i=>cs[i].style.background=q?'#2f6fe0':'#e5484d'));cs[RING[0]].style.background='#e5484d';cs[RING[26]].style.background='#2f6fe0';cs[112].textContent='🏁';[8,13,21,34,39,47].forEach(k=>cs[RING[k]].textContent='★');
  g.p.forEach((ts,q)=>ts.forEach((p,t)=>{const i=p<0?BASE[q][t]:p<=50?RING[casa(q,p)]:p<56?RETA[q][p-51]:q?127:97,e=peca(q,curto(q),'l');e.style.width='100%';e.style.fontSize='clamp(6px,1.6vw,9px)';
   if(q==eu&&q==g.vez&&podeLudo(g,t))e.classList.add('se');e.onclick=()=>agir({t});cs[i].append(e);if(cs[i].children.length>1)[...cs[i].children].forEach(x=>x.style.width='50%')}));
  extra.push(botoes([[g.d?`Saiu ${g.d}: toque na peça`:`🎲 Jogar dado${g.ult?' (último: '+g.ult+')':''}`,()=>agir({dado:1}),g.vez==eu&&!g.d]]))}
 else{const [n,w]=g.t=='velha'?[9,3]:g.t=='lig4'?[42,7]:[64,8];tb=grade(n,w);const cs=[...tb.children];
  if(g.t=='dama'){const l=DAMA.jogadas(g.b,g.vez+1),k=g.sel.length,alvo=k?l.filter(m=>g.sel.every((p,n)=>m.p[n]==p)).map(m=>m.p[k]):[],vista=g.b.slice();
   if(k>1){vista[g.sel[k-1]]=vista[g.sel[0]];vista[g.sel[0]]=0}
   for(let x=0;x<64;x++){const i=eu?63-x:x,c=cs[x],p=vista[i];põe(c,i);c.style.background=((i>>3)+i%8)%2?'#5a4636':'#e9dcc3';
    if(p){const q=DAMA.dono(p)-1;c.append(peca(q,(p>2?'♛':'')+curto(q)))}
    if(k&&g.sel[k-1]==i)c.classList.add('se');if(alvo.includes(i)){c.style.background='#2f8f68'}}
   if(k)extra.push(el('div',`✋ @${nk[g.vez]} está movendo`));else if(l[0]?.c.length&&g.venc===null)extra.push(el('div','Captura obrigatória!'))}
  else g.b.forEach((q,i)=>{const c=cs[i];põe(c,i);c.style.background=g.t=='lig4'?'#1e3a8a':g.t=='rev'?'#1f6b45':'#3a3348';c.style.boxShadow='inset 0 0 0 1px #0006';if(q>=0)c.append(peca(q,curto(q)));else if(g.t=='rev'&&g.vez==eu&&vira(g.b,i,eu).length)c.classList.add('se')});
  if(g.t=='rev')extra.push(el('div',`@${nk[0]} ${conta(g.b,0)} × ${conta(g.b,1)} @${nk[1]}`))}
 tela(status,tb,...extra,el('div',`Você: ${g.t=='ludo'?(eu?'azul':'vermelho'):(eu?'pretas':'brancas')}`),outro)}

function convidar(){const g=gente().filter(p=>p.pid);if(!g.length)return toast('Chame alguém para a call antes');
 const vai=par=>{const sh=document.querySelector('#sheet');if(sh)sh.hidden=true;s={par,eu:0,g:null};manda({pede:'jogos'});tela(el('div','Convite enviado para @'+nome(par)+'…'))};
 if(g.length==1)return vai(g[0].pid);const w=el('div','','cpk');g.forEach(p=>w.append(el('button','@'+p.u,'btn',()=>vai(p.pid))));sheet('Jogar com quem?',w)}
function recebe(e){const d=e&&e.data;if(e.isMe||!INCALL||!d||d.cm!==CM||d.para!==myPeer()||!sameCall(e.peer))return;const de=e.peer;
 if(d.pede=='jogos'){if(s||document.querySelector('#jgc'))return;s={par:de,eu:1,g:null};return tela(el('h2','@'+nome(de)+' chamou você para jogar'),botoes([['Quero jogar',()=>manda({sim:1}),1],['Agora não',sair]]))}
 if(!s||de!==s.par)return;if(d.fim)return fechar();
 if(s.eu==0){if(d.sim&&!s.g){s.g=novo('menu');envia()}else if(d.a)acao(1,d.a)}else if(d.g&&(d.g.t=='menu'||NOMES[d.g.t])){s.g=d.g;desenha()}}
window.jogosBotao=(perguntando,perguntas,encerrar)=>{if(perguntando)return encerrar();if(s)return mostra(true);const w=el('div','','cpk');
 [['Perguntas',()=>perguntas()],['Jogar em dupla',convidar]].forEach(([n,fn])=>w.append(el('button',n,'btn',()=>{document.querySelector('#sheet').hidden=true;fn()})));sheet('Jogos',w)};
setInterval(()=>{try{if(RM&&RM.on&&ligado!==RM){ligado=RM;RM.on('jogo2',recebe)}if(!s)return;if(!INCALL||!gente().some(p=>p.pid==s.par))return fechar();lugar()}catch(e){}},500);
})();
