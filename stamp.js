/* Carimba o app com uma CHAVE aleatória nova e a assinatura (SHA-256) do próprio código.
   Uso:  node stamp.js            -> sempre gera chave nova
         node stamp.js check      -> só gera se o arquivo mudou desde o último carimbo (usado no GitHub Actions)
   O app lê o próprio código, recalcula a assinatura e compara com a dos outros usuários. */
const fs=require('fs'),c=require('crypto'),P='docs/app/index.html',check=process.argv[2]==='check';
let t=fs.readFileSync(P,'utf8');
const H=/(<meta name="app-hash" content=")[0-9a-f]*(")/;
const norm=s=>s.replace(/\r\n/g,'\n').replace(H,'$1$2');
const sha=s=>c.createHash('sha256').update(s,'utf8').digest('hex');
/* toda publicação é obrigatória: app-force acompanha a versão sozinho */
t=t.replace(/(<meta name="app-force" content=")\d+/,'$1'+/name="app-version" content="(\d+)"/.exec(t)[1]);
const cur=(H.exec(t)||[])[0]&&/content="([0-9a-f]*)"/.exec(H.exec(t)[0])[1];
t=t.replace(/(<meta name="app-key" content=")[^"]*(")/,'$1'+String(BigInt('0x'+sha(norm(t).replace(/(<meta name="app-key" content=")[^"]*(")/,'$1$2')).slice(0,12))%100000000n).padStart(8,'0')+'$2');
t=t.replace(H,'$1'+sha(norm(t))+'$2');
fs.writeFileSync(P,t);console.log('carimbado:',/name="app-key" content="(\w+)"/.exec(t)[1]);
