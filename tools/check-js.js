/* Confere a sintaxe de TODOS os <script> de JavaScript dos HTMLs (inclusive os blocos text/plain do app).
   Uso: node tools/check-js.js [arquivo.html ...]   (padrão: app e landing) */
const fs=require('fs'),vm=require('vm'),path=require('path');
const files=process.argv.slice(2).length?process.argv.slice(2):['docs/app/index.html'].filter(f=>fs.existsSync(path.join(__dirname,'..',f))).map(f=>path.join(__dirname,'..',f));
let bad=0,n=0;
for(const f of files){
 const t=fs.readFileSync(f,'utf8'),re=/<script([^>]*)>([\s\S]*?)<\/script>/g;let m;
 while((m=re.exec(t))){const at=m[1];if(/type="application\/json"/.test(at))continue;
  if(/type="/.test(at)&&!/type="text\/plain"/.test(at)&&!/type="text\/javascript"/.test(at))continue;
  const body=m[2];if(!body.trim())continue;n++;
  try{new vm.Script(body,{filename:path.basename(f)+'#script'+n})}catch(e){bad++;const line=t.slice(0,m.index).split('\n').length;console.log('ERRO em',path.basename(f),'bloco',n,'(começa na linha',line+'):',e.message)}}}
console.log(bad?'FALHOU: '+bad+' bloco(s) com erro':'sintaxe OK em '+n+' blocos de JS');process.exit(bad?1:0);
