
(()=>{let at;document.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b&&!b.closest('.menu'))at=b.getBoundingClientRect()},true);
const menu0=menu;menu=(...a)=>{menu0(...a);const m=[...document.querySelectorAll('.menu')].pop();if(!m||!at||!at.width)return;
Object.assign(m.style,{right:'auto',bottom:'auto',transform:'none'});const w=m.offsetWidth,h=m.offsetHeight;
m.style.left=Math.max(8,Math.min(at.left,innerWidth-w-8))+'px';m.style.top=Math.max(8,at.top-h-6>8?at.top-h-6:Math.min(at.bottom+6,innerHeight-h-8))+'px'}})();
