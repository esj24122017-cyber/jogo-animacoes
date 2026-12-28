/* toque na foto de outra pessoa: denunciar ou bloquear */
(()=>{const lista=()=>(S.p&&S.p.blk)||[];
window.estaBloqueado=u=>lista().includes(u);
window.desbloquearTodos=()=>{S.p.blk=[];save();draw()};
document.addEventListener('click',e=>{const a=e.target.closest('#list img.av');if(!a||!S.p||a.dataset.u===S.p.user)return;
 const u=a.dataset.u,bolha=a.closest('[data-id]'),m=bolha&&S.m.find(x=>x.id==bolha.dataset.id),o=document.createElement('div');o.className='mod';
 o.innerHTML='<div><b></b><button data-a="d">Denunciar mensagem</button><button data-a="b">Bloquear pessoa</button><button>Cancelar</button></div>';o.querySelector('b').textContent='@'+u;
 o.onclick=async ev=>{const b=ev.target.closest('button');if(!b&&ev.target!==o)return;o.remove();const acao=b&&b.dataset.a;
  if(acao=='b'){S.p.blk=[...new Set([...lista(),u])];save();draw();toast('@'+u+' foi bloqueado')}
  if(acao=='d'){try{await window.Conta.denunciar(u,String((m&&m.x)||'[mídia]').slice(0,500));toast('Denúncia enviada')}catch(x){toast(x.message=='SEM_CONTA'?'Entre na sua conta para denunciar':'Não consegui enviar a denúncia')}}};
 document.body.append(o)})})();
/* bloqueado também fica mudo na chamada */
setInterval(()=>{if(typeof PC=='undefined'||typeof PEERS=='undefined')return;PEERS.forEach(p=>{const u=p.presence&&p.presence.u,c=PC[p.peer];if(c&&u)c.getReceivers().forEach(r=>{if(r.track&&r.track.kind=='audio')r.track.enabled=!estaBloqueado(u)})})},1000);
/* aviso automático repetido aparece uma vez só: boas-vindas por pessoa e "servidor encerrado" em sequência */
window.repetida=m=>{const x=m.x;if(typeof x!='string')return false;
 if(window.msgRGB&&msgRGB(m)){const p=S.m.find(y=>y.u==m.u&&y.x===x);return !!p&&p.id!==m.id}
 const off='\u2063SRVOFF:';if(!x.startsWith(off))return false;const a=S.m[S.m.indexOf(m)-1];return !!(a&&typeof a.x=='string'&&a.x.startsWith(off))};
