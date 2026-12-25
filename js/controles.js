// teclado, mouse e controle: cada ação pode trocar de botão; salvo no aparelho
// [id, nome, código que o jogo entende, tecla padrão, botão padrão do controle]
export const ACOES=[['frente','Andar para frente','KeyW','KeyW'],['tras','Andar para trás','KeyS','KeyS'],['esq','Andar à esquerda','KeyA','KeyA'],['dir','Andar à direita','KeyD','KeyD'],['atirar','Atirar',null,'Mouse0',7],['mirar','Mirar',null,'Mouse2',6],['pular','Pular','Space','Space',0],['correr','Correr / fôlego','ShiftLeft','ShiftLeft',10],['recarregar','Recarregar','KeyR','KeyR',2],['trocar','Próxima arma',null,'KeyC',3],['arma1','Arma 1','Digit1','Digit1',14],['arma2','Arma 2','Digit2','Digit2',12],['arma3','Arma 3','Digit3','Digit3',15],['granada','Granada','KeyG','KeyG',4],['faca','Faca','KeyQ','KeyQ',5],['puxar','Puxar corpo','KeyE','KeyE',11],['placar','Placar','Tab','Tab',8],['pausa','Pausar','Escape','KeyP',9]];
const ler=()=>{try{return JSON.parse(localStorage.getItem('controles'))||{}}catch{return{}}};
export const cfgC={k:{},g:{},sens:1,zona:.15,inv:0,...ler()};
export const gravarC=()=>{try{localStorage.setItem('controles',JSON.stringify(cfgC))}catch{}};
export const tecla=a=>cfgC.k[a[0]]??a[3],botao=a=>cfgC.g[a[0]]??a[4];
let captura=null;
export const capturar=(tipo,f)=>captura={tipo,f};
export function ligarControles(api){
 const enviar=(code,on)=>dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,key:code==='Space'?' ':code.replace(/^Key|Digit/,'').toLowerCase()}));
 const agir=(a,on)=>{const id=a[0];if(id==='atirar')api.tiro(on&&api.jogando());else if(id==='mirar')api.mira(on&&api.jogando());else if(id==='trocar'){if(on)api.troca(1)}else if(id==='pausa'){if(on)api.pausa()}else enviar(a[2],on)};
 const entrada=(e,code,on)=>{
  if(captura?.tipo==='k'&&on){e.preventDefault();e.stopImmediatePropagation();const{f}=captura;captura=null;return f(code==='Escape'?null:code)}
  if(e.target.tagName==='INPUT'||e.target.tagName==='SELECT'||code==='Escape')return;
  const a=ACOES.find(a=>tecla(a)===code),antiga=ACOES.some(a=>a[2]===code||a[3]===code);
  if(!a&&!antiga)return;if(a&&a[2]===code)return; // tecla original: o jogo já trata
  e.stopImmediatePropagation();if(a){e.preventDefault();agir(a,on)}};
 for(const[t,on]of[['keydown',true],['keyup',false]])addEventListener(t,e=>{if(e.isTrusted&&!(on&&e.repeat))entrada(e,e.code,on)},true);
 for(const[t,on]of[['mousedown',true],['mouseup',false]])addEventListener(t,e=>{if(captura?.tipo==='k'||document.pointerLockElement)entrada(e,'Mouse'+e.button,on)},true);
 let antes=[],andando=false,t0=0;
 const quadro=t=>{requestAnimationFrame(quadro);const dt=Math.min(.05,(t-t0)/1000);t0=t;
  const p=[...(navigator.getGamepads?.()||[])].find(p=>p?.connected);if(!p)return;
  const b=p.buttons.map(b=>b.pressed||b.value>.4),novo=i=>b[i]&&!antes[i];
  if(captura?.tipo==='g'){const i=b.findIndex((_,i)=>novo(i));if(i>=0){const{f}=captura;captura=null;f(i)}antes=b;return}
  if(!api.jogando()){if(novo(9)||novo(0))api.comecar();antes=b;return}
  for(const a of ACOES){const i=botao(a);if(i!=null&&!!b[i]!==!!antes[i])agir(a,!!b[i])}
  antes=b;
  const eixo=(x,y)=>{const l=Math.hypot(x,y),z=cfgC.zona;if(l<=z)return[0,0];const k=Math.min(1,(l-z)/(1-z))/l;return[x*k,y*k]};
  const[x,y]=eixo(p.axes[0],p.axes[1]),[rx,ry]=eixo(p.axes[2],p.axes[3]);
  if(x||y){api.andar(x,y);andando=true}else if(andando){api.andar(0,0);andando=false}
  if(rx||ry){const v=dt*900*cfgC.sens;api.olhar(rx*Math.abs(rx)*v,ry*Math.abs(ry)*v*.75)}};
 requestAnimationFrame(quadro)}
