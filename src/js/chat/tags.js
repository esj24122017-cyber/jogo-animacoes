
(()=>{const MK='\u2063TAG:';
const inc1=incoming;incoming=m=>{inc1(m);try{if(m&&m.pid&&typeof m.x=='string'&&m.x.startsWith(MK))window._apply(m.pid,m.u,m.tags||[])}catch(e){}};
})();
