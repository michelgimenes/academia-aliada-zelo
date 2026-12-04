"use client";

// C-27 — Preferências de notificação + lista de notificações recebidas.
// Marcar como lidas não apaga nada; os avisos factuais ficam disponíveis na lista.
import * as React from "react";
import { AppShell } from "@/components/shell";
import { ScreenTitle, Card, CardTitle, Caption, Button, ToggleDeclaracao, toast , Skeleton } from "@/components/kit";
import { useApp, useContratanteAtual } from "@/lib/store";
import { dataHoraBR } from "@/lib/utils";

const EVENTOS = [
  { id: "solicitacao_recebida", nome: "Respostas às suas solicitações" },
  { id: "acordo_confirmado", nome: "Confirmação de acordos" },
  { id: "lembrete_sessao", nome: "Lembretes de sessão próxima" },
  { id: "mural", nome: "Avisos do mural" },
];

export default function NotificacoesPage() {
  const db = useApp((s) => s.db);
  const update = useApp((s) => s.update);
  const contratante = useContratanteAtual();

  // A preferência persiste no registro do usuário; o tipo Contratante não lista o campo,
  // então o acesso é feito por extensão local para manter types.ts intacto.
  type ComPrefs = NonNullable<typeof contratante> & { notificacoesPrefs?: Record<string, { push: boolean; email: boolean }> };

  if (!contratante)
    return (
      <AppShell app="zelo">
        <Skeleton className="mx-auto mt-10 h-64 w-full max-w-md" />
      </AppShell>
    );

  const prefs = (contratante as ComPrefs).notificacoesPrefs ?? {};
  const minhas = db.notificacoes.filter((n) => n.userId === contratante.id).sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));
  const naoLidas = minhas.filter((n) => !n.lida).length;

  const setPref = (evento: string, canal: "push" | "email", v: boolean) => {
    const atual = prefs[evento] ?? { push: true, email: true };
    update("contratantes", contratante.id, {
      notificacoesPrefs: { ...prefs, [evento]: { ...atual, [canal]: v } },
    });
    update("users", contratante.id, {
      notificacoesPrefs: { ...prefs, [evento]: { ...atual, [canal]: v } },
    });
  };

  const marcarTodas = () => {
    for (const n of minhas) if (!n.lida) update("notificacoes", n.id, { lida: true });
    toast.info("Notificações marcadas como lidas.");
  };

  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Preferências de notificação</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
            {naoLidas === 1 ? "1 notificação não lida." : naoLidas > 1 ? `${naoLidas} notificações não lidas.` : "Tudo lido por aqui."}
          </Caption>
        </div>

        <Card className="space-y-3">
          <CardTitle>Canais por evento</CardTitle>
          {EVENTOS.map((ev) => {
            const p = prefs[ev.id] ?? { push: true, email: true };
            return (
              <div key={ev.id} className="rounded-lg border border-border bg-surface p-3">
                <p className="text-sm font-semibold">{ev.nome}</p>
                <div className="mt-2 space-y-2">
                  <ToggleDeclaracao checked={p.push} onChange={(v) => setPref(ev.id, "push", v)} titulo="Notificação no aparelho (push)" />
                  <ToggleDeclaracao checked={p.email} onChange={(v) => setPref(ev.id, "email", v)} titulo="E-mail" />
                </div>
              </div>
            );
          })}
          <Caption>Desligar canais nunca remove avisos de segurança nem altera prazos — apenas interrompe o envio por aquele canal.</Caption>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <CardTitle>Recebidas</CardTitle>
            {naoLidas > 0 && <Button size="sm" variant="secondary" onClick={marcarTodas}>Marcar todas como lidas</Button>}
          </div>
          {minhas.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhuma notificação até agora.</p>
          ) : (
            <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
              {minhas.map((n) => (
                <div key={n.id} className={n.lida ? "rounded-lg border border-border bg-surface p-3 opacity-80" : "rounded-lg border border-primary/40 bg-primary-soft/40 p-3"}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold">{n.titulo}</p>
                    <span className="text-xs text-muted-foreground">{dataHoraBR(n.criadoEm)}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{n.texto}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </AppShell>
  );
}
