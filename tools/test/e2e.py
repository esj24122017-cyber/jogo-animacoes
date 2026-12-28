#!/usr/bin/env python3
"""Ponta a ponta: três aparelhos de verdade no Chromium, com servidor PeerJS local.
Confere chat (direto e sem repetir), call de voz e envio de resource pack (inclusive o caminho do APK).
Antes: npm i --no-save --prefix tools/test peer@1 peerjs@1.5.4   |   Uso: python3 tools/test/e2e.py"""
import base64,functools,http.server,io,os,socketserver,subprocess,sys,threading,time,zipfile
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))
NM=os.path.join(ROOT,'tools','test','node_modules')
SITE='https://resenhaax.github.io'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Q,directory=os.path.join(ROOT,'docs')))
threading.Thread(target=srv.serve_forever,daemon=True).start();LOCAL=f'http://127.0.0.1:{srv.server_address[1]}'
peer=subprocess.Popen([os.path.join(NM,'.bin','peerjs'),'--port','9017','--host','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
# aponta o PeerJS do app para o servidor local
AJUSTE="""(()=>{let P;Object.defineProperty(window,'Peer',{configurable:true,get:()=>P,set:v=>{P=class extends v{constructor(id,o){super(id,{...o,host:'127.0.0.1',port:9017,secure:false,path:'/'})}}}})})()"""
# imita o APK: guarda o que o site manda gravar
APK="""delete window.showDirectoryPicker;window.__arq={b:[],ok:0};window.ResenhaApp={arqAbrir:n=>{__arq.n=n;return 1},arqParte:(i,s)=>{__arq.b.push(atob(s).length);return true},arqFechar:()=>{__arq.ok=1;return true},arqCancelar:()=>{}}"""
falhas=[]
def ok(nome,cond,extra=''):
    print(('  OK     ' if cond else '  FALHOU ')+nome+('' if cond else f' {extra}'),flush=True)
    if not cond:falhas.append(nome)
def rota(r):
    u=r.request.url
    if u.startswith('http://127.0.0.1:9017'):r.continue_()
    elif u.startswith(SITE):r.fulfill(response=r.fetch(url=u.replace(SITE,LOCAL)))
    elif 'peerjs.min.js' in u:r.fulfill(path=os.path.join(NM,'peerjs','dist','peerjs.min.js'),content_type='application/javascript',headers={'access-control-allow-origin':'*'})
    else:r.abort()
def pack():
    b=io.BytesIO()
    with zipfile.ZipFile(b,'w') as z:z.writestr('pack.mcmeta','{}');z.writestr('assets/x.bin',os.urandom(3_000_000))
    return b.getvalue()
try:
  with sync_playwright() as p:
    br=p.chromium.launch(args=['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--autoplay-policy=no-user-gesture-required','--disable-features=WebRtcHideLocalIpsWithMdns,LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests','--allow-running-insecure-content'])
    pg={}
    for n in ('ana','bia','cris'):
        c=br.new_context(permissions=['microphone'],ignore_https_errors=True);q=pg[n]=c.new_page();q.errs=[];q.on('console',lambda m,n=n:os.environ.get('LOG') and print(n,m.text[:200]))
        q.on('pageerror',lambda e,q=q:q.errs.append(str(e)));q.route('**/*',rota);q.add_init_script(AJUSTE)
        if n=='cris':q.add_init_script(APK)
        q.goto(SITE+'/app/index.html');q.wait_for_timeout(3000)
    a,b,c=pg['ana'],pg['bia'],pg['cris']
    espera=a.wait_for_timeout
    for n,q in pg.items():
        q.evaluate("n=>{S.p=Object.assign(S.p||{},{user:n,name:n,tags:[]});document.querySelector('#app').hidden=false;document.querySelector('#tut').hidden=true;netStart()}",n)
        espera(2000)
    espera(12000)
    ok('três na sala',all(q.evaluate("RM.peers().filter(p=>p.presence.u).length")==3 for q in pg.values()),[q.evaluate("RM.peers().length+' '+RM.ok+' '+RM.err") for q in pg.values()])
    ok('canal direto entre os dois que não são o centro',[q.evaluate("RM.diretos()") for q in pg.values()]==[0,1,1],[q.evaluate("RM.diretos()") for q in pg.values()])
    for q in (a,c):q.evaluate("()=>{window.__n=0;RM.on('m',e=>{if(e.data.x=='oi galera')window.__n++})}")
    b.evaluate("send({type:'text',x:'oi galera'})");espera(2000)
    ok('mensagem chega uma vez só em cada um',[a.evaluate("__n"),c.evaluate("__n")]==[1,1],[a.evaluate("__n"),c.evaluate("__n")])
    d=base64.b64encode(pack()).decode()
    b.evaluate("d=>enviaPacks([new File([Uint8Array.from(atob(d),c=>c.charCodeAt(0))],'Meu Pack.zip')])",d);espera(3000)
    c.evaluate("document.querySelector('.pmc button').click()");espera(12000)
    r=c.evaluate("({n:__arq.n,ok:__arq.ok,t:__arq.b.reduce((x,y)=>x+y,0),p:__arq.b.length})")
    ok('pack grava aos pedaços pelo caminho do APK',r['ok']==1 and r['t']==len(base64.b64decode(d)) and r['p']>1,r)
    for q in pg.values():q.evaluate("()=>{CM='n';startCall()}");espera(1500)
    espera(14000)
    v=[q.evaluate("Object.values(PC).filter(p=>p.connectionState=='connected').length") for q in pg.values()]
    ok('call conecta todos com todos',v==[2,2,2],v)
    a.evaluate("abrirFiltros()");a.evaluate("[...document.querySelectorAll('#sheet button')].find(x=>x.innerText.startsWith('Redução')).click()");espera(3000)
    ok('trocar redução de ruído no meio da call',a.evaluate("LS.getAudioTracks()[0].readyState=='live'&&LS.getAudioTracks()[0].getSettings().noiseSuppression===false"))
    b.evaluate("vid('cam')");espera(6000)
    if c.evaluate("!!document.querySelector('#nit-bt')"):
        ok('ultra nitidez desenha o vídeo ampliado',c.evaluate("(()=>{const k=document.querySelector('#call .stage25 .nitc'),v=document.querySelector('#call .stage25 video');return !!k&&!k.hidden&&k.width>=v.videoWidth*.7&&k.offsetWidth==v.offsetWidth})()"))
    else:ok('botão de imagem nítida aparece',False)
    P="document.querySelector('#jgc p')?.textContent"
    botao=lambda q,n:q.evaluate("n=>[...document.querySelectorAll('#jgc button')].find(x=>x.textContent==n).click()",n)
    b.evaluate("document.querySelector('#jg').click();[...document.querySelectorAll('#sheet button')].find(x=>x.textContent=='Perguntas').click()");espera(2000)
    ok('os outros recebem o convite antes de qualquer pergunta',all('perguntas' in (q.evaluate(P) or '') for q in (a,c)),[q.evaluate(P) for q in pg.values()])
    botao(a,'Agora não');botao(c,'Quero jogar');espera(5000)
    ok('quem topou vê a mesma pergunta',bool(b.evaluate(P)) and b.evaluate(P)==c.evaluate(P),[b.evaluate(P),c.evaluate(P)])
    ok('quem não topou não vê o cartão',not a.evaluate("!!document.querySelector('#jgc')"))
    ok('cartão no lugar do vídeo principal',c.evaluate("!!document.querySelector('#call .stage25 > #jgc')"))
    c.evaluate("(()=>{let e=document.elementFromPoint(640,240);while(e.parentElement&&e.parentElement!==document.body)e=e.parentElement;if(e.id!='call')e.remove()})()");espera(1500)
    c.screenshot(path='/home/claude/t/jogo.png')
    tem="[...document.querySelectorAll('#jgc button')].some(x=>x.textContent=='Próxima')"
    vez=lambda q:q.evaluate("document.querySelector('#jgc small').textContent").startswith('Sua vez')
    for r in (1,2):
        quem,outro=(b,c) if vez(b) else (c,b)
        ok(f'rodada {r}: só a outra pessoa pode passar',vez(quem) and not quem.evaluate(tem) and outro.evaluate(tem))
        antes=outro.evaluate(P);botao(outro,'Próxima');espera(4000)
        ok(f'rodada {r}: a vez troca',vez(outro) and outro.evaluate(P)!=antes and quem.evaluate(P)==outro.evaluate(P))
    tem="!![...document.querySelectorAll('#jgc button')].find(x=>x.textContent=='Próxima')"
    vez=lambda q:q.evaluate("document.querySelector('#jgc small').textContent").startswith('Sua vez')
    resp,outro=(b,c) if vez(b) else (c,b)
    ok('só a outra pessoa pode passar',not resp.evaluate(tem) and outro.evaluate(tem))
    S="parseInt(document.querySelector('#jgc b').textContent)"
    s1=resp.evaluate(S);espera(3000);s2=resp.evaluate(S)
    ok('contagem de 60 segundos corre',0<s2<s1<=60,[s1,s2])
    antes=b.evaluate(P);botao(outro,'Próxima');espera(5000)
    ok('próxima troca a vez e reinicia o tempo',b.evaluate(P)!=antes and b.evaluate(P)==c.evaluate(P) and vez(outro) and b.evaluate(S)>=50,[b.evaluate(P),b.evaluate(S)])
    resp,outro=(b,c) if vez(b) else (c,b)
    antes=outro.evaluate(P);botao(resp,'Trocar pergunta');espera(5000)
    ok('quem responde troca a pergunta sem perder a vez',vez(resp) and outro.evaluate(P)!=antes and outro.evaluate(P)==resp.evaluate(P))
    botao(b,'Encerrar');espera(2000)
    ok('encerrar fecha para quem estava jogando',not any(q.evaluate("!!document.querySelector('#jgc')") for q in pg.values()))
    menu=lambda n:b.evaluate("n=>{document.querySelector('#jg').click();[...document.querySelectorAll('#sheet button')].find(x=>x.textContent==n).click();const p=[...document.querySelectorAll('#sheet:not([hidden]) .cpk button')].find(x=>x.textContent=='@cris');p&&p.click()}",n)
    bt2=lambda q,n:q.evaluate("n=>[...document.querySelectorAll('#jg2 .ac button')].find(x=>x.textContent==n).click()",n)
    ok('um preview só',b.evaluate("[...document.querySelectorAll('#cg .ct.foco video')].every(v=>getComputedStyle(v).display=='none')"))
    menu('Dama');espera(1500);bt2(c,'Quero jogar');espera(1500)
    mover="(()=>{for(let n=0;n<14;n++){const a=document.querySelector('#jg2 .tb .al');if(!a)return;const sel=document.querySelector('#jg2 .tb .se');if(!sel){const t=[...document.querySelectorAll('#jg2 .tb button')].find(x=>{if(!x.querySelector('i'))return 0;x.click();return document.querySelector('#jg2 .tb .al')&&document.querySelector('#jg2 .tb .se')});if(!t)return}else a.click()}})()"
    mapa="[...document.querySelectorAll('#jg2 .tb button')].sort((x,y)=>x.dataset.i-y.dataset.i).map(x=>x.querySelector('i')?.className||'.').join()"
    ini=b.evaluate(mapa)
    c.evaluate(mover);espera(1500);m1=b.evaluate(mapa);ok('dama: jogada dela chega em você',m1!=ini and m1==c.evaluate(mapa))
    b.evaluate(mover);espera(1500);ok('dama: sua jogada chega nela',b.evaluate(mapa)!=m1 and b.evaluate(mapa)==c.evaluate(mapa))
    c.set_viewport_size({'width':390,'height':780});espera(1500);c.screenshot(path='/home/claude/t/dama_cel.png')
    ok('dama cabe no celular',c.evaluate("(()=>{const r=document.querySelector('#jg2 .tb').getBoundingClientRect();return r.width>300&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight})()"))
    bt2(b,'Sair');espera(1500)
    menu('Sintonia');espera(1500);bt2(c,'Quero jogar');espera(1500)
    for q,i in ((b,0),(c,0)):q.evaluate("i=>document.querySelector('#jg2 .ac').children[i].click()",i);espera(1200)
    ok('sintonia revela e conta',all('Combinou' in q.evaluate("document.querySelector('#jg2').textContent") for q in (b,c)))
    bt2(c,'Próxima');espera(1500);ok('sintonia avança nos dois',all('2 de 16' in q.evaluate("document.querySelector('#jg2').textContent") for q in (b,c)))
    bt2(b,'Sair');espera(1500)
    # o centro cai: os outros dois precisam se reencontrar
    a.close();b.wait_for_timeout(25000)
    b.evaluate("()=>{}");c.evaluate("()=>{window.__z=0;RM.on('m',e=>{if(e.data.x=='voltou')window.__z++})}")
    b.evaluate("send({type:'text',x:'voltou'})");b.wait_for_timeout(2000)
    ok('sala se refaz quando o centro sai',c.evaluate("__z")==1,c.evaluate("__z"))
    for n,q in (('bia',b),('cris',c)):ok('sem erro de página em '+n,not q.errs,q.errs[:3])
    br.close()
finally:
    peer.terminate()
print(f'{len(falhas)} falha(s)');sys.exit(1 if falhas else 0)
