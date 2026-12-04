"use client";

// Z-22 — Cancelamento do atendimento. Dois caminhos declarados: antes da data e
// após o início da janela. Política civil combinada pelas próprias partes: a
// plataforma não cobra, não multa e não decide. Cancelamento anterior à data oculta
// o contato silenciosamente (≤60 s) e a conversa passa a somente leitura.
import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  Card, CardTitle, Caption, Button, EmptyState, FixedNotice, Segmented, ConfirmDanger, toast,
  ScreenTitle,
} from "@/components/kit";
import { JANELAS, K } from "@/lib/constants";
import { useApp, useContratanteAtual } from "@/lib/store";
import { dataBR, nowISO } from "@/lib/utils";
import type { AcordoEstado, Role } from "@/lib/types";

export default function CancelamentoPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const db = useApp((s) => s.db);
  const update = useApp((s) => s.update);
  const contratante = useContratanteAtual();

  const acordo = db.acordos.find((a) => a.id === params?.id);
  const imovel = acordo ? db.imoveis.find((i) => i.id === acordo.imovelId) : undefined;
  const conversa = acordo ? db.conversas.find((c) => c.solicitacaoId === acordo.solicitacaoId || c.acordoId === acordo.id) : undefined;

  const [antesData, setAntesData] = React.useState(true);
  const [confirmar, setConfirmar] = React.useState(false);

  if (!acordo || (contratante && acordo.contratanteId !== contratante.id)) {
    return (
      <AppShell app="zelo">
        <ScreenTitle className="sr-only">Cancelamento</ScreenTitle>
        <EmptyState titulo="Acordo não encontrado" texto="Este acordo não existe ou pertence a outra conta." acao={{ href: "/zelo/solicitacoes", label: "Voltar aos pedidos" }} />
      </AppShell>
    );
  }

  const terminal = ["cancelado_antes", "cancelado_janela", "nao_comparecimento", "avaliado"].includes(acordo.estado);
  const canceladoAntes = acordo.estado === "cancelado_antes";
  const canceladoJanela = acordo.estado === "cancelado_janela";
  const hoje = new Date().toISOString().slice(0, 10);
  const janelaIniciou = acordo.data <= hoje;

  const cancelar = () => {
    const estadoNovo: AcordoEstado = antesData ? "cancelado_antes" : "cancelado_janela";
    update("acordos", acordo.id, {
      estado: estadoNovo,
      cancelamento: { por: "contratante" as Role, antesJanela: antesData, momento: nowISO() },
    });
    if (antesData && conversa && !conversa.somenteLeitura) {
      // Ocultação protetiva silenciosa: contato some da interface, conversa vira só leitura
      update("conversas", conversa.id, { somenteLeitura: true });
    }
    setConfirmar(false);
    toast.info(
      antesData
        ? "Cancelamento anterior à data registrado. Os dados de contato deixam de aparecer na tela do atendimento; a conversa passa a somente leitura. Nenhuma penalidade para ninguém."
        : "Cancelamento após o início da janela registrado. O contato permanece pelo prazo padrão de 30 dias."
    );
    router.push(`/zelo/atendimento/${acordo.id}`);
  };

  const janelaNome = (JANELAS.find((j) => j.id === acordo.janela)?.nome ?? acordo.janela).toLowerCase();

  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Cancelamento do atendimento</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">{dataBR(acordo.data)} · janela da {janelaNome} · {imovel?.apelido ?? "—"}</Caption>
        </div>

        {terminal ? (
          <Card className="space-y-2">
            <CardTitle>Estado terminal</CardTitle>
            {canceladoAntes && <p className="text-sm">Este atendimento já está cancelado antes da data da sessão. Os contatos não são mais exibidos e a conversa é somente leitura.</p>}
            {canceladoJanela && <p className="text-sm">Este atendimento já está cancelado após o início da janela. O contato permanece visível pelo prazo padrão.</p>}
            {!canceladoAntes && !canceladoJanela && <p className="text-sm">Este atendimento está encerrado em estado terminal; o cancelamento não é mais aplicável.</p>}
            <Caption>Cancelamento e não comparecimento não geram sanção de conta para nenhuma das partes.</Caption>
            <Link href={`/zelo/atendimento/${acordo.id}`}><Button variant="secondary">Voltar ao atendimento</Button></Link>
          </Card>
        ) : (
          <>
            <Card className="space-y-3">
              <CardTitle>Qual é a situação?</CardTitle>
              <Segmented
                value={antesData ? "antes" : "janela"}
                onChange={(v) => setAntesData(v === "antes" || !janelaIniciou)}
                options={[
                  { value: "antes", label: "Antes da data" },
                  { value: "janela", label: "Após início da janela" },
                ]}
              />
              {antesData ? (
                <Caption>Os dados de contato voltam a ser ocultados da interface em até 60 segundos, de forma silenciosa, e a conversa passa a somente leitura.</Caption>
              ) : (
                <Caption>O contato permanece visível pelo prazo padrão de 30 dias a partir da data da sessão.</Caption>
              )}
              {!janelaIniciou && (
                <Caption>A janela contratada começa em {dataBR(acordo.data)}; antes disso, apenas o cancelamento anterior à data é aplicável.</Caption>
              )}
            </Card>

            <Card className="space-y-2">
              <CardTitle>Política civil combinada</CardTitle>
              <FixedNotice>
                A política de cancelamento deste acordo foi escrita pelas próprias partes: “{acordo.clausula6Texto}”. A aplicação dela é civil e direta entre vocês.
              </FixedNotice>
              <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/90">
                <li>A plataforma não cobra multa nem taxa de cancelamento em nome de ninguém.</li>
                <li>A plataforma não decide quem deve pagar e não arbitra desacordos.</li>
                <li>Não existe sanção de conta, perda de nota ou redução de visibilidade por cancelamento.</li>
                <li>O registro interno do vínculo é preservado pelo prazo legal para eventual apuração de denúncia.</li>
              </ul>
            </Card>

            <Button variant="danger" onClick={() => setConfirmar(true)}>Registrar cancelamento</Button>

            <Caption>Ao cancelar antes da data, as demais solicitações abertas para o mesmo horário continuam independentes — nenhuma é cancelada automaticamente.</Caption>
          </>
        )}

        <ConfirmDanger
          open={confirmar}
          onClose={() => setConfirmar(false)}
          onConfirm={cancelar}
          titulo="Registrar cancelamento"
          texto={
            antesData
              ? `Cancelar o atendimento de ${dataBR(acordo.data)} antes da data? O contato com a profissional é ocultado silenciosamente e a conversa se torna somente leitura.`
              : `Cancelar o atendimento após o início da janela de ${dataBR(acordo.data)}? O contato permanece visível pelo prazo padrão.`
          }
          botaoConfirmar="Cancelar atendimento"
        />
        <Caption>Prazos do ciclo após o cancelamento: avaliação cega de {K.avaliacaoCegaDias} dias não se aplica (estado terminal); conversa eliminada em {K.retencaoMensagensDias} dias; acordo guardado por 5 anos.</Caption>
      </div>
    </AppShell>
  );
}
