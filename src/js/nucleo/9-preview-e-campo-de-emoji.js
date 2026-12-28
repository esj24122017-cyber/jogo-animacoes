/* @@JS_V10 — preview da mensagem com os emojis do pack */
function ipv(){const p=$('#ipv'),v=$('#inp').value;if(!p)return;if(!/:r\d{1,3}:/.test(v)){p.hidden=true;return}p.hidden=false;p.innerHTML='<small>Prévia</small><div>'+pk(esc(v).replace(/\n/g,' '),v)+'</div>';p.querySelector('.pbig')&&p.querySelector('.pbig').classList.remove('pbig')}
$('#inp').addEventListener('input',ipv);

/* @@JS_V11 — campo editável: o emoji do pack aparece na própria barra, o app continua lendo #inp como texto */
function ipv(){}
const CED=document.createElement('div'),INP=$('#inp');CED.id='ced';CED.contentEditable='true';CED.dataset.ph=INP.placeholder;CED.setAttribute('role','textbox');INP.after(CED);
const peImg=n=>{const i=document.createElement('img');i.className='pei';i.alt=i.dataset.t=':r'+n+':';i.src='data:image/svg+xml,'+encodeURIComponent(PACK[n].replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));return i};
function cedText(){let t='';const walk=n=>n.childNodes.forEach(c=>{if(c.nodeType==3)t+=c.data;else if(c.tagName=='IMG')t+=c.dataset.t||'';else if(c.tagName=='BR')t+='\n';else{if(c.tagName=='DIV'&&t&&!t.endsWith('\n'))t+='\n';walk(c)}});walk(CED);return t.replace(/\u00a0/g,' ')}
function cedRender(v){CED.innerHTML='';v.split(/(:r\d{1,3}:)/).forEach(p=>{const m=/^:r(\d{1,3}):$/.exec(p);CED.append(m&&PACK[m[1]]?peImg(m[1]):document.createTextNode(p))})}
const VD=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value');
Object.defineProperty(INP,'value',{get(){return VD.get.call(this)},set(v){VD.set.call(this,v);if(v!==cedText())cedRender(v)},configurable:true});
const sync=()=>{VD.set.call(INP,cedText());INP.dispatchEvent(new Event('input'))};
CED.addEventListener('input',()=>{if(!CED.textContent&&!CED.querySelector('img'))CED.innerHTML='';sync()});
CED.addEventListener('keydown',e=>{const k=new KeyboardEvent('keydown',{key:e.key,shiftKey:e.shiftKey,cancelable:true});INP.dispatchEvent(k);if(k.defaultPrevented)e.preventDefault()});
CED.addEventListener('focus',()=>INP.dispatchEvent(new Event('focus')));
CED.addEventListener('paste',e=>{e.preventDefault();document.execCommand('insertText',false,(e.clipboardData||window.clipboardData).getData('text'))});
INP.focus=()=>{CED.focus();const r=document.createRange();r.selectNodeContents(CED);r.collapse(false);const s=getSelection();s.removeAllRanges();s.addRange(r)};
INP.blur=()=>CED.blur();
let SEL=null;document.addEventListener('selectionchange',()=>{const s=getSelection();if(s.rangeCount&&CED.contains(s.anchorNode))SEL=s.getRangeAt(0).cloneRange()});
function cedIns(v){const m=/^:r(\d{1,3}):$/.exec(v),node=m?peImg(m[1]):document.createTextNode(v);let r=SEL&&CED.contains(SEL.startContainer)?SEL:null;
if(!r){r=document.createRange();r.selectNodeContents(CED);r.collapse(false)}r.deleteContents();r.insertNode(node);r.setStartAfter(node);r.collapse(true);SEL=r.cloneRange();
if(!$('#epn')||document.activeElement===CED){const s=getSelection();s.removeAllRanges();s.addRange(r)}sync();CED.scrollTop=1e9}
