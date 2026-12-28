
/* @@JS_FIX13 — tags: imagens pré-carregadas (aparecem já no primeiro quadro, sem esperar o download) */
(()=>{try{CFG.tags.forEach(t=>{if(t.img&&!TI[t.id]){const im=TI[t.id]=new Image();im.onload=()=>document.querySelectorAll('canvas[data-t="'+t.id+'"]').forEach(paint);im.src=t.img}})}catch(e){}})();
