// Calculadora Dual — Precificação Autônoma (PRD §22)
// Nunca impõe piso/teto; nunca arredonda; toda saída é faixa mínimo–máximo.
// Composição viva da faixa: `calcularLocal` em src/app/aliada/_kit4b/compartilhado.tsx
// (C59: as duplicatas não usadas calcularOrcamento/totalOrcamento/estimarHoras/
// estimativaProfissional foram removidas para não divergir da fórmula canônica).
import type { Orcamento, ItemQuantidade, RetratoImovel } from "./types";
import { cat, FAIXAS_PORTE } from "./catalog";

export function porteDe(areaM2: number) {
  return FAIXAS_PORTE.find((p) => areaM2 >= p.min && areaM2 <= p.max) ?? FAIXAS_PORTE[0];
}

// Passo 1 — horas estimadas da parcela de limpeza (piso/teto)
export function horasLimpeza(
  servicoA: string | undefined,
  extrasB: ItemQuantidade[],
  extrasC: ItemQuantidade[],
  retrato: RetratoImovel
): { piso: number; teto: number } {
  if (!servicoA) return { piso: 0, teto: 0 };
  let piso = 0;
  let teto = 0;
  const a = cat(servicoA);
  if (a) {
    piso += a.coeficienteMin ?? 0;
    teto += a.coeficienteMax ?? a.coeficienteMin ?? 0;
  }
  const porte = porteDe(retrato.areaM2);
  piso += porte.acrescimoHoras;
  teto += porte.acrescimoHoras;
  for (const item of [...extrasB, ...extrasC]) {
    const c = cat(item.codigo);
    if (!c?.coeficienteMin) continue;
    const qtd = Math.max(1, item.quantidade ?? 1);
    piso += c.coeficienteMin * qtd;
    teto += (c.coeficienteMax ?? c.coeficienteMin) * qtd;
    // acréscimo por altura (B8/B12 acima de 2 metros)
    const altura = item.subRespostas?.altura;
    if (c.exigeD2 && altura === "Acima de 2 metros") {
      piso += 0.3 * qtd;
      teto += 0.5 * qtd;
    }
  }
  return { piso: round2(piso), teto: round2(teto) };
}

function round2(v: number) {
  return Math.round(v * 100) / 100;
}

// Clonagem sanitizada (PRD §22.8) — copia apenas escopo, custos e observações operacionais
// (C53: a cópia mantém profissionalId — sem ele o clone ficava órfão e abria 404)
export function clonarSanitizado(o: Orcamento, novoClienteId?: string): Partial<Orcamento> {
  return {
    profissionalId: o.profissionalId,
    modo: o.modo,
    servicoA: o.servicoA,
    extrasB: o.extrasB.map((i) => ({ ...i, subRespostas: i.subRespostas ? { ...i.subRespostas } : undefined })),
    extrasC: o.extrasC.map((i) => ({ ...i, subRespostas: i.subRespostas ? { ...i.subRespostas } : undefined })),
    servicosE: o.servicosE.map((e) => ({ ...e, sub: { ...e.sub } })),
    custos: { ...o.custos },
    observacoes: o.observacoes,
    clienteCarteiraId: novoClienteId,
    faixaFinalMin: 0,
    faixaFinalMax: 0,
    clonadoDe: o.id,
    // retrato, preferências e faixa final NUNCA são copiados
    retrato: { tipoConstrucao: "alvenaria", areaM2: 0, quartos: 0, banheiros: 0, andar: 0, elevador: true, escadas: "normais", produtosRestricao: [] },
    regime: o.regime,
  };
}
