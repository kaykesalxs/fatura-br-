# Como contribuir

A forma mais útil de ajudar é **adicionar o seu banco**.

1. Copie o texto de uma fatura sua (`extrairTexto` em `fatura-br/pdf` faz isso).
2. **Anonimize:** troque nomes, lojas, valores e números de cartão por dados inventados, sem mudar o formato das linhas.
3. Crie `src/parsers/<banco>.ts` seguindo o modelo de `nubank.ts`: uma função `detectar` e a chamada a `lerComPadrao`. Se o formato for muito diferente, escreva um leitor próprio.
4. Registre o parser na lista `PARSERS` em `src/index.ts`.
5. Adicione um teste em `test/` com o texto anonimizado e confira com `npm test`.

Também ajudam: issues com linhas que não foram lidas (anonimizadas) e melhorias no leitor genérico.

Nunca envie faturas reais, nem em PDF, nem em print.
