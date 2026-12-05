import { generico } from "./parsers/generico.js";
import { nubank } from "./parsers/nubank.js";
import type { BancoId, Fatura, OpcoesLeitura, Parser } from "./types.js";

export type { BancoId, Fatura, Lancamento, OpcoesLeitura, Parser } from "./types.js";
export { paraCentavos } from "./util.js";

/** Parsers específicos, em ordem de detecção. O genérico fica sempre por último. */
const PARSERS: Parser[] = [nubank];

export function detectarBanco(texto: string): BancoId {
  return PARSERS.find((p) => p.detectar(texto))?.id ?? "generico";
}

/** Lê o texto já extraído de uma fatura. Para ler o PDF direto, veja `fatura-br/pdf`. */
export function lerFatura(texto: string, opcoes: OpcoesLeitura = {}): Fatura {
  const id = opcoes.banco ?? detectarBanco(texto);
  const parser = PARSERS.find((p) => p.id === id) ?? generico;
  return parser.ler(texto, opcoes);
}
