"use client";

// /aliada/academia — ACADEMIA ALIADA (plano de integração, Fase 4; apresentação
// revisada em [2.21.0]/AD-56). Porteiro da Academia: confere a sessão, aplica a
// regra de plano (src/lib/academia.ts), define o tema e abre o motor da Academia
// (public/academia) como página integrada — a moldura interna ocupa a página
// inteira, sem cabeçalho, título nem contêiner visual da ALIADA ao redor. A
// navegação de volta ao ambiente ("Gestão ALIADA") vive dentro do curso, no menu
// lateral e no menu mobile do rodapé. A página não roda a lógica do curso —
// apenas abre a Academia e passa as instruções.
import * as React from "react";
import { useRouter } from "next/navigation";
import { Providers, HydrationGate } from "@/components/shell";
import { useApp, useHydrated } from "@/lib/store";
import { ScreenTitle, Button } from "@/components/kit";
import { GraduationCap } from "lucide-react";
import { acessoAcademia, avisoRebaixamento } from "@/lib/academia";
import { AcademiaFrame } from "@/components/academia-frame";

export default function AcademiaPage() {
  return (
    <Providers>
      <HydrationGate app="aliada">
        <PorteiroAcademia />
      </HydrationGate>
    </Providers>
  );
}

function PorteiroAcademia() {
  const router = useRouter();
  const db = useApp((s) => s.db);
  const hydrated = useHydrated();
  const sessao = db.sessao;

  React.useEffect(() => {
    if (!hydrated) return;
    // Visitante sem login → entrada da ALIADA (plano de integração, Fase 4).
    if (!sessao) router.replace("/aliada/entrar?next=" + encodeURIComponent("/aliada/academia"));
  }, [hydrated, sessao, router]);

  if (!hydrated) return null;
  if (!sessao) return null;

  // Sessão ZELO (contratante) sem sessão ALIADA: mensagem factual, sem troca
  // automática de ambiente (AD-50 — nenhum ambiente convida a abrir o outro).
  if (sessao.role !== "profissional") {
    return (
      <main id="conteudo" tabIndex={-1} className="flex min-h-dvh items-center justify-center bg-background px-4 py-10">
        <div className="w-full max-w-md text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-primary-soft text-primary" aria-hidden>
            <GraduationCap className="h-6 w-6" strokeWidth={1.5} />
          </span>
          <ScreenTitle className="mt-4">Área exclusiva para profissionais ALIADA.</ScreenTitle>
          <p className="mt-2 text-sm text-muted-foreground">
            A Academia faz parte da ALIADA e abre pela conta da profissional. O ZELO
            permanece no ambiente de contratante.
          </p>
        </div>
      </main>
    );
  }

  const pro = db.profissionais.find((p) => p.id === sessao.userId);
  const acesso = acessoAcademia(pro);
  const aviso = avisoRebaixamento(acesso.motivo);
  const notaPlano =
    acesso.motivo === "plano-livre"
      ? "Seu plano atual libera o Módulo 1. Os demais módulos aparecem com cadeado e abrem com um plano pago da ALIADA."
      : acesso.motivo === "sobrescrita"
        ? "Acesso em conferência: enquanto a inscrição está em análise, apenas o Módulo 1 fica liberado."
        : null;
  const mensagem = aviso ?? notaPlano;
  const mostrarPlanos = acesso.motivo === "plano-livre" || acesso.motivo === "plano-inativo";

  // Página integrada ([2.21.0]/AD-56): coluna única em altura de tela — faixa
  // factual do porteiro (quando existir) e a moldura da Academia preenchendo o
  // restante, sem margens nem caixa. Tema controlado pela ALIADA (postMessage).
  return (
    <div className="flex h-dvh flex-col bg-background">
      {mensagem && (
        <aside
          aria-label={aviso ? "Aviso de assinatura" : "Nota de plano"}
          className={"shrink-0 border-b border-border " + (aviso ? "bg-amber-soft" : "bg-surface")}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
            <p className="text-sm text-foreground">{mensagem}</p>
            {mostrarPlanos && (
              <Button variant="secondary" size="sm" onClick={() => router.push("/aliada/assinatura")}>
                Ver planos
              </Button>
            )}
          </div>
        </aside>
      )}
      <div className="min-h-0 flex-1">
        <AcademiaFrame
          usuarioId={sessao.userId}
          usuarioNome={pro?.nomeExibicao ?? "profissional"}
          // C158: o certificado é emitido com o nome completo e o CPF do cadastro.
          usuarioNomeCompleto={pro?.nomeCompleto ?? ""}
          usuarioCpf={pro?.cpf ?? ""}
          modulosLiberados={acesso.modulosLiberados}
        />
      </div>
    </div>
  );
}
