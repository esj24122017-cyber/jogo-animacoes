
(()=>{const mu=m=>window.donoAct&&window.donoAct('mute',m).length>0;
const s0=send;send=o=>{if(S.p&&window.donoAct){const a=window.donoAct('mute',{pid:localStorage.getItem('mc_id'),u:S.p.user,d:uid||''});if(a.length){const m=Math.max(...a.map(x=>x.u||Infinity));window.__play&&__play('mute');toast('Você está silenciado'+(m==Infinity?'.':' até '+new Date(m).toLocaleTimeString('pt-BR')+'.'));return}}return s0(o)};
const i0=incoming;incoming=m=>{if(m&&mu({pid:m.pid,u:m.u,d:''}))return;return i0(m)}})();
