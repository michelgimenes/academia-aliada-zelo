"use client";

// Z-19 — Atendimento do contratante. Endereço exato e nome/telefone da profissional
// liberados SOMENTE após confirmação (aceite bilateral do acordo). K38 StateTimeline,
// declaração de conclusão a partir do início da janela (TXT.conclusaoNaoAtesta),
// cancelamento e não comparecimento. Contato visível até 30 dias após a sessão;
// ocultação em cancelamento anterior à data é silenciosa e a conversa vira só leitura.
import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  Card, CardTitle, Caption, Button, StatusPill, EmptyState, FixedNotice, StateTimeline,
  ConfirmDanger, Modal, toast,
  ScreenTitle,
} from "@/components/kit";
import { TXT, JANELAS, K } from "@/lib/constants";
import { useApp } from "@/lib/store";
import { dataBR, dataHoraBR, nowISO } from "@/lib/utils";
import type { AcordoEstado } from "@/lib/types";

export default function AtendimentoPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const db = useApp((s) => s.db);
  const update = useApp((s) => s.update);
  const [confConclusao, setConfConclusao] = React.useState(false);
  const [confNaoComp, setConfNaoComp] = React.useState(false);

  const acordo = db.acordos.find((a) => a.id === params?.id);
  const contratanteId = db.sessao?.userId ?? "";

  const pro = acordo ? db.profissionais.find((p) => p.id === acordo.profissionalId) : undefined;
  const imovel = acordo ? db.imoveis.find((i) => i.id === acordo.imovelId) : undefined;
  const conversa = acordo ? db.conversas.find((c) => c.solicitacaoId === acordo.solicitacaoId || c.acordoId === acordo.id) : undefined;
  const avaliacao = acordo ? db.avaliacoes.find((a) => a.acordoId === acordo.id && a.autorRole === "contratante") : undefined;

  // Cancelamento anterior à data: contato oculto silenciosamente + conversa somente leitura
  React.useEffect(() => {
    if (!acordo || !conversa) return;
    if (acordo.estado === "cancelado_antes" && !conversa.somenteLeitura) {
      update("conversas", conversa.id, { somenteLeitura: true });
    }
    // evento silencioso — sem toast, sem aviso na interface
  }, [acordo?.estado, conversa?.id, acordo, conversa, update]);

  // transição automática para em_execucao quando a janela começa
  const hoje = new Date().toISOString().slice(0, 10);
  const janelaIniciou = !!acordo && acordo.data <= hoje;
  React.useEffect(() => {
    if (acordo && janelaIniciou && acordo.estado === "confirmado") {
      update("acordos", acordo.id, { estado: "em_execucao" as AcordoEstado });
    }
  }, [janelaIniciou, acordo, update]);

  if (!acordo || (contratanteId && acordo.contratanteId !== contratanteId)) {
    return (
      <AppShell app="zelo">
        <ScreenTitle className="sr-only">Atendimento</ScreenTitle>
        <EmptyState titulo="Atendimento não encontrado" texto="Este atendimento não existe ou pertence a outra conta." acao={{ href: "/zelo/solicitacoes", label: "Voltar aos pedidos" }} />
      </AppShell>
    );
  }

  const janelaNome = (JANELAS.find((j) => j.id === acordo.janela)?.nome ?? acordo.janela).toLowerCase();
  const confirmado = !!acordo.aceiteProfissional && !!acordo.aceiteContratante;
  const canceladoAntes = acordo.estado === "cancelado_antes";
  const contatoLiberado = confirmado && !canceladoAntes;
  const concluido = acordo.estado === "concluido" || acordo.estado === "avaliado";
  const terminal = ["cancelado_antes", "cancelado_janela", "nao_comparecimento", "avaliado"].includes(acordo.estado);

  const declararConclusao = () => {
    if (!acordo) return;
    const por = [...new Set([...acordo.declaracaoConclusao.por, "contratante" as const])];
    const ambas = por.includes("profissional") && por.includes("contratante");
    update("acordos", acordo.id, {
      declaracaoConclusao: { por, momento: ambas ? nowISO() : acordo.declaracaoConclusao.momento },
      estado: (ambas ? "concluido" : acordo.estado === "confirmado" ? "em_execucao" : acordo.estado) as AcordoEstado,
    });
    setConfConclusao(false);
    toast.sucesso(ambas ? "Conclusão registrada por ambas as partes. O ciclo entra na avaliação cega." : "Sua declaração de conclusão foi registrada. A conclusão se completa quando a profissional declarar ou 24 horas após o fim da janela.");
  };

  const declararNaoComparecimento = () => {
    if (!acordo) return;
    update("acordos", acordo.id, {
      estado: "nao_comparecimento" as AcordoEstado,
      naoComparecimento: { declaradoPor: "contratante", momento: nowISO() },
    });
    setConfNaoComp(false);
    toast.info("Não comparecimento registrado. Aplica-se a política civil combinada no acordo; sem sanção de conta para nenhuma das partes.");
  };

  const eventos = [
    { rotulo: "Pedido enviado", quando: dataHoraBR(acordo.criadoEm) },
    { rotulo: "Acordo confirmado (aceite bilateral)", quando: acordo.aceiteContratante ? dataHoraBR(acordo.aceiteContratante.dataHora) : undefined },
    { rotulo: `Início da janela — ${dataBR(acordo.data)}, ${janelaNome}`, quando: janelaIniciou ? dataBR(acordo.data) : undefined },
    { rotulo: "Conclusão declarada", quando: concluido && acordo.declaracaoConclusao.momento ? dataHoraBR(acordo.declaracaoConclusao.momento) : undefined },
    { rotulo: "Avaliação", quando: avaliacao ? dataHoraBR(avaliacao.criadoEm) : undefined },
  ];

  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div className="mb-6">
            <ScreenTitle>Atendimento</ScreenTitle>
            <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">{dataBR(acordo.data)} · janela da {janelaNome} · duração estimada {acordo.duracaoEstimada} h</Caption>
          </div>
          <StatusPill estado={acordo.estado} />
        </div>

        <Card className="space-y-3" highlight="primary">
          <CardTitle>Ciclo do atendimento</CardTitle>
          <StateTimeline eventos={eventos} />
          <Caption>Cancelamento e não comparecimento aplicam a política civil combinada por vocês no acordo. A plataforma não cobra, não multa e não decide quem deve pagar.</Caption>
        </Card>

        <Card className="space-y-3">
          <CardTitle>Contato e local</CardTitle>
          {canceladoAntes ? (
            <FixedNotice>O atendimento foi cancelado antes da data. Os dados de contato não estão mais disponíveis nesta tela.</FixedNotice>
          ) : contatoLiberado ? (
            <>
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Endereço do imóvel</p>
                <p className="text-base font-semibold">{imovel?.enderecoCompleto ?? "—"}</p>
                <p className="text-sm text-muted-foreground">{imovel?.apelido}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Profissional</p>
                <p className="text-base font-semibold">{pro?.nomeCompleto ?? "—"}</p>
                <p className="text-base">{pro?.telefone ?? "—"}</p>
              </div>
              <Caption>O contato fica visível até 30 dias após a data da sessão. Nenhum dado seu é ocultado neste período; compartilhar telefone e combinar por canal externo não é infração.</Caption>
            </>
          ) : (
            <FixedNotice>
              O endereço exato e o contato da profissional ficam disponíveis após a confirmação do acordo (aceite registrado pelas duas partes).
            </FixedNotice>
          )}
        </Card>

        <Card className="space-y-2">
          <CardTitle>Documentos e conversa</CardTitle>
          <div className="grid gap-2 sm:grid-cols-2">
            <Link href={`/zelo/acordo/${acordo.id}`}><Button variant="secondary" className="w-full">Abrir acordo</Button></Link>
            {conversa && (
              <Link href={`/zelo/conversa/${conversa.id}`}><Button variant="secondary" className="w-full">{conversa.somenteLeitura ? "Conversa (somente leitura)" : "Abrir conversa"}</Button></Link>
            )}
            <Link href={`/zelo/atendimento/${acordo.id}/quitacao`}><Button variant="secondary" className="w-full">Quitação</Button></Link>
            <Link href={`/zelo/acordo/${acordo.id}/cancelamento`}><Button variant="outline" className="w-full">Cancelamento</Button></Link>
          </div>
          <FixedNotice>{TXT.acessoAcordo}</FixedNotice>
        </Card>

        {!terminal && (
          <Card className="space-y-3">
            <CardTitle>Conclusão e ocorrências</CardTitle>
            {concluido ? (
              <p className="text-sm text-success-texto">Atendimento concluído{avaliacao ? " e avaliado." : ". A avaliação cega fica disponível por 7 dias."}</p>
            ) : (
              <>
                <Button onClick={() => setConfConclusao(true)} disabled={!janelaIniciou}>
                  Declarar conclusão
                </Button>
                {!janelaIniciou && <Caption>A declaração de conclusão fica disponível a partir do início da janela contratada.</Caption>}
                <FixedNotice>{TXT.conclusaoNaoAtesta}</FixedNotice>
                <div className="border-t border-border pt-3">
                  <Button variant="outline" onClick={() => setConfNaoComp(true)}>Declarar não comparecimento</Button>
                  <Caption>Use quando a profissional não comparecer na janela combinada. Não contestado em 48 horas, o registro se encerra sem sanção de conta.</Caption>
                </div>
              </>
            )}
          </Card>
        )}

        {concluido && !avaliacao && (
          <Card className="space-y-2">
            <CardTitle>Avaliação cega</CardTitle>
            <p className="text-sm text-muted-foreground">Sua avaliação só se torna pública quando as duas partes avaliarem, ou após {K.avaliacaoCegaDias} dias.</p>
            <Link href={`/zelo/avaliar/${acordo.id}`}><Button>Avaliar profissional</Button></Link>
          </Card>
        )}

        {avaliacao && (
          <Card className="space-y-2">
            <CardTitle>Sua avaliação</CardTitle>
            <p className="text-sm">
              Registrada em {dataHoraBR(avaliacao.criadoEm)} · {avaliacao.publicadaEm ? `publicada em ${dataBR(avaliacao.publicadaEm)}` : "aguardando publicação cega (ambas avaliarem ou 7 dias)"}.
            </p>
          </Card>
        )}

        <Caption>
          Pedidos e acordos ficam no histórico; a conversa é eliminada {K.retencaoMensagensDias} dias após a conclusão ou o cancelamento. O acordo é guardado por 5 anos.
        </Caption>
      </div>

      <Modal
        open={confConclusao}
        onClose={() => setConfConclusao(false)}
        titulo="Declarar conclusão"
        actions={
          <>
            <Button onClick={declararConclusao}>Confirmar conclusão</Button>
            <Button variant="secondary" onClick={() => setConfConclusao(false)}>Voltar</Button>
          </>
        }
      >
        <p className="text-sm text-muted-foreground">{TXT.conclusaoNaoAtesta}</p>
      </Modal>

      <ConfirmDanger
        open={confNaoComp}
        onClose={() => setConfNaoComp(false)}
        onConfirm={declararNaoComparecimento}
        titulo="Declarar não comparecimento"
        texto="O atendimento é encerrado com o registro do não comparecimento. A política de cancelamento combinada no acordo é aplicada pelas próprias partes; a plataforma não cobra, não multa e não decide."
        botaoConfirmar="Declarar"
      />
    </AppShell>
  );
}
