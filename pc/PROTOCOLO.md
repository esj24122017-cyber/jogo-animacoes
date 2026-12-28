# Voz por proximidade — como MineHost e Resenha se conectam

## Quem faz o quê

| Peça | Onde roda | Função |
|---|---|---|
| **MineHost** (`servidor/`) | PC do dono do servidor | Lê o Minecraft, **calcula toda a física** e publica um texto curto assinado |
| **Host** (guia do Resenha aberta pelo MineHost) | mesmo PC, navegador | Lê o MineHost e repassa o texto para a sala |
| **Amigos** (Resenha no PC ou celular) | qualquer lugar | Conferem a assinatura e **só aplicam** volume, lado, abafado e eco |

Nada de física roda no navegador. Por isso o celular pode minimizar o site e abrir o jogo: os números continuam chegando prontos.

## Caminho dos dados

```
Minecraft (console)
  │  comandos "execute as @a ..." (1 comando vale para todos os jogadores)
  ▼
MineHost · src/minehost/api/prox.py
  1. COLETA   _px_ask / _px_read / _px_pos   posição, direção, dimensão, ambiente, paredes
  2. FÍSICA   _px_mix                        ouvinte>falante: volume, pan, corte (Hz), eco, distância
  3. PACOTE   _px_pack + media_server.py     texto curto + assinatura ECDSA P-256
  ▼
http://127.0.0.1:47615/prox?k=CHAVE        (só o próprio PC acessa)
  ▼
Host · Resenha @@JS_SRV                     worker consulta a cada 80 ms na call (400 ms fora dela)
  │  RM.emit('px', {p, sg})                  PeerJS (sala P2P)
  ▼
Amigos · Resenha @@JS_SRV rxPx              confere sg com a chave pública do link (#sala~~~~CHAVE)
  ▼
Resenha @@JS_PROX criarVozRemota            aplica os números em cada voz
```

## Ritmo do MineHost

| O quê | Frequência |
|---|---|
| Posição de todos | todo ciclo |
| Direção | a cada 2 ciclos |
| Dimensão | a cada 8 ciclos |
| Ambiente | a cada 5 ciclos |
| Paredes | a cada 15 ciclos |

- **Com o host aberto:** um ciclo dura cerca de 0,15 s.
- **Sem o host:** um ciclo dura 0,5 s, e a física continua rodando (é ela que alimenta a barra "Call: nome - X m" no jogo).
- **Com todos parados:** os ciclos espaçam sozinhos, até cerca de 0,5 s.

## Texto curto (versão 2)

```
2|hora_ms|alcance|nome,nome,...|ouvinte>falante=vol,pan,corte,eco,dist,az,alt,espaco;...|quem_fala
```
Exemplo com 3 jogadores (Far está longe, então não aparece em nenhum par):
```
2|1765250000000|48|Steve,.Alex,Far|Steve>.Alex=0.68,-0.85,5800,0.35,10;.Alex>Steve=0.68,0,5800,0.35,10|Steve
```

| Campo | Significado |
|---|---|
| `vol` | 0 a 1, já com distância 3D, paredes, costas e espectador |
| `pan` | -1 (esquerda) a 1 (direita), relativo para onde o ouvinte olha |
| `corte` | filtro em Hz: 20000 = limpo · ~5000 = atrás de parede · 450 = debaixo d'água |
| `eco` | 0 a 0.6: quanto de reverb entra, pela mistura do espaço de quem ouve e de quem fala (some debaixo d'água) |
| `dist` | blocos (mostrado nos cartões da call) |
| `az`, `alt` | ângulo (0 = frente, +90 = direita) e altura em graus, para o 3D+ |
| `espaco` | tipo de reverb do bioma de quem ouve: 0 aberto · 1 caverna · 2 mata · 3 desfiladeiro/montanha · 4 neve · 5 pântano · 6 Nether · 7 End. Campo novo: sites antigos o ignoram |

**Regras de leitura dos pares:**
- **Par ausente com os dois no jogo:** o falante está fora do alcance ou em outra dimensão, e o volume é 0.
- **Alcance + 3 blocos:** o par ainda vem, com volume 0. Assim o cartão não pisca na borda.
- **Ouvinte fora do jogo:** quem não está com o nick no servidor ouve todo mundo normal, e a call mostra um aviso.

## Segurança

| Item | Detalhe |
|---|---|
| `data/api_token.txt` | Chave da API local. Sem ela, `/prox` responde 401. |
| `data/prox_key.json` | Chave privada da assinatura. Nunca sai do PC. |
| Link dos amigos | Leva a chave **pública** depois de `~~~~`. Pacote sem assinatura válida é ignorado. |
| Hora (`hora_ms`) | Só pode subir. Pacote antigo repetido é recusado. |
| Servidor local | Escuta só em 127.0.0.1 e recusa outro `Host` (anti DNS-rebinding). |

## Segundo plano (celular minimizado)

- **Saída de áudio:** as vozes saem por um `<audio id="pxout">` com Media Session. O Android mantém a página viva enquanto ele toca.
- **Ao voltar ao site:** o áudio é religado sozinho.
- **Celular não vira o centro da sala:** ele entra primeiro como cliente na sala P2P. Só vira o centro se não houver nenhum.
- **Host minimizado:** ele repassa cada pacote na hora (sem `setTimeout`, que o navegador atrasa em guia escondida).
- **iPhone:** o Safari pode pausar páginas em segundo plano mesmo com áudio. No iPhone, o mais estável é deixar o site em tela dividida ou voltar a ele de vez em quando.

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| `servidor/src/minehost/api/prox.py` | coleta, física, pacote, laço |
| `servidor/src/minehost/media_server.py` | `/prox` `/speak` `/api/info` `/api/state` |
| `servidor/src/minehost/api/pregen.py` | `_pg_line`: lê as respostas de posição do console |
| `servidor/src/web/js/27-proximity.js` | opção em Configurações, link do host e dos amigos |
| `Resenha/index.html` → `@@JS_PROX` | parser do texto, saída de áudio, voz de cada amigo |
| `Resenha/index.html` → `@@JS_CALLS` | cartões, distância, status da call |
| `Resenha/index.html` → `@@JS_SRV` | host (worker), repasse, verificação da assinatura |
| `Resenha/index.html` → `@@JS_NET` | sala P2P (PeerJS) |


## Geral com semente e chat de 24 h

- O link dos amigos agora é `site#codigo.inicio~~~~chavePublica`. O site gera a **semente** do Geral a partir do `codigo` e do "dia" da sala (24 h contadas a partir de `inicio`).
- Quem abre o site **sem** esse link cai em outro Geral (vazio), no mesmo site. Só quem tem o link entra no seu.
- A semente muda sozinha a cada 24 h e o chat zera junto (as mensagens mais antigas que o dia atual são descartadas).
- MineHost → Configurações → Chat de voz: **Criar novo Geral** troca o código (o link antigo para de funcionar).
- Tocar em "N online · sala XXXX" no topo do chat copia o link do Geral.


## Botão único e link único (v2)

- **Conectar:** um só botão por call. Num toque ele testa microfone, áudio, sala (P2P), servidor e nick, e já entra. O motivo de cada falha aparece na tela (microfone bloqueado, em uso, servidor desligado…).
- **Link único:** *Copiar link para todos* copia **só o endereço do site** (ex.: `https://discordia5.netlify.app/`), sem `?call`, nome, IP ou chave. Nome e IPs chegam no cartão que o host posta no chat; a barra azul e a chave pública chegam pela sala. Quem abre cai no mesmo Geral e entra com um toque.
- **Guia host automática:** o cartão e a barra azul dependem da guia host (o site aberto com `?prox=PORTA&k=CHAVE`). Com voz ligada e servidor ligado, o MineHost abre essa guia sozinho se nenhuma estiver lendo (1 vez por vez que o servidor liga). Deixe-a aberta.
- **Celular:** o áudio é destravado no próprio toque do botão; sem dados do servidor a voz nasce em volume normal (antes ficava muda); assinatura e rótulos são processados no máximo ~4,5x por segundo.


## Conexão com a sala (v2.1)

- **Host principal:** a guia do MineHost (`?prox=`) é o centro ideal da sala. Se um amigo abrir antes e virar centro, ele cede (fora de call) quando vê o host, e o host reassume o endereço; todos reconectam sozinhos.
- **Cliente:** o Peer de sinalização é reaproveitado. Se só a conexão com o host falhar, ele disca de novo (até 3 vezes: 20 s, 12 s, 12 s) sem recomeçar a eleição. Só refaz tudo se o host sumiu.
- **Status no topo:** mostra o passo real (procurando o host, conectando ao host (tentativa N), host não respondeu, cedendo a sala ao host) em vez de só "conectando…".
- **Backoff:** teto de 10 s (antes 30 s) quando a sinalização cai.


## Quadro binário v3 (v5.2.9)

Tópico `px3` (canal não-ordenado `px`), ~10 quadros/s, assinado (ECDSA) sobre os bytes.

Cabeçalho `>BBBdHHB` (16 B): ver=3, bits fx (echo,water,walls,rays,pan,spec,biome), rid, t_ms f64, q u16, voz u16, n.
Jogador `>BiiihBBB` (18 B): id, x4, y4, z4 (bloco*4 int32), yaw*10 i16 (-32768 = nenhum), flags do plugin, índice do mundo, estado (bit0 mic mudo, bit1 surdo, bit2 falando).
Cauda: u8 nParedes + nParedes×(idA,idB,n).

Roster (tópico `pxr`, canal confiável, assinado sobre a string JSON): `{rid,voice,fx,names[],worlds[{n,d}],tags,on}`.
Cada cliente calcula só a sua própria linha do mix (port de `_px_mix`). Extrapolação entre quadros (50 ms desktop / 100 ms mobile, máx. 250 ms).
Push via SSE `/api/pxstream`. Desligar: `MINEHOST_PX3=0` (servidor), `localStorage.rs_px3='0'` (cliente), `rs_px3gate='0'` (gate de áudio).
Gate de áudio: para de enviar o mic a quem está além de voz+6 blocos por 1,5 s; volta em voz+3.
O texto legado v2 continua sendo emitido só se houver par sem `presence.px3`.


## Cartão do servidor, mod e arquivos (v2.2)

- **Histórico fixado:** quem entra na sala recebe as últimas 20 mensagens **mais** o último cartão "servidor ligou" (e o aviso de encerrado, se houver) e a última mensagem de mod, mesmo que já tenham saído dessa janela de 20.
- **Aviso do servidor:** o host sempre tenta anunciar ao ligar o servidor; o que evita cartão repetido é só `hasOpen()` (antes havia também uma trava em `sessionStorage` que impedia o aviso depois de recarregar o host).
- **Mod:** a mensagem do chat não carrega mais o `.jar` (`{type:'file', fn, sz, mod:{n,d,mc,id,sg}}`, sem `src`). Ao tocar em "Baixar mod", o app envia `modreq {id}` pela sala; o host responde com `modc {id,i,n,d}` (pedaços de 40 000 caracteres, no máx. 1 resposta a cada 5 s por mod). O app remonta o `data:`, confere `sg` (ECDSA sobre `MOD|fn|src`) com a chave pública da sala e só então salva.
- **Android:** downloads `data:` (mod e arquivos do chat) vão pela ponte nativa `ResenhaApp.salvar` para `Downloads/Resenha`; o `DownloadListener` também trata `data:` como reserva.
