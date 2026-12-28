# Resenha

Chat para jogadores de Minecraft (site, APK Android e app de Windows, todos com o mesmo código).

## Regra de ouro

**Edite só dentro de `src/`.** O arquivo `docs/app/index.html` é *gerado* a partir de `src/` e é o único HTML que o app baixa.
Se alguém mexer direto nele, a próxima montagem apaga a mudança. Foi isso que causava o "um HTML recebe e o outro não".

```
src/  --(tools/montar.js)-->  docs/app/index.html  --(stamp.js)-->  carimbado  --> site, APK e Windows
```

No GitHub isso é automático (aba Actions, ao enviar para `main` ou `master`). No PC:

```
node tools/montar.js && node tools/check-js.js && node stamp.js check
```

## Por que existem vários `.html`

| Arquivo | O que é | Editar? |
|---|---|---|
| `src/pagina.html` | molde: a estrutura e a ordem em que tudo entra | sim |
| `docs/app/index.html` | **o app de verdade**, montado de `src/` | não (gerado) |
| `docs/index.html` | redireciona o endereço raiz do site para `/app/` | raramente |
| `docs/404.html` | manda qualquer link errado para `/app/` | raramente |
| `desktop/dist/index.html` | casca mínima exigida pelo Tauri (o app de Windows abre o site) | não |

## Mapa de `src/`

| Pasta | Conteúdo |
|---|---|
| `js/inicio/` | o que roda antes de tudo: anti-embutir, vigia de abertura, logo, conexão local, endereço e carregador de assets, Android |
| `js/nucleo/` | o miolo do app, numerado na ordem de execução (voz, salas, tags, rede P2P, mídia, ligação, criação de perfil, emojis) |
| `js/chat/` | mensagens: mídia, sugestões, toque longo, responder, agrupar, limpeza de 24 h, tags, foto quebrada |
| `js/call/` | call: barra, ligação, silenciar, chamada, servidor e proximidade |
| `js/conta/` | perfil e conta: identidade, chaves, admin, conta reservada, online, entrada sem login |
| `js/servidor/` | servidor de Minecraft: aviso com IP, proximidade, conectar, parear, chat e microfone do jogo |
| `js/sons/` | sons do app, sons personalizados, sons do jogo |
| `js/app/`, `css/app/` | o app Resenha: boas-vindas, convite para baixar, atualização e visual do topo/menu |
| `css/` | mesma divisão: `base/`, `chat/`, `call/`, `perfil/`, `tutorial/`, `admin/` |
| `dados/` | ícones, menus, tutorial, configurações, logo pixelado, emojis (JSON) |

A ordem de carregamento é a de `src/pagina.html`, não a dos nomes. CSS que vem depois sobrepõe o anterior.

## Achar as coisas

```
node tools/achar.js "texto"      procura em todo o src/ e mostra arquivo:linha
node tools/achar.js -r "regex"   idem, com expressão regular
node tools/achar.js -a call      lista arquivos pelo nome
node tools/achar.js -l           lista todos os arquivos com uma descrição
```

`tools/montar.js` avisa se existir arquivo em `src/` que ninguém inclui, e para com erro se o molde apontar para arquivo que não existe.

## Outras pastas

- `app/`, `build.gradle`, `settings.gradle`: o APK Android
- `desktop/`: o app de Windows (Tauri)
- `branding/`: ícones e logos de Resenha e MineHost
- `pc/`: servidor local e protocolo do MineHost
- `firebase/firestore.rules`: regras do banco (precisam ser publicadas no console do Firebase)
- `tools/`: montar, achar, conferir sintaxe, catálogo de sons e testes (`tools/test/`)
- `.github/workflows/`: build do APK e do Windows, carimbo, catálogo de sons

## Atualizações nos aparelhos

Os Secrets `KEYSTORE_B64` e `KEYSTORE_PASSWORD` do repositório precisam existir. Sem eles cada APK sai com uma chave diferente
e o Android recusa instalar por cima.

## Retransmissor próprio (TURN), opcional

Quando dois aparelhos não conseguem se ligar direto (comum em rede móvel), a voz passa por um retransmissor. Sem configurar nada é usado o público do PeerJS.
Para usar o seu, preencha `src/dados/rede.json` e envie ao GitHub:

```json
{"iceServers":[{"urls":["turn:SEU_SERVIDOR:3478","turn:SEU_SERVIDOR:3478?transport=tcp"],"username":"USUARIO","credential":"SENHA"}]}
```

Pode ser o `coturn` num VPS (de preferência no Brasil) ou um serviço pago de TURN. A senha fica visível para quem abrir o site: use uma só para isso, com limite de uso.

## Testes

```
npm i --no-save --prefix tools/test peer@1 peerjs@1.5.4
pip install playwright && playwright install chromium
python3 tools/test/e2e.py
```

## Ligar o login e a sincronização (uma vez só, grátis)

1. Em console.firebase.google.com, crie (ou reaproveite) um projeto.
2. Authentication > Método de login > ative **E-mail/senha**.
3. Firestore Database > crie o banco > aba Regras > cole `firebase/firestore.rules` e publique.
4. Configurações do projeto > copie a **Chave de API da Web** e o **ID do projeto** para `src/dados/nuvem.json`.
5. Envie para o GitHub (o Actions monta o app). Sem as duas chaves o app funciona como antes, sem login.

## Como colocar no ar
1. Envie o conteúdo desta pasta para a raiz do repositório e deixe o GitHub Pages servindo `/docs`.
2. No Firebase: ative o login por e-mail/senha e publique `firebase/firestore.rules`.
3. Nos Secrets do GitHub: `KEYSTORE_B64` e `KEYSTORE_PASSWORD` (assinatura do APK).
4. Troque `[SEU E-MAIL]` em `docs/privacidade.html`.

Depois de editar `src/`: `node tools/montar.js`.
