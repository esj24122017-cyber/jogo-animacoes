
/* Menu da call -> Filtros: qualidade e economia de dados. */
const ler=(k,d)=>{try{return localStorage.getItem(k)??d}catch(e){return d}};
const gravar=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
/* sem escolha salva, segue o "economia de dados" do próprio aparelho */
window.ECO=ler('rs_eco',navigator.connection&&navigator.connection.saveData?'1':'0')=='1';
window.abrirFiltros=()=>{const w=document.createElement('div');w.className='cpk';
 const titulo=t=>{const s=document.createElement('small');s.className='mu';s.textContent=t;w.append(s)};
 const opcao=(nome,desc,ativo,acao)=>{const b=document.createElement('button');b.className='btn'+(ativo?' pr':'');b.setAttribute('aria-pressed',ativo);b.innerHTML=`<span><b>${nome}</b><small>${desc}</small></span>`;b.onclick=acao;w.append(b)};
 titulo('Qualidade');
 [['alta','Alta','Tela em até 1080p'],['media','Média','Luz parada, tela em até 720p'],['leve','Desempenho','Sem efeitos, tela em 720p a 15 quadros']].forEach(([k,n,d])=>opcao(n,d,window.QUAL&&k==QUAL.get(),()=>{QUAL.set(k);abrirFiltros();toast('Qualidade: '+n)}));
 opcao('Desempenho automático: '+(window.AUTODES?'ligado':'desligado'),'Opcional. Se o aparelho ficar lento, reduz a qualidade e desliga melhorias de imagem.',window.AUTODES,()=>{const v=!window.AUTODES;QUAL.auto(v);abrirFiltros();toast('Desempenho automático '+(v?'ligado':'desligado'))});
 titulo('Voz');
 [['ruido','Redução de ruído','Desligue se a voz sair abafada ou cortando.'],['ganho','Volume automático','Desligue se o volume ficar subindo e descendo.']].forEach(([k,n,d])=>opcao(n+': '+(k=='ganho'?(vozPref(k)?'ligado':'desligado'):(vozPref(k)?'ligada':'desligada')),d,vozPref(k),async()=>{gravar('rs_mic_'+k,vozPref(k)?'0':'1');abrirFiltros();
  if(INCALL&&MIC&&MIC.trocar)try{await MIC.trocar();const b=level(LS);LV.me&&LV.me.stop&&LV.me.stop();LV.me=()=>MUTED?0:b();LV.me.stop=b.stop}catch(e){console.warn('microfone',e);toast('Não consegui reabrir o microfone')}}));
 titulo('Internet');
 opcao('Economia de dados: '+(window.ECO?'ligada':'desligada'),'Envia áudio e vídeo mais leves. A câmera perde qualidade.',window.ECO,()=>{window.ECO=!window.ECO;gravar('rs_eco',window.ECO?'1':'0');window.ajustaEnvio&&ajustaEnvio();abrirFiltros();toast('Economia de dados '+(window.ECO?'ligada':'desligada'))});
 sheet('Filtros',w)};
