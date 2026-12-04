"use client";

// C-25 — Mural de Avisos (profissional). Comunicação unidirecional: ler e marcar
// como lido. Zero comentário, reação ou resposta. Título ≤80, texto ≤1500 sem
// formatação rica. Filtro por público-alvo: profissionais ou todas.
import * as React from "react";
import { AppShell } from "@/components/shell";
import { ScreenTitle, Card, CardTitle, Caption, Badge, Button, EmptyState, Segmented , Skeleton } from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { dataBR, hojeISO } from "@/lib/utils";

export default function MuralPage() {
  const db = useApp((s) => s.db);
  const update = useApp((s) => s.update);
  const profissional = useProfissionalAtual();
  const [filtro, setFiltro] = React.useState<"todas" | "profissionais">("todas");

  if (!profissional)
    return (
      <AppShell app="aliada">
        <Skeleton className="mx-auto mt-10 h-64 w-full max-w-md" />
      </AppShell>
    );

  // Rótulos das abas definem o conjunto: "Todos os avisos" exibe os dois públicos;
  // "Só para profissionais" exibe apenas publicoAlvo "profissionais" (C30).
  const avisos = db.mural
    .filter((m) => (filtro === "profissionais" ? m.publicoAlvo === "profissionais" : true))
    .filter((m) => m.publicoAlvo === "todas" || m.publicoAlvo === "profissionais")
    .sort((a, b) => b.publicadoEm.localeCompare(a.publicadoEm));
  // AD-19: contagem única de não lidos — só avisos com vigência vigente.
  const hojeISO2 = hojeISO();
  const avisosVigentes = avisos.filter((m) => m.validade >= hojeISO2);
  const naoLidos = avisosVigentes.filter((m) => !m.lidoPor.includes(profissional.id));

  const marcarLido = (id: string) => {
    const aviso = db.mural.find((m) => m.id === id);
    if (!aviso || aviso.lidoPor.includes(profissional.id)) return;
    update("mural", id, { lidoPor: [...aviso.lidoPor, profissional.id] });
  };

  return (
    <AppShell app="aliada">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Mural de Avisos</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
            {naoLidos.length > 0
              ? `${naoLidos.length} aviso${naoLidos.length > 1 ? "s" : ""} não lido${naoLidos.length > 1 ? "s" : ""}.`
              : "Todos os avisos lidos."}
          </Caption>
        </div>

        <Segmented
          value={filtro}
          onChange={setFiltro}
          options={[
            { value: "todas", label: "Todos os avisos" },
            { value: "profissionais", label: "Só para profissionais" },
          ]}
        />

        {avisos.length === 0 ? (
          <EmptyState titulo="Nenhum aviso publicado" texto="Avisos oficiais da plataforma aparecem aqui quando existirem." />
        ) : (
          <div className="space-y-3">
            {avisos.map((m) => {
              const lido = m.lidoPor.includes(profissional.id);
              const expirado = m.validade < hojeISO2;
              return (
                <Card key={m.id} className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle>{m.titulo}</CardTitle>
                    {lido ? <Badge variant="inativo">Lido</Badge> : expirado ? <Badge variant="inativo">Vigência encerrada</Badge> : <Badge variant="pendente">Não lido</Badge>}
                  </div>
                  <p className="whitespace-pre-line text-sm text-foreground/90">{m.texto}</p>
                  <Caption>Publicado em {dataBR(m.publicadoEm)} · válido até {dataBR(m.validade)}</Caption>
                  {!lido && !expirado && (
                    <Button size="sm" variant="secondary" onClick={() => marcarLido(m.id)}>Marcar como lido</Button>
                  )}
                </Card>
              );
            })}
          </div>
        )}

        <Caption>
          O mural é canal único de avisos oficiais: só leitura, sem comentário, reação ou resposta. Alterações de
          pesos, coeficientes ou critérios de nível são sempre precedidas de aviso prévio de 30 dias publicado aqui e
          enviado por e-mail às assinantes.
        </Caption>
      </div>
    </AppShell>
  );
}
