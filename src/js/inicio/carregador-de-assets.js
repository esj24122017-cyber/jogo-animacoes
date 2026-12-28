
(async()=>{const ID_='resenha-assets',T=new TextDecoder();
async function unz(buf){const u=new Uint8Array(buf),v=new DataView(buf);let e=u.length-22;while(e>=0&&v.getUint32(e,true)!=0x06054b50)e--;if(e<0)throw 0;let n=v.getUint16(e+10,true),p=v.getUint32(e+16,true);const o={};
for(let i=0;i<n;i++){const m=v.getUint16(p+10,true),cs=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),lo=v.getUint32(p+42,true),nm=T.decode(u.subarray(p+46,p+46+nl));p+=46+nl+xl+cl;const s=lo+30+v.getUint16(lo+26,true)+v.getUint16(lo+28,true),d=u.subarray(s,s+cs);
o[nm]=m?new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()):d}return o}
const idb=(m,v)=>new Promise(ok=>{try{const q=indexedDB.open(ID_,1);q.onupgradeneeded=()=>q.result.createObjectStore('a');q.onerror=()=>ok(null);q.onsuccess=()=>{const s=q.result.transaction('a',m=='set'?'readwrite':'readonly').objectStore('a'),r=m=='set'?s.put(v,'zip'):s.get('zip');r.onsuccess=()=>ok(r.result||null);r.onerror=()=>ok(null)}}catch(e){ok(null)}});
const b64=t=>Uint8Array.from(atob(t.trim()),c=>c.charCodeAt(0)).buffer,isZip=b=>b&&b.byteLength>4&&new Uint8Array(b)[0]==0x50;
async function get(){for(const u of[window.ASSETS_URL,'assets.zip']){if(!u)continue;try{const r=await fetch(u,{cache:'no-cache'});if(!r.ok)continue;let b=await r.arrayBuffer();if(!isZip(b))b=b64(T.decode(b));if(isZip(b)){idb('set',b);return b}}catch(e){}}
const c=await idb('get');if(isZip(c))return c;
return new Promise(ok=>{const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:99;display:flex;flex-direction:column;gap:12px;align-items:center;justify-content:center;background:var(--bg);color:var(--tx);padding:24px;text-align:center';d.innerHTML='<b>Faltou o assets.zip</b><span>Coloque-o na mesma pasta do app ou selecione o arquivo (só uma vez).</span><input type="file" accept=".zip">';document.body.append(d);d.querySelector('input').onchange=async e=>{const b=await e.target.files[0].arrayBuffer();if(isZip(b)){idb('set',b);d.remove();ok(b)}}})}
const f=await unz(await get());
for(const[id,fn]of[['cfg-tags','tags.json'],['cfg-pack','pack.json']]){const s=document.createElement('script');s.type='application/json';s.id=id;s.textContent=T.decode(f[fn]);document.head.append(s)}
window.__SND={};for(const k in f)if(k.startsWith('sons/'))__SND[k.slice(5).replace(/\.mp3$/,'')]=URL.createObjectURL(new Blob([f[k]],{type:'audio/mpeg'}));
if(document.readyState=='loading')await new Promise(r=>document.addEventListener('DOMContentLoaded',r)); /* garante que todos os blocos já foram lidos */
document.querySelectorAll('script.app').forEach(o=>{const s=document.createElement('script');s.textContent=o.textContent;o.replaceWith(s)})})();
