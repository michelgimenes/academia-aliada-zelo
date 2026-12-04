"use client";

// A-14 — Divergência declaratória (K60 DivergenceComposer):
// aviso após 48 h (texto), prazo de composição de 5 dias, registro opcional de desfecho.
// Zero chamado de pendência, zero bloqueio, zero decisão de mérito.

import * as React from "react";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  Button, Caption, Card, CardTitle, Field, FixedNotice, StatusPill, Textarea, toast,
  ScreenTitle,
} from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { K } from "@/lib/constants";
import { dataHoraBR, nowISO } from "@/lib/utils";

export default function DivergenciaPage() {
  // Corpo só após a hidratação — evita 404 em carregamento direto.
  return (
    <AppShell app="aliada">
        <ScreenTitle>Divergência declaratória</ScreenTitle>
<Caption className="mt-1.5 mb-6">Registro declaratório de divergência de pagamento, com prazos e desfecho.</Caption>
      <DivergenciaInner />
    </AppShell>
  );
}

function DivergenciaInner() {
  const { id } = useParams<{ id: string }>();
  const db = useApp((s) => s.db);
  const update = useApp((s) => s.update);
  const me = useProfissionalAtual();

  const acordo = db.acordos.find((a) => a.id === id && a.profissionalId === me?.id);
  if (!me || !acordo) notFound();

  const pagamento = db.pagamentos.find((p) => p.acordoId === acordo.id);
  if (!pagamento) notFound();

  const [desfecho, setDesfecho] = React.useState(pagamento.desfechoDivergencia ?? "");

  const divergenciaAberta = pagamento.estado === "divergencia";
  const registro = pagamento.aviso48h ? new Date(pagamento.aviso48h) : null;
  const prazoFim = registro ? new Date(registro.getTime() + K.divergenciaComposicaoDias * 24 * 60 * 60 * 1000) : null;

  const registrarDivergencia = () => {
    update("pagamentos", pagamento.id, { estado: "divergencia", aviso48h: nowISO() });
    toast.sucesso("Divergência declaratória registrada. Ambas as partes recebem orientação de composição direta.");
  };

  const salvarDesfecho = () => {
    update("pagamentos", pagamento.id, { desfechoDivergencia: desfecho.trim(), estado: "confirmado_ambos" });
    toast.sucesso("Desfecho registrado no painel declaratório.");
  };

  return (
    <div className="space-y-4">
        <Card className="space-y-2">
          <CardTitle>Divergência declaratória de pagamento</CardTitle>
          <StatusPill estado={pagamento.estado} />
          <Caption>
            Ocorre quando o contratante declara pagamento realizado e a profissional declara não confirmar. A composição é direta entre as partes.
          </Caption>
        </Card>

        {!divergenciaAberta ? (
          <Card className="space-y-3">
            <CardTitle>Estado atual do registro</CardTitle>
            {pagamento.estado === "realizado_contratante" ? (
              <>
                <p className="text-sm text-muted-foreground">
                  O contratante marcou o pagamento como realizado e você ainda não declarou confirmação. Se você não confirma o recebimento, registre a divergência declaratória para comunicar as duas partes.
                </p>
                <Button className="w-full" onClick={registrarDivergencia}>Registrar divergência declaratória</Button>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                Estado atual: {pagamento.estado === "confirmado_ambos" ? "confirmado por ambos — estado terminal." : "aguardando declarações. A divergência só existe quando uma parte afirma ter pago e a outra nega."}
              </p>
            )}
          </Card>
        ) : (
          <>
            <Card className="space-y-3">
              <CardTitle>Prazos desta composição</CardTitle>
              <p className="text-sm">
                Registrada em {registro ? dataHoraBR(registro.toISOString()) : "—"}
              </p>
              <FixedNotice tone="warning">
                Se a divergência permanecer depois de 48 horas, ambas as partes recebem aviso com orientação de composição direta.
              </FixedNotice>
              <p className="text-sm">
                Prazo de composição: {K.divergenciaComposicaoDias} dias a partir do registro {prazoFim ? `(até ${dataHoraBR(prazoFim.toISOString())})` : ""}.
              </p>
              <Caption>O registro da divergência é transitório, serve apenas à comunicação entre as partes e é eliminado após o prazo de composição, salvo denúncia formal registrada.</Caption>
            </Card>

            <Card className="space-y-3">
              <CardTitle>Desfecho (opcional)</CardTitle>
              {pagamento.desfechoDivergencia ? (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Desfecho registrado: {pagamento.desfechoDivergencia}</p>
                  <Field label="Atualizar o registro do desfecho">
                    <Textarea value={desfecho} onChange={(e) => setDesfecho(e.target.value)} />
                  </Field>
                  <Button className="w-full" onClick={salvarDesfecho} disabled={!desfecho.trim()}>Atualizar desfecho</Button>
                </div>
              ) : (
                <div className="space-y-3">
                  <Field label="Registrar o desfecho, se quiserem" help="Campo opcional. Registrem o combinado entre vocês; a plataforma não decide o conteúdo.">
                    <Textarea value={desfecho} onChange={(e) => setDesfecho(e.target.value)} />
                  </Field>
                  <Button className="w-full" onClick={salvarDesfecho} disabled={!desfecho.trim()}>Registrar desfecho</Button>
                </div>
              )}
            </Card>
          </>
        )}

        <Card className="space-y-2">
          <CardTitle>O que a plataforma faz e nunca faz</CardTitle>
          <ul className="space-y-1 text-sm text-muted-foreground">
            <li>• Comunica a divergência às duas partes e oferece texto de orientação para composição direta.</li>
            <li>• Não abre chamado de pendência de pagamento.</li>
            <li>• Não bloqueia, não restringe e não suspende conta de nenhuma parte.</li>
            <li>• Não audita comprovante, não confere valor e não decide quem tem razão.</li>
            <li>• Não cobra em nome da profissional e não restringe novas solicitações.</li>
          </ul>
          <Link href={`/aliada/acordo/${acordo.id}/quitacao`} className="text-sm font-semibold text-primary-texto underline">
            Voltar ao painel de quitação
          </Link>
        </Card>
    </div>
  );
}
