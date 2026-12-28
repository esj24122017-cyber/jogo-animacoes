/* @@JS_FX — onda ao tocar (botões, tags, menus, linhas) e "pulinho" no avatar ao receber foto nova. Só visual. */
(()=>{
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const ALVO='button,.btn,.tgb,.menu *,#sheet .mb,#pcs [data-a],[role=button]';
document.addEventListener('pointerdown',e=>{
 try{const t=e.target.closest&&e.target.closest(ALVO);if(!t||t.disabled||t.closest('#call video'))return;
  const r=document.createElement('span');r.className='fx-rip';r.style.left=e.clientX+'px';r.style.top=e.clientY+'px';
  try{r.style.color=getComputedStyle(t).color}catch(x){}
  document.body.append(r);setTimeout(()=>r.remove(),520)}catch(x){}
},{passive:true,capture:true});
})();
