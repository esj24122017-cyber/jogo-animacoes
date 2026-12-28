
/* apagar conta de verdade: remove @, nome e dados do banco e depois limpa este aparelho */
(()=>{
const me=()=>uid||localStorage.getItem('mc_id');
window.apagarConta=async()=>{
const u=S.p&&S.p.user;if(!u)return;
toast('Apagando conta…');
let falhou=0;
try{if(DB){const m=me(),ns=(S.p.nome&&slug(S.p.nome))||u;
const dono=async(c,i)=>{const r=DB.collection(c).doc(i),s=await r.get();if(s.exists&&(!s.data().uid||s.data().uid==m))await r.delete()};
const r=await Promise.allSettled([dono('users',u),dono('names',ns),ns!=u?dono('names',u):0,DB.collection('data/users/'+m).doc('profile').delete(),DB.collection('data/users/'+m).doc('meta').delete()]);
falhou=r.filter(x=>x.status=='rejected').length}}catch(e){falhou=1}
if(falhou)return toast('Não consegui apagar tudo. Verifique a internet e tente de novo');
S.m=[];try{localStorage.removeItem('wipe_t')}catch(e){}
await moreAct({id:'redo'})};
})();
