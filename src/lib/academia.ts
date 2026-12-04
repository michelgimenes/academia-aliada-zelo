// Academia ALIADA — regras de acesso por plano (plano de integração, Fase 8).
// A decisão de acesso é da ALIADA, não da Academia: a página /aliada/academia
// calcula os módulos liberados e envia ao quadro por postMessage.
import type { Profissional } from "./types";

export const ACADEMIA_MODULOS_TOTAIS = 7;

export type MotivoAcessoAcademia =
  | "sobrescrita"     // decisão de negócio pontual registrada abaixo
  | "plano-pago"      // plano pago com cobrança/assinatura ativa
  | "plano-livre"     // plano LIVRE — somente Módulo 1
  | "plano-inativo";  // pago, mas atrasado/cancelado/contestado — rebaixado

export type AcessoAcademia = {
  modulosLiberados: number[];
  planoPagoAtivo: boolean;
  motivo: MotivoAcessoAcademia;
};

// Sobrescrita por conta — decisão de negócio pendente (plano de integração §Fase 0):
// a tabela do plano define Juliana (inscrição/conferência) com somente o Módulo 1,
// "salvo decisão de negócio". Enquanto a decisão não sair, ela fica restrita por aqui.
// Remova a linha quando decidir: a regra comercial volta a valer automaticamente.
const SOBRESCRITA_MODULOS: Record<string, number[]> = {
  pro_juliana: [1],
};

function modulosCompletos(): number[] {
  return Array.from({ length: ACADEMIA_MODULOS_TOTAIS }, (_, i) => i + 1);
}

// Regra comercial (plano de integração §Fase 0):
// - plano pago com assinatura ativa (ou cortesia concedida) → 7 módulos;
// - plano pago em atraso/cancelado/contestado → rebaixado ao Módulo 1 com aviso;
// - plano LIVRE → somente Módulo 1.
export function acessoAcademia(pro: Profissional | undefined): AcessoAcademia {
  const sobrescrita = pro ? SOBRESCRITA_MODULOS[pro.id] : undefined;
  if (pro && sobrescrita) {
    return { modulosLiberados: sobrescrita, planoPagoAtivo: false, motivo: "sobrescrita" };
  }
  if (!pro || pro.plano.id === "livre") {
    return { modulosLiberados: [1], planoPagoAtivo: false, motivo: "plano-livre" };
  }
  const ativa = pro.plano.status === "ativa" || pro.plano.status === "cortesia";
  if (ativa) {
    return { modulosLiberados: modulosCompletos(), planoPagoAtivo: true, motivo: "plano-pago" };
  }
  return { modulosLiberados: [1], planoPagoAtivo: false, motivo: "plano-inativo" };
}

// Aviso de rebaixamento (plano vencido) — exibido pela página da ALIADA acima do quadro.
export function avisoRebaixamento(motivo: MotivoAcessoAcademia): string | null {
  if (motivo === "plano-inativo") {
    return "Sua assinatura não está ativa: a Academia abre apenas com o Módulo 1. Confira os planos para liberar os 7 módulos.";
  }
  return null;
}
