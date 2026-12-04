"use client";

// K69 IncidentCard — incidente por indicador-zero com responsável nomeado
// e bloqueio de publicação até a correção.
import * as React from "react";
import { Button, Card, StatusPill } from "@/components/kit";
import { dataHoraBR, semCodigosDoc } from "@/lib/utils";
import type { Incidente } from "@/lib/types";

interface IncidentCardProps {
  incidente: Incidente;
  onResolver: () => void;
}

export function IncidentCard({ incidente, onResolver }: IncidentCardProps) {
  const aberto = incidente.estado === "aberto";
  return (
    <Card highlight={aberto ? "amber" : "none"}>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-heading text-base font-semibold">{incidente.tipo}</p>
          <StatusPill estado={incidente.estado} />
        </div>
        <div className="text-sm">
          <p className="font-semibold">Indicador-zero violado</p>
          <p className="text-muted-foreground">{incidente.indicadorZero}</p>
        </div>
        <div className="grid gap-2 text-sm sm:grid-cols-2">
          <p><span className="font-semibold">Responsável nomeado:</span> {incidente.responsavel}</p>
          <p><span className="font-semibold">Aberto em:</span> {dataHoraBR(incidente.criadoEm)}</p>
        </div>
        <p className="text-sm text-muted-foreground">{semCodigosDoc(incidente.descricao)}</p>
        {aberto && incidente.bloqueiaPublicacao && (
          <p className="rounded-lg border border-warning/40 bg-amber-soft p-3 text-sm" role="note">
            Publicação de nova versão bloqueada até a correção deste incidente.
          </p>
        )}
        {aberto && (
          <Button onClick={onResolver} className="w-full sm:w-auto">
            Marcar como resolvido
          </Button>
        )}
      </div>
    </Card>
  );
}
