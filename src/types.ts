/** Um lançamento (compra, estorno, pagamento, tarifa…) lido da fatura. */
export interface Lancamento {
  /** Data da compra no formato AAAA-MM-DD. */
  data: string;
  /** Descrição como aparece na fatura, sem a parte da parcela. */
  descricao: string;
  /** Valor em centavos. Positivo = gasto; negativo = crédito, estorno ou pagamento. */
  valorCentavos: number;
  /** Parcela atual e total, quando a compra é parcelada (ex.: 2 de 5). */
  parcela?: { atual: number; total: number };
  /** Final do cartão (4 dígitos), quando a fatura informa. */
  finalCartao?: string;
  /** Linha original, útil para revisão manual. */
  linhaOriginal: string;
}

export type BancoId = "nubank" | "generico";

export interface Fatura {
  banco: BancoId;
  /** Data de vencimento (AAAA-MM-DD), se encontrada. */
  vencimento?: string;
  /** Total da fatura em centavos, se encontrado. */
  totalCentavos?: number;
  lancamentos: Lancamento[];
  /** Linhas que parecem lançamentos mas não puderam ser lidas. Mostre ao usuário para revisão. */
  naoReconhecidas: string[];
  /** Avisos para o usuário (ex.: banco não reconhecido, total não confere). */
  avisos: string[];
}

export interface OpcoesLeitura {
  /** Força um banco específico em vez de detectar automaticamente. */
  banco?: BancoId;
  /** Ano usado quando a fatura não informa o vencimento. Padrão: ano atual. */
  anoReferencia?: number;
}

export interface Parser {
  id: BancoId;
  /** Retorna true se o texto parece ser uma fatura deste banco. */
  detectar(texto: string): boolean;
  ler(texto: string, opcoes: OpcoesLeitura): Fatura;
}
