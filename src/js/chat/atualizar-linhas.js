
/* foto e tag chegam do banco depois da 1ª mensagem ser desenhada: atualiza as linhas já na tela (antes só a foto era trocada, e só se o src mudasse) */
window.refRows=()=>{try{document.querySelectorAll('#list .row[data-id]').forEach(d=>{const i=d.querySelector('img.av[data-u]');if(i){const a=av(i.dataset.u);if(i.getAttribute('src')!=a){i.dataset.f='';i.src=a}}
const g=d.querySelector('.tgs');if(g&&!g.firstChild){const m=S.m.find(x=>x.id==d.dataset.id);if(m){const t=((m.tags&&m.tags.length?m.tags:(U[m.u]||{}).tags)||[])[0],x=t&&tagCv(t);x&&g.append(x)}}})}catch(e){}};
setTimeout(refRows,1500);setTimeout(refRows,5000);
