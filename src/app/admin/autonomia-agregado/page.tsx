"use client";

// AD-15 — Painel de autonomia em agregado (Gestor/SuperAdmin): mesmos indicadores do
// relatório da profissional, em agregado, como guarda-corpo de conformidade.
// Percentual global de faixas editadas sobre calculado+misto e contagem por regime.
// §70.3 — guarda-corpo de indicadores-zero (incidente + bloqueio de publicação),
// leitura conjunta dos três regimes com parecer jurídico trimestral e os 14 blocos
// do artefato em agregado (fonte canônica única: _kit4b/autonomia-blocos).
// ZERO desagregação por profissional de métrica de prontidão (texto fixo).
import * as React from "react";
import { useRouter } from "next/navigation";
import { AdminShell, Providers } from "@/components/shell";
import { AdminGuard, RodapeInterdicoes, bloqueioPublicacaoAtivo, TEXTO_BLOQUEIO_PUBLICACAO } from "@/app/admin/_admin/guard";
import { AdminTable } from "@/app/admin/_admin/admin-table";
import { Card, CardTitle, FixedNotice, MoneyHighlight, ScreenTitle, SectionTitle, Button, toast, Caption } from "@/components/kit";
import { useApp } from "@/lib/store";
import { brl } from "@/lib/utils";
import { BLOCOS_AUTONOMIA } from "@/app/aliada/_kit4b/autonomia-blocos";

function AutonomiaAgregado() {
  const db = useApp((s) => s.db);
  const router = useRouter();

  const orcamentos = db.orcamentos;
  const calculadoMisto = orcamentos.filter((o) => o.regime === "calculado" || o.regime === "misto");

  // §70.3 — estado vigente da fila de incidentes (guarda-corpo de indicadores-zero).
  const incidentesAbertos = db.incidentes.filter((i) => i.estado === "aberto");
  const bloqueioVigente = bloqueioPublicacaoAtivo(db.incidentes);

  // Faixa editada: faixa final diverge da faixa sugerida pela ferramenta (quando existe sugestão).
  const editadas = calculadoMisto.filter((o) => {
    if (o.faixaSugeridaMin === undefined || o.faixaSugeridaMax === undefined) return false;
    return o.faixaFinalMin !== o.faixaSugeridaMin || o.faixaFinalMax !== o.faixaSugeridaMax;
  });
  const percentualEditadas = calculadoMisto.length > 0 ? Math.round((editadas.length / calculadoMisto.length) * 1000) / 10 : 0;

  const porRegime: { id: string; regime: string; rotulo: string; total: number }[] = [
    { id: "calculado", regime: "calculado", rotulo: "Calculado (só a ferramenta)", total: orcamentos.filter((o) => o.regime === "calculado").length },
    { id: "misto", regime: "misto", rotulo: "Misto (ferramenta + ajuste manual)", total: orcamentos.filter((o) => o.regime === "misto").length },
    { id: "manual_puro", regime: "manual_puro", rotulo: "Manual puro (sem sugestão da ferramenta)", total: orcamentos.filter((o) => o.regime === "manual_puro").length },
  ];

  const totalOrcamentos = orcamentos.length;
  const comServicoA = orcamentos.filter((o) => o.servicoA).length;

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <ScreenTitle>Autonomia — agregado</ScreenTitle>
        <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
          Mesmos indicadores do Painel de Autonomia da profissional, em agregado, como guarda-corpo de conformidade.
        </Caption>
      </div>

      <section aria-label="Indicadores agregados" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card highlight="primary">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Faixas editadas (calculado + misto)</p>
          <MoneyHighlight>{percentualEditadas}%</MoneyHighlight>
          <p className="text-sm text-muted-foreground">
            {editadas.length} de {calculadoMisto.length} orçamentos com sugestão — indicador agregado, sem desagregação.
          </p>
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Orçamentos registrados</p>
          <MoneyHighlight>{totalOrcamentos}</MoneyHighlight>
          <p className="text-sm text-muted-foreground">{comServicoA} com serviço principal (bloco A)</p>
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Regimes distintos em uso</p>
          <MoneyHighlight>{porRegime.filter((r) => r.total > 0).length}</MoneyHighlight>
          <p className="text-sm text-muted-foreground">de 3 regimes possíveis</p>
        </Card>
      </section>

      <section aria-label="Contagem por regime">
        <SectionTitle className="mb-2">Contagem por regime</SectionTitle>
        <AdminTable
          ariaLabel="Contagem de orçamentos por regime"
          ordenacaoInicial={{ key: "total", dir: "desc" }}
          colunas={[
            { key: "rotulo", label: "Regime" },
            { key: "total", label: "Orçamentos", valor: (r) => r.total, render: (r) => r.total },
            { key: "participacao", label: "Participação", valor: (r) => (totalOrcamentos > 0 ? Math.round((r.total / totalOrcamentos) * 1000) / 10 : 0), render: (r) => `${totalOrcamentos > 0 ? Math.round((r.total / totalOrcamentos) * 1000) / 10 : 0}%` },
          ]}
          linhas={porRegime}
        />
      </section>

      <section aria-label="Amplitude agregada de faixas finais">
        <SectionTitle className="mb-2">Amplitude agregada de faixas finais (sem identificação individual)</SectionTitle>
        <AdminTable
          ariaLabel="Amplitude agregada de faixas finais"
          ordenacaoInicial={{ key: "regime", dir: "asc" }}
          colunas={[
            { key: "regime", label: "Regime", render: (r) => r.regime === "calculado" ? "Calculado" : r.regime === "misto" ? "Misto" : "Manual puro" },
            { key: "min", label: "Menor faixa mínima agregada", valor: (r) => r.min, render: (r) => brl(r.min) },
            { key: "max", label: "Maior faixa máxima agregada", valor: (r) => r.max, render: (r) => brl(r.max) },
          ]}
          linhas={porRegime.map((r) => {
            const grupo = orcamentos.filter((o) => o.regime === r.regime);
            const mins = grupo.map((o) => o.faixaFinalMin);
            const maxs = grupo.map((o) => o.faixaFinalMax);
            return { id: r.id, regime: r.regime, min: mins.length ? Math.min(...mins) : 0, max: maxs.length ? Math.max(...maxs) : 0 };
          })}
          textoVazio="Nenhum orçamento registrado."
        />
        <p className="mt-2 text-xs text-muted-foreground">
          Amplitudes agregadas mostram apenas extremos do grupo; nenhum orçamento é atribuído a uma profissional nesta
          tabela. Nenhum dado sugere faixa, média ou referência de preço de mercado por região.
        </p>
      </section>

      <section aria-label="Leitura conjunta dos três regimes">
        <Card highlight="primary">
          <CardTitle>Leitura conjunta dos três regimes — parecer jurídico trimestral</CardTitle>
          <div className="mt-2 space-y-2 text-sm text-foreground">
            <p>
              O parecer jurídico trimestral avalia a leitura conjunta dos três regimes de precificação — calculado, misto
              e manual puro —, não o percentual isolado: o denominador do percentual global de faixas editadas diminui
              quando a maioria dos orçamentos migra para serviços secundários.
            </p>
            <p>
              Orçamentos manuais puros aparecem em linha própria como evidência de autonomia mais forte, nunca como
              ausência de dado no registro de precificação.
            </p>
          </div>
        </Card>
      </section>

      <section aria-label="Guarda-corpo de indicadores-zero">
        <Card>
          <CardTitle>Guarda-corpo de indicadores-zero</CardTitle>
          <p className="mt-2 text-sm text-foreground">
            Violação de qualquer indicador-zero gera incidente com responsável nomeado e bloqueia nova publicação até a
            correção. Este painel reflete o estado vigente da fila de incidentes.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-border bg-surface p-3 text-center">
              <p className="text-2xl font-bold" aria-live="polite">{incidentesAbertos.length}</p>
              <p className="text-xs text-muted-foreground">incidentes abertos</p>
            </div>
            <div className="rounded-lg border border-border bg-surface p-3 text-center">
              <p className="text-2xl font-bold" aria-live="polite">{bloqueioVigente ? "Sim" : "Não"}</p>
              <p className="text-xs text-muted-foreground">bloqueio de publicação vigente</p>
            </div>
          </div>
          {bloqueioVigente && (
            <div className="mt-3">
              <FixedNotice tone="warning">{TEXTO_BLOQUEIO_PUBLICACAO}</FixedNotice>
            </div>
          )}
          <div className="mt-3">
            <Button
              variant="outline"
              onClick={() => {
                toast.sucesso("Abrindo a fila de incidentes.");
                router.push("/admin/incidentes");
              }}
            >
              Abrir fila de incidentes
            </Button>
          </div>
        </Card>
      </section>

      <section aria-label="Os mesmos indicadores da profissional, em agregado">
        <SectionTitle className="mb-2">Os mesmos indicadores da profissional, em agregado</SectionTitle>
        <p className="text-sm text-muted-foreground">
          Os blocos 2 e 3 — registros de precificação e percentual global de faixas editadas — estão espelhados nos
          indicadores numéricos acima. As contagens de solicitações em janela móvel de 90 dias existem apenas na
          tela da profissional, calculadas sob demanda, e não têm repositório em nenhuma superfície administrativa.
        </p>
        <div className="mt-3 space-y-2">
          {BLOCOS_AUTONOMIA.map((b, i) => (
            <Card key={i}>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Bloco {i + 1}</p>
              <p className="mt-1 text-sm text-foreground">{b}</p>
            </Card>
          ))}
        </div>
      </section>

      <FixedNotice tone="warning">
        Zero desagregação por profissional de métrica de prontidão: este painel nunca desagrega por profissional
        indicadores de prontidão, de tempo por tarefa ou de contadores como meta. Os indicadores agregados existem
        apenas para auditar que a autonomia da profissional está preservada.
      </FixedNotice>

      <RodapeInterdicoes />
    </div>
  );
}

export default function AdminAutonomiaAgregado() {
  return (
    <Providers>
      <AdminShell>
        <AdminGuard>
          <AutonomiaAgregado />
        </AdminGuard>
      </AdminShell>
    </Providers>
  );
}
