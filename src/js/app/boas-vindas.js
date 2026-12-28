/* Assistente de entrada: uma pergunta por página, junta conta + perfil. */
(()=>{const antigo=tut;
tut=function(){if(S.p&&S.p.user)return antigo.apply(this,arguments);if(document.getElementById('bv'))return;
 document.getElementById('login')?.remove();
 const d={theme:'dark',btn:'lado',teste:'0',nome:'',user:'',mcB:'',mcJ:'',edition:'Bedrock',tags:['boost']},C=window.Conta||{on:false};
 const v=document.createElement('div');v.id='bv';document.body.append(v);let timer=0,entrando=0;
 const q=s=>v.querySelector(s),erro=t=>{const e=q('.bv-e');e&&(e.textContent=t)};
 const K='mc_bv';try{Object.assign(d,JSON.parse(localStorage.getItem(K))||{})}catch(e){}
 function pag(n,titulo,info,corpo,botao,acao,voltar){clearInterval(timer);Guarda.gravar(K,JSON.stringify(d));
  v.innerHTML=`<form class="bv-p"><div class="bv-top"><button type="button" class="bv-v" aria-label="Voltar">‹</button><div class="bv-bar"><i style="width:${n*100/7}%"></i></div></div><div class="bv-c"><h2>${titulo}</h2>${corpo}<div class="bv-card">${info}</div><p class="bv-e" role="alert"></p></div><button class="bv-go">${botao}</button></form>`;
  const vt=q('.bv-v');vt.style.visibility=voltar?'':'hidden';vt.onclick=voltar;
  q('form').onsubmit=async e=>{e.preventDefault();const b=q('.bv-go');if(b.disabled)return;b.disabled=true;erro('');
   try{await acao()}catch(x){const m=x.message||'';erro(/EXISTS/.test(m)?'Esse e-mail já tem conta. Volte ao início e toque em "Já tenho conta".':/INVALID|NOT_FOUND/.test(m)?'E-mail ou senha incorretos.':/NOT_ALLOWED/.test(m)?'Ative o login por e-mail/senha no Firebase.':/TOO_MANY/.test(m)?'Muitas tentativas. Espere um pouco.':m||'Não consegui conectar.')}b.disabled=false}}
 const link=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.className='bv-l';b.textContent=txt;b.onclick=fn;q('.bv-c').append(b)};
 const campos=ent=>`<input class="bv-i" id="be" type="${ent?'text':'email'}" placeholder="${ent?'E-mail ou usuário':'Seu e-mail'}" autocomplete="username" required><input class="bv-i" id="bs" type="password" placeholder="Senha (6 ou mais)" minlength="6" required>`;
 const entrar=criar=>C.entrar(q('#be').value.trim().toLowerCase(),q('#bs').value,criar);
 function login(){pag(0,'Bem-vindo de volta','Seu perfil volta junto com a conta.',campos(true),'Entrar',async()=>{await entrar(false);for(let i=0;i<20&&!(S.p&&S.p.user);i++)await new Promise(r=>setTimeout(r,200));if(S.p&&S.p.user){localStorage.removeItem(K);v.remove();start()}else nome()},nome)}
 function conta(){if(!C.on||C.ses)return presente();pag(5,'Qual é o seu e-mail?','A mesma conta vale no PC e no celular.',campos(),'Continuar',async()=>{await entrar(true);d.novo=1;await C.enviar().catch(()=>{});verificar()},arroba);link('Continuar sem conta',presente)}
 function verificar(){pag(6,'Verifique seu e-mail','Abra a mensagem que enviamos e toque no link. Olhe também o spam.','<div class="bv-big">✉️</div><div class="bv-spin">Verificando…</div>','Já verifiquei',
   async()=>{if(!await C.verificado())throw new Error('Ainda não foi verificado.');presente()});
   link('Reenviar e-mail',()=>C.enviar().then(()=>erro('E-mail enviado.'),()=>erro('Espere um pouco antes de reenviar.')));link('Verificar depois',presente);
   timer=setInterval(()=>C.verificado().then(ok=>ok&&q('.bv-spin')&&presente(),()=>{}),4000)}
 function nome(){pag(1,'Bem-vindo ao Resenha! 👋','Sua galera te espera. É por esse nome que ela vai te ver.','<input class="bv-i" id="bn" maxlength="24" placeholder="Qual é o seu nome?">','Continuar',()=>{const x=q('#bn').value.trim();if(!x)throw new Error('Escreva seu nome.');d.nome=x;foto()});q('#bn').value=d.nome;if(C.on&&!C.ses)link('Já tenho conta',login)}
 function foto(){pag(2,'Escolha uma foto','Toque no círculo. Você pode trocar depois.','<label class="bv-foto"><img alt="" hidden><span>+</span><input type="file" accept="image/*" hidden></label>','Continuar',jogo,nome);
  const mostrar=()=>{if(!d.avatar)return;const i=q('.bv-foto img');i.src=d.avatar;i.hidden=false;q('.bv-foto span').hidden=true};mostrar();
  q('input').onchange=e=>{const f=e.target.files[0];if(!f)return;const u=URL.createObjectURL(f);avMake(u,r=>{d.avatar=r;URL.revokeObjectURL(u);mostrar()})}}
 function jogo(){pag(3,'Seu nome no jogo','Pode deixar em branco.','<div class="bv-ops"><button type="button" data-e="Bedrock">Bedrock</button><button type="button" data-e="Java">Java</button></div><input class="bv-i" id="bj" maxlength="32" placeholder="Nick no Minecraft">','Continuar',()=>{const x=q('#bj').value.trim();d.mcB=d.edition=='Bedrock'?x:'';d.mcJ=d.edition=='Java'?x:'';arroba()},foto);
  q('#bj').value=d.mcB||d.mcJ;const marca=()=>v.querySelectorAll('[data-e]').forEach(b=>b.classList.toggle('on',b.dataset.e==d.edition));v.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{d.edition=b.dataset.e;marca()});marca()}
 function arroba(){pag(4,'Crie seu @','De 3 a 20 letras, números, ponto ou _.','<input class="bv-i" id="bu" maxlength="20" autocapitalize="none" placeholder="@seunome" required>','Continuar',()=>{const x=q('#bu').value.trim().toLowerCase().replace(/^@/,'');if(!/^[a-z0-9_.]{3,20}$/.test(x))throw new Error('Esse @ não é válido.');d.user=x;conta()},jogo);q('#bu').value=d.user}
 function presente(){pag(7,'Tudo pronto!','Essa é a tag <b>boost</b> que já vem no seu perfil.','<div class="bv-perfil"><img alt=""><strong></strong><small></small><span class="bv-tag"></span></div>','Entrar no Resenha',()=>{
  S.p={...d,mc:d.mcB||d.mcJ,edition:d.mcB?'Bedrock':d.mcJ?'Java':d.edition,avatar:d.avatar||defAv(d.user)};save();if(C.on&&!C.ses)Guarda.gravar('mc_skip','1');localStorage.removeItem(K);theme('dark');v.remove();start();if(d.novo&&C.ses)setTimeout(boasVindas,2500)});
  q('.bv-perfil img').src=d.avatar||defAv(d.user);q('.bv-perfil strong').textContent=d.nome;q('.bv-perfil small').textContent='@'+d.user;const t=tagCv('boost');t&&q('.bv-tag').append(t)}
 nome();
}})();

/* mensagem de boas-vindas em RGB: só vale se o @ do texto for o de quem enviou */
window.boasVindas=()=>send({x:`🎉 ${S.p.nome||S.p.user} (@${S.p.user}) entrou no Resenha!`});
window.msgRGB=m=>{const x=m.x||'';if(!x.startsWith('🎉 ')||!x.endsWith(`(@${m.u}) entrou no Resenha!`))return'';
 const nome=x.slice(3,x.lastIndexOf(' (@'));
 const hora=new Date(m.t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
 return`<span class="srv"><img class="srv-ic" src="icone-192.png" alt=""><span class="msis"><b>Resenha</b><i class="selo">app</i><time>${hora}</time></span><span class="oi"><img src="${esc(av(m.u))}" alt=""><span class="oi-t"><b>${esc(nome)}</b><small>@${esc(m.u)}</small></span><span class="rgbw">${'Acabou de entrar no Resenha! 🎉'.split(' ').map((w,i)=>`<span style="--i:${i}">${w}</span>`).join(' ')}</span></span></span>`};
