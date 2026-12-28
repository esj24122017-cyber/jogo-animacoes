/* escrever no celular: o teclado não fecha ao enviar, o rascunho fica guardado e o chat acompanha o teclado */
(()=>{const campo=()=>document.getElementById('ced'),K='mc_rascunho';
// impede que o toque nos botões da barra tire o foco do campo
document.addEventListener('mousedown',e=>{if(e.target.closest('#side,#sendtop')&&document.activeElement===campo())e.preventDefault()},true);
const inp=document.getElementById('inp'),guardar=()=>{if(window.CHN!='mc')Guarda.gravar(K,inp.value.slice(0,2000))};
document.addEventListener('input',e=>{if(e.target===campo()||e.target===inp)setTimeout(guardar)},true);
document.addEventListener('click',e=>{if(e.target.closest('#side,#sendtop'))setTimeout(guardar,50)},true);
document.addEventListener('keyup',e=>{if(e.key=='Enter')setTimeout(guardar,50)},true);
setTimeout(()=>{let t='';try{t=localStorage.getItem(K)||''}catch(e){}if(t&&!inp.value){inp.value=t;inp.dispatchEvent(new Event('input'))}},800);
const vv=window.visualViewport;if(vv){let h=vv.height;vv.addEventListener('resize',()=>{const L=document.getElementById('list');if(L&&vv.height<h&&L.scrollHeight-L.scrollTop-L.clientHeight<h-vv.height+120)requestAnimationFrame(()=>L.scrollTop=L.scrollHeight);h=vv.height})}
})();
