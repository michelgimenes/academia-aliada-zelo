"use client";

// AD-18 — Controle de incidentes (Gestor/SuperAdmin): K69 IncidentCard por indicador-zero,
// com responsável nomeado e bloqueio de publicação até a correção. Resolver grava trilha.
import * as React from "react";
import { AdminShell, Providers } from "@/components/shell";
import { AdminGuard, gravarTrilha, rotuloAutor, RodapeInterdicoes, useAdminAtual } from "@/app/admin/_admin/guard";
import { IncidentCard } from "@/app/admin/_admin/incident-card";
import { AdminTable } from "@/app/admin/_admin/admin-table";
import { FixedNotice, ScreenTitle, SectionTitle, WarningCard, Caption } from "@/components/kit";
import { useApp, useCollection, useIncidentesMutations } from "@/lib/store";
import { dataHoraBR } from "@/lib/utils";
import type { Incidente } from "@/lib/types";

function IncidentesAdmin() {
  const incidentes = useCollection("incidentes");
  const { update, isLoading } = useIncidentesMutations();
  const admin = useAdminAtual();
  const autor = rotuloAutor(admin);
  const db = useApp((s) => s.db);

  const abertos = incidentes.filter((i) => i.estado === "aberto");
  const bloqueando = abertos.some((i) => i.bloqueiaPublicacao);
  const resolvendoRef = React.useRef<string | null>(null); // C105 — duplo envio no resolver

  const resolver = async (incidente: Incidente) => {
    if (resolvendoRef.current === incidente.id) return; // C105 — clique múltiplo: uma entrada de trilha por ação
    resolvendoRef.current = incidente.id;
    setTimeout(() => { resolvendoRef.current = null; }, 0);
    await update(incidente.id, { estado: "resolvido" });
    // C67 — o motivo da trilha deve refletir o estado real do bloqueio (§70.3/AD-38):
    // ele só se libera quando o ÚLTIMO incidente aberto com bloqueio é resolvido.
    const restantes = incidentes.filter(
      (i) => i.id !== incidente.id && i.estado === "aberto" && i.bloqueiaPublicacao
    ).length;
    gravarTrilha(
      update,
      autor,
      `Incidente ${incidente.id} — ${incidente.tipo}`,
      "aberto",
      "resolvido",
      restantes > 0
        ? `Correção confirmada com o responsável nomeado; bloqueio de publicação permanece vigente: ${restantes} incidente(s) em aberto com bloqueio. Liberação somente quando o último for resolvido, na fila.`
        : "Correção confirmada com o responsável nomeado; bloqueio de publicação liberado após verificação do indicador-zero."
    );
  };

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <ScreenTitle>Incidentes</ScreenTitle>
        <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
          Abertura, responsável nomeado e acompanhamento até a correção, por indicador-zero monitorado.
        </Caption>
      </div>

      <FixedNotice tone="warning">
        Qualquer valor acima de zero em um indicador-zero gera incidente interno com responsável nomeado e bloqueia nova
        publicação até a correção. Nenhum indicador-zero tolera exceção silenciosa.
      </FixedNotice>

      {bloqueando && (
        <WarningCard>
          {abertos.filter((i) => i.bloqueiaPublicacao).length} incidente(s) em aberto com bloqueio ativo: publicação de
          nova versão de pesos, coeficientes ou catálogo e de avisos do mural fica impedida até a correção.
        </WarningCard>
      )}

      <section aria-label="Incidentes em acompanhamento" className="grid gap-4">
        {incidentes.length === 0 && (
          <p className="text-sm text-muted-foreground">Nenhum incidente registrado.</p>
        )}
        {incidentes
          .slice()
          .sort((a, b) => (a.estado === b.estado ? b.criadoEm.localeCompare(a.criadoEm) : a.estado === "aberto" ? -1 : 1))
          .map((i) => (
            <IncidentCard key={i.id} incidente={i} onResolver={() => resolver(i)} disabled={isLoading(i.id)} />
          ))}
      </section>

      <section aria-label="Tabela de incidentes">
        <SectionTitle className="mb-2">Histórico consolidado</SectionTitle>
        <AdminTable
          ariaLabel="Histórico de incidentes"
          ordenacaoInicial={{ key: "criadoEm", dir: "desc" }}
          rolar
          colunas={[
            { key: "tipo", label: "Tipo" },
            { key: "indicadorZero", label: "Indicador-zero" },
            { key: "responsavel", label: "Responsável nomeado" },
            { key: "estado", label: "Estado" },
            { key: "bloqueio", label: "Bloqueia publicação", valor: (r) => (r.bloqueiaPublicacao ? 1 : 0), render: (r) => (r.bloqueiaPublicacao ? "Sim" : "Não") },
            { key: "criadoEm", label: "Aberto em", valor: (r) => r.criadoEm, render: (r) => dataHoraBR(r.criadoEm) },
          ]}
          linhas={incidentes}
        />
      </section>

      <RodapeInterdicoes />
    </div>
  );
}

export default function AdminIncidentes() {
  return (
    <Providers>
      <AdminShell>
        <AdminGuard>
          <IncidentesAdmin />
        </AdminGuard>
      </AdminShell>
    </Providers>
  );
}
