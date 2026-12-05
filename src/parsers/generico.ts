import type { Parser } from "../types.js";
import { lerComPadrao } from "./base.js";

/** Usado quando o banco não é reconhecido. Lê qualquer linha "data … descrição … valor". */
export const generico: Parser = {
  id: "generico",
  detectar: () => true,
  ler: (texto, opcoes) => {
    const fatura = lerComPadrao(texto, opcoes, { banco: "generico" });
    fatura.avisos.unshift("Banco não reconhecido: usamos o leitor genérico. Confira os lançamentos antes de salvar.");
    return fatura;
  },
};
