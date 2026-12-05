# fatura-br

[![testes](https://github.com/kaykesalxs/fatura-br-/actions/workflows/testes.yml/badge.svg)](https://github.com/kaykesalxs/fatura-br-/actions/workflows/testes.yml)

Lê faturas de cartão de crédito de bancos brasileiros em PDF e devolve os lançamentos prontos para usar: data, descrição, valor, parcela e final do cartão.

- **Sem IA e sem servidor:** tudo roda no navegador ou no Node, e a fatura não sai do aparelho.
- **Valores em centavos:** nada de erro de arredondamento com `0.1 + 0.2`.
- **Entende parcelas** (`Parcela 2/5`, `02/05`) e o ano certo das compras de dezembro numa fatura que vence em janeiro.
- **Avisa quando algo não bate:** linhas que não leu e soma diferente do total da fatura.

*English: parses Brazilian credit card statements (PDF) into structured transactions, in the browser or Node, with no AI and no server.*

## Bancos

| Banco | Situação |
|---|---|
| Nubank | ✅ suportado |
| Qualquer outro | 🟡 leitor genérico (linhas "data · descrição · valor"), com aviso para revisar |
| C6, Banco do Brasil, Mercado Pago, Itaú, Inter… | 🔜 [ajude a adicionar](CONTRIBUTING.md) |

## Instalação

```bash
npm install fatura-br pdfjs-dist
```

## Uso

```ts
import { lerFaturaPdf } from "fatura-br/pdf";

const arquivo = input.files[0];                 // <input type="file">
const fatura = await lerFaturaPdf(await arquivo.arrayBuffer());

fatura.banco;        // "nubank"
fatura.vencimento;   // "2027-01-15"
fatura.lancamentos;  // [{ data: "2026-12-28", descricao: "Mercado Livre", valorCentavos: 8990, parcela: { atual: 2, total: 5 } }, …]
fatura.avisos;       // mensagens para mostrar ao usuário
```

Se você já tem o texto da fatura, não precisa do `pdfjs-dist`:

```ts
import { lerFatura } from "fatura-br";
const fatura = lerFatura(texto);
```

No navegador, configure o worker do pdf.js antes de ler (`GlobalWorkerOptions.workerSrc`), como diz a documentação dele.

## Formato do resultado

```ts
interface Fatura {
  banco: "nubank" | "generico";
  vencimento?: string;       // AAAA-MM-DD
  totalCentavos?: number;
  lancamentos: Lancamento[];
  naoReconhecidas: string[]; // linhas para o usuário revisar
  avisos: string[];
}

interface Lancamento {
  data: string;              // AAAA-MM-DD
  descricao: string;
  valorCentavos: number;     // negativo = estorno, crédito ou pagamento
  parcela?: { atual: number; total: number };
  finalCartao?: string;
  linhaOriginal: string;
}
```

## Privacidade

Nunca suba uma fatura real em uma issue ou PR. Para reportar um problema, troque nomes, valores e números de cartão por dados inventados, mantendo o formato das linhas.

## Licença

MIT
