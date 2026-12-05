const MESES: Record<string, number> = {
  JAN: 1, FEV: 2, MAR: 3, ABR: 4, MAI: 5, JUN: 6,
  JUL: 7, AGO: 8, SET: 9, OUT: 10, NOV: 11, DEZ: 12,
};

/** Converte "1.234,56", "R$ 1.234,56", "-R$ 10,00" ou "−10,00" em centavos. */
export function paraCentavos(valor: string): number | null {
  const limpo = valor.replace(/\s/g, "").replace(/[−–]/g, "-");
  const m = limpo.match(/^(-)?(?:R\$)?(-)?(\d{1,3}(?:\.\d{3})*|\d+),(\d{2})$/);
  if (!m) return null;
  const negativo = Boolean(m[1] || m[2]);
  const centavos = Number(m[3].replace(/\./g, "")) * 100 + Number(m[4]);
  return negativo ? -centavos : centavos;
}

/** Número do mês a partir de "OUT", "out", "Out" ou "10". */
export function mesParaNumero(mes: string): number | null {
  if (/^\d{1,2}$/.test(mes)) {
    const n = Number(mes);
    return n >= 1 && n <= 12 ? n : null;
  }
  return MESES[mes.slice(0, 3).toUpperCase()] ?? null;
}

const dois = (n: number) => String(n).padStart(2, "0");

export function formatarData(ano: number, mes: number, dia: number): string {
  return `${ano}-${dois(mes)}-${dois(dia)}`;
}

/**
 * Faturas mostram compras sem o ano ("12 NOV"). O ano sai do vencimento:
 * uma compra num mês posterior ao do vencimento é do ano anterior
 * (ex.: compra em DEZ numa fatura que vence em JAN).
 */
export function inferirAno(mesCompra: number, vencimento?: { ano: number; mes: number }, anoPadrao?: number): number {
  if (!vencimento) return anoPadrao ?? new Date().getFullYear();
  return mesCompra > vencimento.mes ? vencimento.ano - 1 : vencimento.ano;
}

/** Procura a data de vencimento no texto ("Vencimento 15 DEZ 2026", "vencimento: 15/12/2026"). */
export function acharVencimento(texto: string): { ano: number; mes: number; dia: number } | undefined {
  const re = /vencimento[^\d\n]{0,30}(\d{1,2})[\s/.-]+([A-Za-zÇç]{3}|\d{1,2})[\s/.-]+(\d{4})/i;
  const m = texto.match(re);
  if (!m) return undefined;
  const mes = mesParaNumero(m[2]);
  if (!mes) return undefined;
  return { ano: Number(m[3]), mes, dia: Number(m[1]) };
}

/** Procura o total da fatura ("Total a pagar R$ 1.234,56", "Total da fatura: 1.234,56"). */
export function acharTotal(texto: string): number | undefined {
  const m = texto.match(/total\s+(?:a\s+pagar|da\s+fatura)[^\d\n-−]{0,20}([-−]?\s*(?:R\$\s*)?\d{1,3}(?:\.\d{3})*,\d{2})/i);
  if (!m) return undefined;
  return paraCentavos(m[1]) ?? undefined;
}

/** Separa "Loja X - Parcela 2/5" ou "Loja X 02/05" em descrição + parcela. */
export function extrairParcela(descricao: string): { descricao: string; parcela?: { atual: number; total: number } } {
  const m = descricao.match(/\s*[-–]?\s*(?:parcela\s+)?(\d{1,2})\s*(?:\/|de)\s*(\d{1,2})\s*$/i);
  if (m) {
    const atual = Number(m[1]);
    const total = Number(m[2]);
    if (atual >= 1 && total >= 2 && atual <= total) {
      return { descricao: descricao.slice(0, m.index).trim(), parcela: { atual, total } };
    }
  }
  return { descricao: descricao.trim() };
}

export function linhas(texto: string): string[] {
  return texto.split(/\r?\n/).map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean);
}
