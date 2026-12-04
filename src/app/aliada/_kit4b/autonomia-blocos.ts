// Bloco local do pacote 4-b: os 14 blocos do artefato do Painel de Autonomia (PRD §70.1).
// Texto de declaração redigido para a tela e para o artefato exportado; contagens de
// solicitações NUNCA entram no artefato (PRD §70.2) — elas vivem só na tela A-52.

import { numBR } from "@/lib/utils";

export const BLOCOS_AUTONOMIA: string[] = [
  "Declaração de que nenhuma recusa, cancelamento, expiração ou avaliação baixa gerou punição, multa, bloqueio, suspensão, rebaixamento ou perda de posição, e de que a ordenação não considera rapidez de retorno nem penaliza recusa.",
  "Registro de precificação em três blocos separados: calculado, com percentual de diferença sobre a faixa total; misto, com percentual apurado apenas sobre a parcela de limpeza e indicação das parcelas manuais excluídas; manual puro, com contagem e lista, e a declaração de que a profissional definiu integralmente o preço, sem sugestão da ferramenta, marcado como não aplicável.",
  "Percentual global de faixas editadas, apurado apenas sobre os regimes calculado e misto; orçamentos manuais puros aparecem em linha própria como evidência de autonomia mais forte, nunca como ausência de dado.",
  "Histórico de janelas definidas e alteradas por você, com valor anterior e novo.",
  "Declaração de que você define livremente quando atender: não existem meta de aceite, exigência de horário, grade imposta pela plataforma nem contagem de horas ou dias.",
  "Histórico de notificações enviadas, com prova de que nenhuma solicitação foi notificada fora da janela declarada, incluindo pedidos vindos do link.",
  "Versões dos termos aceitos, com datas.",
  "Registro de que a plataforma não reteve valores, não definiu preços e não estipulou adiantamento.",
  "Declaração de que a lista privada de tarefas é ferramenta de apoio à execução: sem registro de tempo por tarefa, sem exposição ao contratante e sem uso em ordenação ou avaliação.",
  "Registro de que o contador de clientes atendidos e a contagem de referências são informativos e excluídos da ordenação.",
  "Registro de que a conferência documental é recurso contratado do ciclo anual pago, de que o plano gratuito opera com cadastro básico validado e rótulo factual, e de que nenhum selo possui prazo de validade nem produziu rebaixamento por decurso de tempo.",
  "Registro dos compromissos com clientes próprios do período, com a declaração de que constituem gestão privada sob responsabilidade sua: sem intermediação, sem acordo bilateral e sem efeito em reputação pública.",
  "Registro de que visitas prévias ao imóvel não são agendadas, registradas nem controladas pela plataforma: são combinado privado entre as partes.",
  "Registro de que a plataforma não coleta credenciais de acesso, não hospeda imagens do imóvel, não recebe comprovantes bancários e não registra dados de acompanhantes.",
];

// Registros de precificação por regime para o artefato exportado (texto legível).
// Trilha de alterações incluída por orçamento quando existir (ADENDO AD-36 — PRD §22.5/§22.7).
export function linhaPrecificacaoPorRegime(
  orcamentos: { id: string; regime: string; criadoEm: string; atualizadoEm: string; faixaSugeridaMin?: number; faixaSugeridaMax?: number; faixaFinalMin: number; faixaFinalMax: number; diferencaMin: number | "nao_aplicavel"; diferencaMax: number | "nao_aplicavel"; trilha?: { quando: string; regimeAnterior: string; regimeNovo: string; faixaFinalAnteriorMin: number; faixaFinalAnteriorMax: number; faixaFinalMin: number; faixaFinalMax: number; faixaSugeridaMin?: number; faixaSugeridaMax?: number; diferencaMin: number | "nao_aplicavel"; diferencaMax: number | "nao_aplicavel"; motivo: string }[] }[]
): string {
  const linhas = orcamentos.map((o) => {
    const sug = o.faixaSugeridaMin !== undefined && o.faixaSugeridaMax !== undefined
      ? `faixa sugerida ${numBR(o.faixaSugeridaMin, 2)} a ${numBR(o.faixaSugeridaMax, 2)}`
      : "sem faixa sugerida";
    const dif =
      o.diferencaMin === "nao_aplicavel" || o.diferencaMax === "nao_aplicavel"
        ? "diferença: não aplicável"
        : `diferença mín ${numBR(o.diferencaMin, 1)}% / máx ${numBR(o.diferencaMax, 1)}%`;
    const trilha = (o.trilha ?? []).length > 0
      ? "\n  Trilha de alterações (anterior → novo, por salvamento):\n" +
        (o.trilha ?? [])
          .map((t) => {
            const dif =
              t.diferencaMin === "nao_aplicavel" || t.diferencaMax === "nao_aplicavel"
                ? "não aplicável"
                : `${numBR(t.diferencaMin, 1)}%/${numBR(t.diferencaMax, 1)}%`;
            return `  - ${t.quando}: ${t.motivo}; faixa final ${numBR(t.faixaFinalAnteriorMin, 2)}–${numBR(t.faixaFinalAnteriorMax, 2)} → ${numBR(t.faixaFinalMin, 2)}–${numBR(t.faixaFinalMax, 2)}; regime ${t.regimeAnterior} → ${t.regimeNovo}; diferença ${dif}`;
          })
          .join("\n")
      : "";
    return `- ${o.id} · regime ${o.regime} · ${sug} · faixa final ${numBR(o.faixaFinalMin, 2)} a ${numBR(o.faixaFinalMax, 2)} · ${dif} · atualizado em ${o.atualizadoEm}${trilha}`;
  });
  return linhas.length > 0 ? linhas.join("\n") : "Nenhum orçamento registrado no período.";
}
