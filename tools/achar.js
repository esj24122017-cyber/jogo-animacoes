/* Busca no código-fonte (src/), já mostrando arquivo e linha.
   Uso:  node tools/achar.js "texto"          procura o texto em todos os arquivos
         node tools/achar.js -r "regex"       procura por expressão regular
         node tools/achar.js -a nome          lista arquivos cujo nome combina (ex.: -a call)
         node tools/achar.js -l               lista todos os arquivos com uma descrição */
const fs=require('fs'),path=require('path'),raiz=path.join(__dirname,'..','src');
const todos=[];(function ler(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);e.isDirectory()?ler(p):todos.push(p)}})(raiz);
const rel=p=>path.relative(raiz,p).split(path.sep).join('/');
const [a,b]=process.argv.slice(2);
if(!a){console.log(fs.readFileSync(__filename,'utf8').split('*/')[0].slice(2));process.exit(0)}
if(a==='-a'){const r=todos.map(rel).filter(f=>f.toLowerCase().includes((b||'').toLowerCase()));console.log(r.join('\n')||'nenhum arquivo');process.exit(0)}
if(a==='-l'){for(const p of todos.map(rel).sort()){const t=fs.readFileSync(path.join(raiz,p),'utf8').trim(),c=/^\/\*\s*([^*]{3,110})/.exec(t);console.log(p.padEnd(52)+(c?c[1].replace(/\s+/g,' ').trim():''))}process.exit(0)}
const re=a==='-r'?new RegExp(b,'i'):new RegExp((a).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i');
let n=0;
for(const p of todos.sort()){const L=fs.readFileSync(p,'utf8').split('\n');
  L.forEach((l,i)=>{const m=re.exec(l);if(!m)return;n++;
    const ini=Math.max(0,m.index-50),fim=Math.min(l.length,m.index+m[0].length+90);
    console.log(rel(p)+':'+(i+1)+'  '+(ini?'…':'')+l.slice(ini,fim).trim()+(fim<l.length?'…':''))})}
console.log(n?'\n'+n+' resultado(s)':'nada encontrado');
