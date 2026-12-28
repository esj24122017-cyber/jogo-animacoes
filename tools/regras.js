/* REGRAS OBRIGATÓRIAS. Se qualquer uma falhar, o app não é montado. */
const fs=require('fs'),path=require('path'),raiz=path.join(__dirname,'..'),erros=[],nomes={};
const lista=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?lista(path.join(d,e.name)):[path.join(d,e.name)]);
for(const p of lista(path.join(raiz,'src'))){
 const f=path.relative(raiz,p).split(path.sep).join('/'),t=fs.readFileSync(p,'utf8');
 if(f.endsWith('.json'))try{JSON.parse(t)}catch(e){erros.push(f+': JSON inválido')}
 if(/^(<{7} |>{7} )/m.test(t))erros.push(f+': conflito do git sem resolver');
 if(!f.endsWith('.js'))continue;
 t.split('\n').forEach((l,i)=>{const onde=f+':'+(i+1)+' ';
  if(f!=='src/js/inicio/protecao.js'){
   if(/JSON\.parse\((localStorage|LS)\b/.test(l)&&!/\btry\b/.test(l))erros.push(onde+'R1: leia com Guarda.ler()');
   if(/(localStorage|LS)\.setItem\(/.test(l)&&!/\btry\b/.test(l)&&f!=='src/js/conta/nuvem.js')erros.push(onde+'R2: grave com Guarda.gravar()');
  }
  if(/onSnapshot.*\(\)=>\{\}\)/.test(l))erros.push(onde+'R3: erro do banco não pode ser ignorado');
  if(/^\s*debugger\b/.test(l))erros.push(onde+'R4: remova o debugger');
 });
}
const html=fs.readFileSync(path.join(raiz,'src/pagina.html'),'utf8'),ids=new Set();
for(const m of html.matchAll(/<[a-z][^<>]*\sid="([\w-]+)"/g)){if(ids.has(m[1]))erros.push('pagina.html: R5: id repetido "'+m[1]+'"');ids.add(m[1])}
if(erros.length){console.error('REGRAS FALHARAM:\n  '+erros.join('\n  '));process.exit(1)}
console.log('regras OK');
