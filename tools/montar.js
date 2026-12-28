/* Junta os arquivos de src/ em docs/app/index.html (o único HTML que o app baixa).
   Uso: node tools/montar.js   (depois: node stamp.js check)
   Também confere: include que não existe = erro; arquivo em src/ que ninguém inclui = aviso (código morto). */
const fs=require('fs'),path=require('path'),raiz=path.join(__dirname,'..'),P=path.join(raiz,'docs/app/index.html');
require('./regras.js'); // obrigatório: regra quebrada = não monta
const usados=new Set();
let t=fs.readFileSync(path.join(raiz,'src/pagina.html'),'utf8')
  .replace(/<!--#inclui ([\w./-]+)-->/g,(_,f)=>{
    const p=path.join(raiz,'src',f);
    if(!fs.existsSync(p)){console.error('ERRO: src/pagina.html inclui "'+f+'", que não existe');process.exit(1)}
    usados.add(f);return fs.readFileSync(p,'utf8')});
// avisa de arquivos soltos em src/ (existem mas não entram no app)
const todos=[];(function ler(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);e.isDirectory()?ler(p):todos.push(path.relative(path.join(raiz,'src'),p).split(path.sep).join('/'))}})(path.join(raiz,'src'));
const soltos=todos.filter(f=>f!=='pagina.html'&&!usados.has(f));
if(soltos.length)console.warn('AVISO: arquivos em src/ que não entram no app:\n  '+soltos.join('\n  '));
// mantém o carimbo atual; o stamp.js troca só se o código mudou
const atual=fs.existsSync(P)?fs.readFileSync(P,'utf8'):'';
for(const n of ['app-key','app-hash']){
  const r=new RegExp('(<meta name="'+n+'" content=")([^"]*)(")'),m=r.exec(atual);
  if(m)t=t.replace(r,(_,a,__,b)=>a+m[2]+b);
}
if(t!==atual){fs.writeFileSync(P,t);console.log('index.html montado ('+usados.size+' arquivos de src/)')}else console.log('nada mudou');
