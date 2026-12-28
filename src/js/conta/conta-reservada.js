
(()=>{/* conta reservada para sempre: @ e nome ficam do dono mesmo offline (banco compartilhado) */
const me=()=>uid||localStorage.getItem('mc_id');
window.claimAccount=async(u,n,P)=>{if(!DB)return null;try{const ns=slug(n)||u,cu=DB.collection('users').doc(u),cn=DB.collection('names').doc(ns),[a,b]=await Promise.all([cu.get(),cn.get()]),m=me();
if(a.exists&&a.data().uid&&a.data().uid!==m)return 'Esse @ já está em uso';if(b.exists&&b.data().uid&&b.data().uid!==m)return 'Esse nome já está em uso';
await cn.set({uid:m,user:u,t:Date.now()});await cu.set({...(a.exists?a.data():{}),uid:m,v:(window.V10&&V10.ver)||0});
const[a2,b2]=await Promise.all([cu.get(),cn.get()]);if(a2.data().uid!==m||b2.data().uid!==m)return 'Esse @ ou nome acabou de ser usado por outra pessoa';
const old=P&&P.nome&&slug(P.nome);if(old&&old!=ns){const o=DB.collection('names').doc(old),s=await o.get();if(s.exists&&s.data().uid==m)o.delete().catch(()=>{})}return null}catch(e){return null}};
const s0=start;start=()=>{s0();Promise.resolve(NET).then(()=>{if(DB&&uid&&S.p){const q={...S.p};delete q.avatar;DB.collection('data/users/'+uid).doc('profile').set({p:JSON.stringify(q)}).catch(()=>{})}})};
const t0=tut;tut=(...a)=>{if(!S.p)Promise.resolve(NET).then(async()=>{if(!DB||!uid||S.p)return;try{const s=await DB.collection('data/users/'+uid).doc('profile').get();if(s.exists&&!S.p){const p=JSON.parse(s.data().p),u=await DB.collection('users').doc(p.user).get();S.p={...p,avatar:(u.exists&&u.data().av)||defAv(p.user)};save();$('#tut').hidden=true;theme(S.p.theme);start()}}catch(e){}});return t0(...a)}})();
