
/* @@JS_V27 — chamada: tiles novos animados, fala no palco/mic, convidar; editar perfil: carrossel de cards */
(()=>{
const D=document,q=s=>D.querySelector(s),E=(t,c,h)=>{const e=D.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
/* ---------- chamada ---------- */
const seen=new Set;
try{new MutationObserver(ms=>{if(!INCALL){seen.clear();return}
 ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType!=1||!n.classList||!n.classList.contains('ct'))return;const k=n.dataset.k;if(seen.has(k))return;seen.add(k);n.style.setProperty('--i',seen.size-1);n.classList.add('new');setTimeout(()=>n.classList.remove('new'),1200)}))}).observe(q('#call'),{childList:true,subtree:true})}catch(e){}
setInterval(()=>{if(!INCALL){seen.size&&seen.clear();return}if(D.hidden)return;
 /* um só relógio de fala: cada nível é medido uma vez por volta e serve aos cartões, ao palco e ao botão do mic */
 const v={},fala=k=>(k in v?v[k]:v[k]=LV[k]?LV[k]():0)>.12;
 D.querySelectorAll('#cg .ct[data-k],#call .stage25').forEach(t=>t.classList.toggle('sp',fala(t.dataset.k)));
 const mu=q('#mu');if(mu)mu.classList.toggle('talk',!MUTED&&fala('me'))},160);
D.addEventListener('click',e=>{const g=e.target;if(g&&g.id=='cg'&&INCALL)invitePick()});
/* ---------- editar perfil / boas-vindas: cards que rolam para o lado ---------- */
/* tela de cadastro (só perfil novo): uma etapa por vez */
function cadastro(cr,cards){cr.classList.add('c27','cad');
 const top=cr.querySelector('.top'),go=cr.querySelector('#go'),nav=E('div','cadnav'),bar=E('div','cadbar','<i></i><i></i><i></i>');
 const passos=[[cards[0]],[cards[1]],cards.slice(2)],tit=['Crie sua conta','Seu nick no Minecraft','Escolha sua tag'];let n=0;
 const v=E('button','btn','Voltar'),p=E('button','btn pr','Continuar');v.type=p.type='button';go.textContent='Criar conta';nav.append(v,p,go);
 top.after(bar);cr.querySelector('.foot').prepend(nav);
 const ver=i=>{n=i;passos.forEach((g,k)=>g.forEach(c=>c.hidden=k!=n));top.querySelector('h2').textContent=tit[n];top.querySelector('p').textContent='Etapa '+(n+1)+' de 3';[...bar.children].forEach((b,k)=>b.classList.toggle('on',k<=n));v.hidden=!n;p.hidden=n==2;go.hidden=n!=2;q('#tut').scrollTop=0};
 const erro=(id,m)=>{q('#e_'+id).textContent=m};
 p.onclick=()=>{if(!n){if(!q('#fn').value.trim())return erro('fn','Digite seu nome');if(!/^[a-z0-9_.]{2,20}$/.test(q('#fu').value))return erro('fu','Use de 2 a 20 letras, números, _ ou .')}else if(!q('#fb').value.trim()&&!q('#fj').value.trim())return erro('mc','Informe pelo menos um nick do jogo');ver(n+1)};
 v.onclick=()=>ver(n-1);
 go.addEventListener('click',()=>{const k=passos.findIndex(g=>g.some(c=>[...c.querySelectorAll('.er')].some(e=>e.textContent)));if(k>=0&&k!=n)ver(k)});
 cr.addEventListener('keydown',e=>{if(e.key=='Enter'&&n<2&&e.target.matches('input')){e.preventDefault();e.stopPropagation();p.click()}},true);
 ver(0)}
function carrossel(){
 const T=q('#tut'),cr=T&&T.querySelector('.cr.ent');if(!cr||cr.classList.contains('c27'))return;
 const cards=[...cr.querySelectorAll(':scope>section.card')];if(cards.length<2)return;
 if(!(S.p&&S.p.user))return cadastro(cr,cards);
 cr.classList.add('c27');
 const nm=['Você','Minecraft','Tag','Mais'],top=cr.querySelector('.top');
 const tabs=E('nav','tabs27'),stage=E('div','stage27'),tr=E('div','track27'),dots=E('div','dots27'),pv=E('button','nav27 prev','‹'),nx=E('button','nav27 next','›');
 tabs.setAttribute('role','tablist');pv.type=nx.type='button';pv.setAttribute('aria-label','Anterior');nx.setAttribute('aria-label','Próximo');
 cards.forEach((c,i)=>{c.style.setProperty('--i',i);const b=E('button','','<b>'+(i+1)+'</b><span>'+(nm[i]||'Etapa '+(i+1))+'</span>');b.type='button';b.dataset.i=i;b.setAttribute('role','tab');tabs.append(b);dots.append(E('i'));tr.append(c)});
 stage.append(tr,pv,nx);(top?top.after(tabs):cr.prepend(tabs));tabs.after(stage);stage.after(dots);
 let cur=-1,raf=0;
 const ov=()=>tr.scrollWidth>tr.clientWidth+4;
 const near=()=>{if(!ov())return Math.max(cur,0);if(tr.scrollLeft<=2)return 0;if(tr.scrollLeft+tr.clientWidth>=tr.scrollWidth-2)return cards.length-1;const m=tr.scrollLeft+tr.clientWidth/2;let b=0,bd=1e9;cards.forEach((c,i)=>{const d=Math.abs(c.offsetLeft+c.offsetWidth/2-m);if(d<bd){bd=d;b=i}});return b};
 const set=i=>{if(i==cur)return;cur=i;cards.forEach((c,k)=>c.classList.toggle('on',k==i));[...tabs.children].forEach((b,k)=>{b.classList.toggle('on',k==i);b.setAttribute('aria-selected',k==i)});[...dots.children].forEach((d,k)=>d.classList.toggle('on',k==i));const t=tabs.children[i];if(t)tabs.scrollTo({left:t.offsetLeft-(tabs.clientWidth-t.offsetWidth)/2,behavior:'smooth'})};
 const upd=()=>{raf=0;if(!D.contains(tr))return;stage.classList.toggle('ov',ov());pv.disabled=tr.scrollLeft<=2;nx.disabled=tr.scrollLeft+tr.clientWidth>=tr.scrollWidth-2;set(near())};
 const go=i=>{i=Math.max(0,Math.min(cards.length-1,i));if(ov()){const pl=parseFloat(getComputedStyle(tr).paddingLeft)||0;tr.scrollTo({left:Math.max(0,cards[i].offsetLeft-pl),behavior:'smooth'})}else{set(i);const c=cards[i];c.classList.remove('ping');void c.offsetWidth;c.classList.add('ping');setTimeout(()=>c.classList.remove('ping'),800)}};
 tabs.onclick=e=>{const b=e.target.closest('button');b&&go(+b.dataset.i)};
 tabs.onkeydown=e=>{if(e.key=='ArrowRight'||e.key=='ArrowLeft'){e.preventDefault();go(cur+(e.key=='ArrowRight'?1:-1));const t=tabs.children[Math.max(0,Math.min(cards.length-1,cur+(e.key=='ArrowRight'?1:-1)))];t&&t.focus()}};
 dots.onclick=e=>{const i=[...dots.children].indexOf(e.target);if(i>=0)go(i)};
 pv.onclick=()=>go(cur-1);nx.onclick=()=>go(cur+1);
 tr.addEventListener('scroll',()=>{raf||(raf=requestAnimationFrame(upd))},{passive:true});
 addEventListener('resize',()=>{raf||(raf=requestAnimationFrame(upd))});
 /* mouse no PC: arrastar para rolar e roda do mouse na horizontal */
 let dn=0,x0=0,s0=0,mv=0;
 tr.addEventListener('pointerdown',e=>{if(e.pointerType!='mouse'||e.button||e.target.closest('input,button,textarea,summary,a,label,select'))return;dn=1;mv=0;x0=e.clientX;s0=tr.scrollLeft});
 addEventListener('pointermove',e=>{if(!dn)return;const dx=e.clientX-x0;if(Math.abs(dx)>4){mv=1;tr.classList.add('drag')}if(mv)tr.scrollLeft=s0-dx});
 addEventListener('pointerup',()=>{if(!dn)return;dn=0;if(mv){tr.classList.remove('drag');go(near())}mv=0});
 tr.addEventListener('wheel',e=>{if(!ov()||T.scrollHeight>T.clientHeight+4||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;const mx=tr.scrollWidth-tr.clientWidth;if((e.deltaY>0&&tr.scrollLeft<mx-1)||(e.deltaY<0&&tr.scrollLeft>1)){e.preventDefault();tr.scrollBy({left:e.deltaY*1.2})}},{passive:false});
 requestAnimationFrame(()=>{upd();setTimeout(upd,350)})}
const tut27=tut;tut=(...a)=>{const r=tut27(...a);try{carrossel()}catch(e){console.warn('carrossel',e)}return r};
})();
