import { describe, expect, it } from "vitest";
import { detectarBanco, lerFatura, paraCentavos } from "../src/index.js";

// Texto sintético no formato de uma fatura Nubank (sem dados reais).
const NUBANK = `
Nu Pagamentos S.A.
Data de vencimento: 15 JAN 2027
Total a pagar R$ 1.345,30
TRANSAÇÕES DE 08 DEZ A 08 JAN
28 DEZ •••• 4321 Mercado Livre - Parcela 2/5 R$ 89,90
02 JAN •••• 4321 Uber *Trip R$ 23,45
05 JAN Supermercado Bom Preço R$ 1.250,00
06 JAN Estorno Loja X −R$ 18,05
07 JAN Linha estranha sem valor certo 12,3
`;

describe("paraCentavos", () => {
  it("lê formatos brasileiros", () => {
    expect(paraCentavos("1.234,56")).toBe(123456);
    expect(paraCentavos("R$ 23,45")).toBe(2345);
    expect(paraCentavos("−R$ 18,05")).toBe(-1805);
    expect(paraCentavos("-10,00")).toBe(-1000);
    expect(paraCentavos("12,3")).toBeNull();
  });
});

describe("Nubank", () => {
  const f = lerFatura(NUBANK);

  it("detecta o banco", () => expect(detectarBanco(NUBANK)).toBe("nubank"));
  it("lê vencimento e total", () => {
    expect(f.vencimento).toBe("2027-01-15");
    expect(f.totalCentavos).toBe(134530);
  });
  it("lê os lançamentos", () => {
    expect(f.lancamentos).toHaveLength(4);
    expect(f.lancamentos[0]).toMatchObject({
      data: "2026-12-28", // compra de dezembro numa fatura que vence em janeiro
      descricao: "Mercado Livre",
      valorCentavos: 8990,
      parcela: { atual: 2, total: 5 },
      finalCartao: "4321",
    });
    expect(f.lancamentos[3].valorCentavos).toBe(-1805);
  });
  it("soma confere com o total", () => {
    expect(f.lancamentos.reduce((s, l) => s + l.valorCentavos, 0)).toBe(134530);
    expect(f.avisos.some((a) => a.includes("não bate"))).toBe(false);
  });
});

describe("leitor genérico", () => {
  const texto = `Banco Qualquer\nVencimento 10/03/2026\n15/02 Padaria Pão Quente 15,00\n20/02 Farmácia 03/10 42,10`;
  const f = lerFatura(texto);

  it("cai no genérico com aviso", () => {
    expect(f.banco).toBe("generico");
    expect(f.avisos[0]).toMatch(/não reconhecido/);
  });
  it("lê datas DD/MM e parcelas X/Y", () => {
    expect(f.lancamentos[0]).toMatchObject({ data: "2026-02-15", descricao: "Padaria Pão Quente", valorCentavos: 1500 });
    expect(f.lancamentos[1]).toMatchObject({ descricao: "Farmácia", parcela: { atual: 3, total: 10 } });
  });
});
