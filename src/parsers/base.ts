import type { BancoId, Fatura, Lancamento, OpcoesLeitura } from "../types.js";
import { acharTotal, acharVencimento, extrairParcela, formatarData, inferirAno, linhas, mesParaNumero, paraCentavos } from "../util.js";

const VALOR = String.raw`[-−]?\s*(?:R\$\s*)?[-−]?\s*\d{1,3}(?:\.\d{3})*,\d{2}`;

/**
 * Reconhece linhas no formato:
 *   12 NOV •••• 1234 Mercado Livre - Parcela 2/5 R$ 89,90
 *   12/11 Padaria Pão Quente 15,00
 *   03 OUT Pagamento recebido −R$ 500,00
 */
export const LINHA_LANCAMENTO = new RegExp(
  String.raw`^(\d{1,2})[\s/.-]+([A-Za-zÇç]{3}|\d{1,2})(?:[\s/.-]+\d{2,4})?\s+(?:(?:[•*xX]{2,}\s*|final\s+)(\d{4})\s+)?(.+?)\s+(${VALOR})$`,
);

/** Linha que começa com data e termina com valor, mas não encaixou no padrão. */
const PARECE_LANCAMENTO = new RegExp(String.raw`^\d{1,2}[\s/.-]+(?:[A-Za-z]{3}|\d{1,2})\b.*\d,\d{2}$`);

export interface ConfigLeitor {
  banco: BancoId;
  /** Descrições que não são lançamentos (cabeçalhos, resumos). */
  ignorar?: RegExp[];
}

export function lerComPadrao(texto: string, opcoes: OpcoesLeitura, config: ConfigLeitor): Fatura {
  const venc = acharVencimento(texto);
  const lancamentos: Lancamento[] = [];
  const naoReconhecidas: string[] = [];

  for (const linha of linhas(texto)) {
    const m = linha.match(LINHA_LANCAMENTO);
    if (!m) {
      if (PARECE_LANCAMENTO.test(linha) && !/vencimento|total/i.test(linha)) naoReconhecidas.push(linha);
      continue;
    }
    const [, diaTxt, mesTxt, finalCartao, descBruta, valorTxt] = m;
    const dia = Number(diaTxt);
    const mes = mesParaNumero(mesTxt);
    const valor = paraCentavos(valorTxt);
    if (!mes || valor === null || dia < 1 || dia > 31) {
      naoReconhecidas.push(linha);
      continue;
    }
    if (config.ignorar?.some((re) => re.test(descBruta))) continue;

    const { descricao, parcela } = extrairParcela(descBruta);
    const ano = inferirAno(mes, venc, opcoes.anoReferencia);
    lancamentos.push({
      data: formatarData(ano, mes, dia),
      descricao,
      valorCentavos: valor,
      ...(parcela && { parcela }),
      ...(finalCartao && { finalCartao }),
      linhaOriginal: linha,
    });
  }

  const totalCentavos = acharTotal(texto);
  const avisos: string[] = [];
  if (naoReconhecidas.length) {
    avisos.push(`${naoReconhecidas.length} linha(s) parecem lançamentos mas não foram lidas. Revise manualmente.`);
  }
  if (totalCentavos !== undefined) {
    const soma = lancamentos.reduce((s, l) => s + l.valorCentavos, 0);
    if (soma !== totalCentavos) {
      avisos.push("A soma dos lançamentos não bate com o total da fatura. Pode haver saldo anterior, pagamentos ou linhas não lidas.");
    }
  }

  return {
    banco: config.banco,
    ...(venc && { vencimento: formatarData(venc.ano, venc.mes, venc.dia) }),
    ...(totalCentavos !== undefined && { totalCentavos }),
    lancamentos,
    naoReconhecidas,
    avisos,
  };
}
