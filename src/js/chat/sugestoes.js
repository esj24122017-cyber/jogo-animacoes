
(()=>{
let box,list=[],sel=0;
const close=()=>{box?.remove();box=null;list=[]};
const pick=v=>{const i=$('#inp');i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));const c=document.querySelector('#bar [contenteditable]');if(c){c.focus();getSelection().selectAllChildren(c);getSelection().collapseToEnd()}else i.focus()};
function show(){const i=$('#inp'),v=i.value,w=v.split(/\s/),last=w[w.length-1].toLowerCase();let o=[];
const users=[...new Set(PEERS.map(p=>p.presence?.u).filter(Boolean))];
if(w.length==1&&last.startsWith('/'))o=window.dono?.()?['/help','/dar','/tirar']:[];
else if(/^\/(dar|tirar)$/i.test(w[0])&&w.length==3)o=CFG.tags.map(t=>t.id);
else if(last.startsWith('@')||(/^\/(dar|tirar)$/i.test(w[0])&&w.length==2))o=users.map(u=>'@'+u);
o=o.filter(x=>x.startsWith(last)&&x!=last);close();if(!o.length)return;
list=o.slice(0,8).map(x=>v.slice(0,v.length-last.length)+x+' ');sel=0;box=document.createElement('div');box.id='ac';
o.slice(0,8).forEach((x,k)=>{const b=document.createElement('button');b.textContent=x;if(!k)b.className='on';b.onpointerdown=e=>{e.preventDefault();pick(list[k])};box.append(b)});
const r=$('#bar').getBoundingClientRect();box.style.left=r.left+12+'px';box.style.bottom=innerHeight-r.top+6+'px';document.body.append(box)}
document.addEventListener('input',e=>{if(e.target.id=='inp')show()},true);
document.addEventListener('keydown',e=>{if(!box)return;const k=e.key;if(k=='Escape')return close();if(k=='ArrowDown'||k=='ArrowUp'){sel=(sel+(k=='ArrowDown'?1:-1)+list.length)%list.length;[...box.children].forEach((b,n)=>b.classList.toggle('on',n==sel))}else if(k=='Tab'){pick(list[sel])}else if(k=='Enter')return close();else return;e.preventDefault();e.stopPropagation()},true);
})();
