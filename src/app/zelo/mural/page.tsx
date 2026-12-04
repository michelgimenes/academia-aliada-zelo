"use client";

// C-25 — Mural de Avisos do contratante. Avisos com alvo "todas" ou "contratantes",
// marcação de leitura individual (nada é apagado; avisos expirados ficam no histórico).
import * as React from "react";
import { AppShell } from "@/components/shell";
import { ScreenTitle, Card, CardTitle, Caption, Badge, Button , Skeleton } from "@/components/kit";
import { useApp, useContratanteAtual } from "@/lib/store";
import { dataBR } from "@/lib/utils";

export default function MuralPage() {
  const db = useApp((s) => s.db);
  const update = useApp((s) => s.update);
  const contratante = useContratanteAtual();

  if (!contratante)
    return (
      <AppShell app="zelo">
        <Skeleton className="mx-auto mt-10 h-64 w-full max-w-md" />
      </AppShell>
    );

  const avisos = db.mural
    .filter((m) => m.publicoAlvo === "todas" || m.publicoAlvo === "contratantes")
    .sort((a, b) => b.publicadoEm.localeCompare(a.publicadoEm));
  const naoLidos = avisos.filter((m) => !m.lidoPor.includes(contratante.id));

  const marcarLido = (id: string) => {
    const aviso = db.mural.find((m) => m.id === id);
    if (!aviso || aviso.lidoPor.includes(contratante.id)) return;
    update("mural", id, { lidoPor: [...aviso.lidoPor, contratante.id] });
  };

  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Mural de Avisos</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
            {naoLidos.length > 0 ? `${naoLidos.length} aviso${naoLidos.length > 1 ? "s" : ""} não lido${naoLidos.length > 1 ? "s" : ""}.` : "Todos os avisos lidos."}
          </Caption>
        </div>

        {avisos.length === 0 ? (
          <Card className="space-y-2">
            <p className="text-sm text-muted-foreground">Nenhum aviso publicado para contratantes até agora.</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {avisos.map((m) => {
              const lido = m.lidoPor.includes(contratante.id);
              return (
                <Card key={m.id} className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle>{m.titulo}</CardTitle>
                    {lido ? <Badge variant="inativo">Lido</Badge> : <Badge variant="pendente">Não lido</Badge>}
                  </div>
                  <p className="text-sm text-foreground/90">{m.texto}</p>
                  <Caption>Publicado em {dataBR(m.publicadoEm)} · válido até {dataBR(m.validade)}</Caption>
                  {!lido && <Button size="sm" variant="secondary" onClick={() => marcarLido(m.id)}>Marcar como lido</Button>}
                </Card>
              );
            })}
          </div>
        )}

        <Caption>O mural é canal único de avisos oficiais. Alterações de pesos, coeficientes ou regras são sempre precedidas de aviso prévio de 30 dias publicado aqui e por e-mail.</Caption>
      </div>
    </AppShell>
  );
}
