"use client";

// AD-16 — Trilha de ações (todos os papéis): K66 AuditTrailDrawer sobre tabela densa.
// Registro imutável com guarda de cinco anos; nenhuma ação edita ou exclui entradas.
import * as React from "react";
import { AdminShell, Providers } from "@/components/shell";
import { AdminGuard, RodapeInterdicoes } from "@/app/admin/_admin/guard";
import { AdminTable } from "@/app/admin/_admin/admin-table";
import { AuditTrailDrawer } from "@/app/admin/_admin/audit-trail-drawer";
import { FixedNotice, ScreenTitle, Caption } from "@/components/kit";
import { useApp } from "@/lib/store";
import { dataHoraBR } from "@/lib/utils";
import type { TrilhaAcao } from "@/lib/types";

function TrilhaAdmin() {
  const db = useApp((s) => s.db);
  const [selecionado, setSelecionado] = React.useState<TrilhaAcao | null>(null);
  const registros = [...db.trilha].sort((a, b) => b.dataHora.localeCompare(a.dataHora));

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <ScreenTitle>Trilha de ações</ScreenTitle>
        <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
          Toda ação administrativa que altera estado gera registro imutável com autor, data, hora, origem de rede,
          estado anterior, estado novo e motivo justificado.
        </Caption>
      </div>

      <FixedNotice tone="warning">
        Guarda de cinco anos. Os registros não podem ser editados, excluídos ou reordenados por nenhuma ação
        administrativa. Toque em uma linha para abrir o detalhe completo do registro.
      </FixedNotice>

      <section aria-label="Registros da trilha">
        <AdminTable
          ariaLabel="Trilha de ações administrativas"
          ordenacaoInicial={{ key: "dataHora", dir: "desc" }}
          rolar
          onLinhaClick={(r) => setSelecionado(r)}
          colunas={[
            { key: "autor", label: "Autor" },
            { key: "dataHora", label: "Data e hora", valor: (r) => r.dataHora, render: (r) => dataHoraBR(r.dataHora) },
            { key: "origemRede", label: "Origem de rede" },
            { key: "alvo", label: "Alvo" },
            { key: "estadoAnterior", label: "Estado anterior" },
            { key: "estadoNovo", label: "Estado novo" },
            { key: "motivo", label: "Motivo", render: (r) => <span className="line-clamp-2 block max-w-[28ch]">{r.motivo || "—"}</span> },
          ]}
          linhas={registros}
          textoVazio="Nenhuma ação registrada ainda."
        />
        <p className="mt-2 text-xs text-muted-foreground">
          {registros.length} registro(s). Ordenação estável por qualquer coluna; clique novamente para inverter e uma
          terceira vez para remover a ordenação.
        </p>
      </section>

      <AuditTrailDrawer registro={selecionado} onClose={() => setSelecionado(null)} />

      <RodapeInterdicoes />
    </div>
  );
}

export default function AdminTrilha() {
  return (
    <Providers>
      <AdminShell>
        <AdminGuard>
          <TrilhaAdmin />
        </AdminGuard>
      </AdminShell>
    </Providers>
  );
}
