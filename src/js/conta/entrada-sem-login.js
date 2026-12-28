
/* @@JS_V13 — sem login e sem cadastro: o app abre direto, só com o nome. Tudo fica neste aparelho. */
(()=>{
const SV=13,sleep=ms=>new Promise(r=>setTimeout(r,ms));
/* perfil de versões antigas ganha os campos novos sem perder nada */
function migrateProfile(p){
 if(!p||typeof p!='object')return p;
 const d={theme:document.documentElement.dataset.theme||'light',edition:'Java',btn:'lado',teste:'0',mc:'',mcB:'',mcJ:'',nome:p.user||''};
 for(const k in d)if(p[k]==null)p[k]=d[k];
 if(!Array.isArray(p.tags)||!p.tags.length)p.tags=['player'];
 p.sv=SV;return p}
window.migrateProfile=migrateProfile;
/* grava tudo antes de reiniciar (usado pela atualização automática) */
window.flushAll=async()=>{try{save()}catch(e){}try{window.mirrorNow&&window.mirrorNow()}catch(e){}await sleep(900)};
const bootOk=()=>{try{window.__bootOk&&window.__bootOk()}catch(e){}};
const st1=start;
start=function(...a){try{if(S.p)migrateProfile(S.p)}catch(e){}const r=st1.apply(this,a);bootOk();return r};
const tut1=tut;
tut=function(...a){const r=tut1.apply(this,a);bootOk();return r};
})();
