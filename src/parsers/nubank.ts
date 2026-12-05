import type { Parser } from "../types.js";
import { lerComPadrao } from "./base.js";

export const nubank: Parser = {
  id: "nubank",
  detectar: (texto) => /nu\s*pagamentos|nubank/i.test(texto),
  ler: (texto, opcoes) =>
    lerComPadrao(texto, opcoes, {
      banco: "nubank",
      ignorar: [/^saldo (?:restante|anterior)/i, /^total de/i],
    }),
};
