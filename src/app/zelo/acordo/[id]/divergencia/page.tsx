"use client";

// Z-21 — Divergência declaratória de pagamento (K60). Aviso após 48 h de divergência
// mantida, prazo de composição de 5 dias para desfecho opcional. Zero restrição de
// novas solicitações por inadimplência alegada; a plataforma não decide e não cobra.
import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AppShell } from "@/components/shell";
import { ScreenTitle, Card, CardTitle, Caption, Button, EmptyState, FixedNotice, toast } from "@/components/kit";
import { K } from "@/lib/constants";
import { useApp, useContratanteAtual } from "@/lib/store";
import { dataHoraBR } from "@/lib/utils";
import { DivergenceComposer } from "@/app/zelo/_components/kit-extra";

export default function DivergenciaPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const db = useApp((s) => s.db);
  const update = useApp((s) => s.update);
  const contratante = useContratanteAtual();

  const acordo = db.acordos.find((a) => a.id === params?.id);
  const pagamento = acordo ? db.pagamentos.find((p) => p.acordoId === acordo.id) : undefined;

  const [desfecho, setDesfecho] = React.useState("");

  React.useEffect(() => {
    if (pagamento?.desfechoDivergencia) setDesfecho(pagamento.desfechoDivergencia);
    // carrega o desfecho registrado, se existir
  }, [params?.id, pagamento?.desfechoDivergencia]);

  if (!acordo || !pagamento || (contratante && acordo.contratanteId !== contratante.id)) {
    return (
      <AppShell app="zelo">
        <EmptyState titulo="Divergência indisponível" texto="Não há pagamento declaratório vinculado a este acordo." acao={{ href: "/zelo/solicitacoes", label: "Voltar aos pedidos" }} />
      </AppShell>
    );
  }

  const divergenciaAberta = pagamento.estado === "divergencia";

  const registrar = () => {
    update("pagamentos", pagamento.id, { estado: "divergencia" });
    toast.info("Divergência declaratória registrada e comunicada às partes. O registro é transitório e serve apenas à comunicação entre vocês.");
  };

  const salvarDesfecho = () => {
    update("pagamentos", pagamento.id, { desfechoDivergencia: desfecho.trim() });
    toast.sucesso("Desfecho registrado para comunicação entre as partes. O registro é eliminado após o prazo de composição, salvo denúncia formal.");
  };

  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Divergência declaratória</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">Estado declaratório do pagamento — não há verificação bancária nem conferência de comprovante.</Caption>
        </div>

        <FixedNotice>
          A divergência é o estado em que uma parte afirma ter pago (ou recebido) e a outra nega. Ela é registrada aqui, comunicada às duas partes e mantida apenas pelo prazo de composição de {K.divergenciaComposicaoDias} dias.
        </FixedNotice>

        <DivergenceComposer
          pagamento={pagamento}
          desfecho={desfecho}
          onDesfecho={setDesfecho}
          onRegistrarDivergencia={registrar}
        />

        {divergenciaAberta && (
          <Card className="space-y-3">
            <CardTitle>Registro do desfecho (opcional)</CardTitle>
            <Button onClick={salvarDesfecho} disabled={!desfecho.trim()}>Salvar registro do desfecho</Button>
            <Caption>Registrado em {dataHoraBR(pagamento.criadoEm)} · estado atual: divergência declaratória.</Caption>
          </Card>
        )}

        <Card className="space-y-2">
          <CardTitle>Nenhuma restrição por inadimplência</CardTitle>
          <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/90">
            <li>Nova solicitação nunca é bloqueada por inadimplência declarada.</li>
            <li>Não existe equivalente punitivo para a profissional.</li>
            <li>O registro é transitório e eliminado após o prazo de composição, salvo denúncia formal registrada.</li>
          </ul>
          <div className="flex flex-wrap gap-2 pt-2">
            <Link href={`/zelo/atendimento/${acordo.id}/quitacao`}><Button variant="secondary">Voltar à quitação</Button></Link>
            <Link href={`/zelo/acordo/${acordo.id}`}><Button variant="tertiary">Abrir acordo</Button></Link>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
