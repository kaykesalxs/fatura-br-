import { lerFatura } from "./index.js";
import type { Fatura, OpcoesLeitura } from "./types.js";

/**
 * Extrai o texto de um PDF preservando as linhas (agrupa itens pela posição vertical).
 * Precisa do `pdfjs-dist` instalado. No navegador, configure o worker do pdf.js antes.
 */
export async function extrairTexto(pdf: ArrayBuffer | Uint8Array): Promise<string> {
  // No Node o pdf.js pede a build "legacy"; no navegador usa a padrão.
  const noNode = typeof process !== "undefined" && Boolean(process.versions?.node);
  const pdfjs: typeof import("pdfjs-dist") = noNode
    ? await import("pdfjs-dist/legacy/build/pdf.mjs" as string)
    : await import("pdfjs-dist");
  // Copia para um Uint8Array "puro": o pdf.js recusa Buffer do Node.
  const dados = pdf instanceof Uint8Array ? new Uint8Array(pdf.buffer.slice(pdf.byteOffset, pdf.byteOffset + pdf.byteLength)) : new Uint8Array(pdf);
  const doc = await pdfjs.getDocument({ data: dados }).promise;
  const paginas: string[] = [];

  for (let i = 1; i <= doc.numPages; i++) {
    const pagina = await doc.getPage(i);
    const { items } = await pagina.getTextContent();
    const porLinha = new Map<number, { x: number; s: string }[]>();
    for (const item of items as { str: string; transform: number[] }[]) {
      if (!item.str?.trim()) continue;
      const y = Math.round(item.transform[5]);
      const chave = [...porLinha.keys()].find((k) => Math.abs(k - y) <= 2) ?? y;
      if (!porLinha.has(chave)) porLinha.set(chave, []);
      porLinha.get(chave)!.push({ x: item.transform[4], s: item.str });
    }
    const texto = [...porLinha.entries()]
      .sort((a, b) => b[0] - a[0])
      .map(([, partes]) => partes.sort((a, b) => a.x - b.x).map((p) => p.s).join(" "))
      .join("\n");
    paginas.push(texto);
  }
  return paginas.join("\n");
}

/** Lê o PDF da fatura e devolve os lançamentos. */
export async function lerFaturaPdf(pdf: ArrayBuffer | Uint8Array, opcoes?: OpcoesLeitura): Promise<Fatura> {
  return lerFatura(await extrairTexto(pdf), opcoes);
}
