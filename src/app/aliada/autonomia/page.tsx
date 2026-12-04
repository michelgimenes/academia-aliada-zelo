"use client";

// A-52 — Painel de Autonomia: os 14 blocos do artefato de 5 anos (PRD §70.1),
// contagens de solicitações em janela móvel de 90 dias calculadas sob demanda
// (§70.2) e exportação do artefato em um toque, sem custo, em qualquer plano.
// As contagens NUNCA entram no artefato exportado nem persistem além de 90 dias.
import * as React from "react";
import { AppShell } from "@/components/shell";
import { Button, Caption, Card, CardTitle, FixedNotice, ScreenTitle, SectionTitle, toast } from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { baixarArquivo } from "../_kit4b/compartilhado";
import { BLOCOS_AUTONOMIA, linhaPrecificacaoPorRegime } from "../_kit4b/autonomia-blocos";

const JANELA_DIAS = 90;

export default function AutonomiaPage() {
  return (
    <AppShell app="aliada">
      <Conteudo />
    </AppShell>
  );
}

function Conteudo() {
  const db = useApp((s) => s.db);
  const pro = useProfissionalAtual();

  if (!pro) return null;
  const proN = pro;
  const profissionalId = proN.id;

  // Contagens sob demanda, em janela móvel de 90 dias — nunca persistidas, nunca exportadas.
  const limite = new Date();
  limite.setDate(limite.getDate() - JANELA_DIAS);
  const limiteISO = limite.toISOString();
  const noPrazo = db.solicitacoes.filter((s) => s.profissionalId === profissionalId && s.criadoEm >= limiteISO);
  const recebidas = noPrazo.length;
  const aceitas = noPrazo.filter((s) => ["aceita", "confirmada", "convertida"].includes(s.estado)).length;
  const recusadas = noPrazo.filter((s) => s.estado === "recusada").length;
  const expiradas = noPrazo.filter((s) => s.estado === "expirada").length;

  function exportar() {
    const atual = useApp.getState().db;
    const meus = atual.orcamentos.filter((o) => o.profissionalId === profissionalId);
    const calculados = meus.filter((o) => o.regime === "calculado");
    const mistos = meus.filter((o) => o.regime === "misto");
    const manuais = meus.filter((o) => o.regime === "manual_puro");

    const linhas: string[] = [];
    linhas.push("PAINEL DE AUTONOMIA — ARTEFATO DE GUARDA DE 5 ANOS");
    linhas.push(`Gerado em ${new Date().toISOString()} · ALIADA · autônoma: ${proN.nomeExibicao}`);
    linhas.push("");
    linhas.push("1. DECLARAÇÃO E REGISTROS DO ARTEFATO (14 blocos)");
    BLOCOS_AUTONOMIA.forEach((b, i) => {
      linhas.push(`Bloco ${i + 1}. ${b}`);
    });
    linhas.push("");
    linhas.push("2. REGISTROS DE PRECIFICAÇÃO POR REGIME (§70.1, bloco 2 e 3)");
    linhas.push(`Orçamentos no regime calculado: ${calculados.length}.`);
    if (calculados.length > 0) linhas.push(linhaPrecificacaoPorRegime(calculados));
    linhas.push(`Orçamentos no regime misto: ${mistos.length} (diferença apurada apenas sobre a parcela de limpeza; parcelas manuais excluídas do numerador e do denominador).`);
    if (mistos.length > 0) linhas.push(linhaPrecificacaoPorRegime(mistos));
    linhas.push(`Orçamentos no regime manual puro: ${manuais.length}. Preço definido integralmente pela profissional, sem sugestão da ferramenta — diferença marcada como "não aplicável".`);
    if (manuais.length > 0) linhas.push(linhaPrecificacaoPorRegime(manuais));
    const editaveis = [...calculados, ...mistos];
    const editadas = editaveis.filter(
      (o) =>
        o.diferencaMin !== "nao_aplicavel" &&
        o.diferencaMax !== "nao_aplicavel" &&
        (o.diferencaMin !== 0 || o.diferencaMax !== 0)
    ).length;
    linhas.push(
      `Percentual global de faixas editadas (apenas calculado e misto): ${editaveis.length > 0 ? Math.round((editadas / editaveis.length) * 100) : 0}% (${editadas} de ${editaveis.length}); manuais puros em linha própria: ${manuais.length}.`
    );
    linhas.push("");
    linhas.push("NOTA: contagens de solicitações recebidas, aceitas, recusadas e expiradas não integram este artefato (§70.2): são calculadas sob demanda em janela móvel de 90 dias e nunca persistidas nem exportadas.");
    linhas.push("NOTA: visitas prévias, credenciais de acesso, imagens do imóvel, comprovantes bancários e dados de acompanhantes não são coletados pela plataforma (bloco 14).");

    baixarArquivo("painel-autonomia.txt", linhas.join("\n"), "text/plain");
    toast.sucesso("Artefato exportado em um toque, sem custo. Contagens de solicitações não entram no arquivo.");
  }

  return (
    <div className="space-y-4">
      <ScreenTitle>Painel de Autonomia</ScreenTitle>
      <Caption className="mt-1.5 mb-6">
        Prova exportável de que você decide preço, agenda e recusa. Exportação em um toque, sem custo, em qualquer
        plano; o artefato é guardado por 5 anos com integridade verificável.
      </Caption>

      <SectionTitle>Contagens da janela móvel de {JANELA_DIAS} dias</SectionTitle>
      <Card>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { r: "Recebidas", v: recebidas },
            { r: "Aceitas", v: aceitas },
            { r: "Recusadas", v: recusadas },
            { r: "Expiradas", v: expiradas },
          ].map((c) => (
            <div key={c.r} className="rounded-lg border border-border bg-surface p-3 text-center">
              <p className="text-2xl font-bold" aria-live="polite">{c.v}</p>
              <p className="text-xs text-muted-foreground">{c.r}</p>
            </div>
          ))}
        </div>
        <Caption className="mt-3">
          Calculadas sob demanda a partir de registros transitórios. Não são gravadas no artefato exportado nem
          persistidas além de {JANELA_DIAS} dias. Recusar não gera punição, bloqueio, perda de posição nem registro
          negativo persistente.
        </Caption>
      </Card>

      <SectionTitle>Os 14 blocos do artefato</SectionTitle>
      <div className="space-y-2">
        {BLOCOS_AUTONOMIA.map((b, i) => (
          <Card key={i}>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Bloco {i + 1}</p>
            <p className="mt-1 text-sm text-foreground">{b}</p>
          </Card>
        ))}
      </div>

      <FixedNotice>
        Este painel é o mesmo contrato lido pela administração em agregado, como guarda-corpo de conformidade. O
        relatório considera a leitura conjunta dos três regimes de precificação, não o percentual isolado.
      </FixedNotice>

      <Button onClick={exportar}>Exportar artefato de autonomia (.txt)</Button>
    </div>
  );
}
