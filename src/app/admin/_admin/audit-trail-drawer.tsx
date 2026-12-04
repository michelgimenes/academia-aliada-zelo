"use client";

// K66 AuditTrailDrawer — gaveta de detalhe da trilha de ações imutável.
// Campos: autor, data/hora, origem de rede, alvo, estado anterior, estado novo, motivo.
import * as React from "react";
import { X } from "lucide-react";
import { cn, dataHoraBR } from "@/lib/utils";
import type { TrilhaAcao } from "@/lib/types";

interface AuditTrailDrawerProps {
  registro: TrilhaAcao | null;
  onClose: () => void;
}

export function AuditTrailDrawer({ registro, onClose }: AuditTrailDrawerProps) {
  if (!registro) return null;
  const linhas: { rotulo: string; valor: string }[] = [
    { rotulo: "Autor", valor: registro.autor },
    { rotulo: "Data e hora", valor: dataHoraBR(registro.dataHora) },
    { rotulo: "Origem de rede", valor: registro.origemRede },
    { rotulo: "Alvo", valor: registro.alvo },
    { rotulo: "Estado anterior", valor: registro.estadoAnterior },
    { rotulo: "Estado novo", valor: registro.estadoNovo },
    { rotulo: "Motivo", valor: registro.motivo || "—" },
  ];
  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Detalhe do registro de trilha">
      <button className="absolute inset-0 bg-black/50" onClick={onClose} aria-label="Fechar detalhe" tabIndex={-1} />
      <aside
        className={cn(
          "absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-border bg-elevated shadow-2xl"
        )}
      >
        <div className="flex items-center justify-between border-b border-border p-4">
          <h2 className="font-heading text-lg font-semibold">Registro da trilha</h2>
          <button onClick={onClose} aria-label="Fechar" className="flex h-11 w-11 items-center justify-center rounded-lg hover:bg-muted">
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          <dl className="space-y-4">
            {linhas.map((l) => (
              <div key={l.rotulo} className="rounded-lg border border-border bg-surface p-3">
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{l.rotulo}</dt>
                <dd className="mt-1 text-sm whitespace-pre-wrap">{l.valor}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-xs text-muted-foreground">
            Registro imutável com guarda de cinco anos. Nenhuma ação administrativa edita ou exclui entradas da trilha.
          </p>
        </div>
      </aside>
    </div>
  );
}
