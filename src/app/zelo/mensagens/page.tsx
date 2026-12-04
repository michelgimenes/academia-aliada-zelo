"use client";

// C-24 — Minhas Mensagens do contratante ZELO: lista com estados Enviada /
// Em análise / Respondida e detalhe com protocolo em modal. "Enviada" só existe
// após gravação confirmada. Espelho da tela equivalente da ALIADA, com identidade
// ZELO e sessão de contratante.
import * as React from "react";
import Link from "next/link";
import { AppShell } from "@/components/shell";
import { ScreenTitle, Card, CardTitle, Caption, Button, StatusPill, Modal, EmptyState , Skeleton } from "@/components/kit";
import { K } from "@/lib/constants";
import { useApp, useContratanteAtual } from "@/lib/store";
import { dataHoraBR } from "@/lib/utils";
import type { FaleConoscoMsg } from "@/lib/types";

export default function MensagensPage() {
  const db = useApp((s) => s.db);
  const contratante = useContratanteAtual();
  const [detalhe, setDetalhe] = React.useState<FaleConoscoMsg | null>(null);

  if (!contratante)
    return (
      <AppShell app="zelo">
        <Skeleton className="mx-auto mt-10 h-64 w-full max-w-md" />
      </AppShell>
    );

  const minhas = db.faleConosco
    .filter((m) => m.userId === contratante.id)
    .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));

  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Minhas Mensagens</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
            Toda mensagem enviada gera protocolo único e fica visível aqui com a situação atual.
          </Caption>
        </div>

        {minhas.length === 0 ? (
          <EmptyState
            titulo="Nenhuma mensagem ainda"
            texto="As mensagens que você enviar pelo Fale Conosco aparecem aqui com protocolo e situação."
            acao={{ href: "/zelo/fale-conosco", label: "Abrir o Fale Conosco" }}
          />
        ) : (
          <div className="space-y-3">
            {minhas.map((m) => (
              <Card key={m.id} className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle>{m.assunto}</CardTitle>
                  <StatusPill estado={m.estado === "enviada" ? "enviada" : m.estado === "em_analise" ? "em_analise" : "concluido"} />
                </div>
                <p className="line-clamp-2 text-sm text-muted-foreground">{m.texto}</p>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Caption>Protocolo {m.protocolo} · {dataHoraBR(m.criadoEm)}</Caption>
                  <Button size="sm" variant="secondary" onClick={() => setDetalhe(m)}>Ver detalhe</Button>
                </div>
              </Card>
            ))}
          </div>
        )}

        <Modal
          open={detalhe !== null}
          onClose={() => setDetalhe(null)}
          titulo="Detalhe da mensagem"
          actions={
            <Button variant="secondary" onClick={() => setDetalhe(null)}>Fechar</Button>
          }
        >
          {detalhe && (
            <div className="space-y-3 text-sm">
              <p><span className="font-semibold">Assunto:</span> {detalhe.assunto}</p>
              <p><span className="font-semibold">Protocolo:</span> {detalhe.protocolo}</p>
              <p><span className="font-semibold">Enviada em:</span> {dataHoraBR(detalhe.criadoEm)}</p>
              <p><span className="font-semibold">Situação:</span>{" "}
                {detalhe.estado === "enviada" ? "Enviada" : detalhe.estado === "em_analise" ? "Em análise" : "Respondida"}
              </p>
              <div className="rounded-lg border border-border bg-surface p-3">{detalhe.texto}</div>
              {detalhe.anexos > 0 && <p>{detalhe.anexos} {detalhe.anexos === 1 ? "anexo" : "anexos"} registrados.</p>}
              {detalhe.resposta && (
                <div className="rounded-lg border border-border bg-surface p-3">
                  <p className="font-semibold">Resposta do atendimento</p>
                  <p className="mt-1 text-muted-foreground">{detalhe.resposta}</p>
                </div>
              )}
            </div>
          )}
        </Modal>

        <Caption>
          Prazos de resposta: Segurança até 24 horas; demais assuntos até {K.respostaGeralDias} dias úteis; direitos
          sobre dados até {K.respostaDireitosDias} dias.
        </Caption>
        <Link href="/zelo/fale-conosco" className="text-sm font-semibold text-primary-texto underline">
          Enviar nova mensagem
        </Link>
      </div>
    </AppShell>
  );
}
