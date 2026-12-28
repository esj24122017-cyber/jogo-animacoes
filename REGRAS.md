# Regras obrigatórias

## Ordem de trabalho (sempre nesta sequência)
1. Editar só em `src/` (nunca em `docs/app/index.html`).
2. `node tools/montar.js` (roda as regras sozinho)
3. `node tools/check-js.js`
4. `node stamp.js` e depois `node stamp.js check`
5. Testar: abrir, entrar, mandar mensagem, entrar e sair de uma call.
6. Só então enviar ao GitHub. Uma correção por envio.

## Regras conferidas automaticamente
- R1: ler dados salvos com `Guarda.ler(chave, padrão)`.
- R2: gravar com `Guarda.gravar(chave, texto)` (exceções: linha com `try` e `nuvem.js`).
- R3: todo `onSnapshot` precisa registrar o erro.
- R4: sem `debugger`.
- R5: sem `id` repetido em `pagina.html`.
- JSON de `src/dados` válido e sem conflito de git.

## Regras manuais
- `setInterval` criado dentro de tela precisa de `clearInterval` ao fechar.
- Texto vindo de usuário entra com `textContent`, nunca `innerHTML`.
- Mudou campo no banco? Atualize e publique `firebase/firestore.rules`.
- Mudou Java? Confira se o job `apk` do Actions ficou verde antes de dar por pronto.
