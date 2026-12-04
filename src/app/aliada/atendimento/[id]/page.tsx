"use client";

// A-12 — Atendimento (detalhe do acordo no dia a dia):
// StatusPill + StateTimeline (SÓ eventos de ciclo — nunca hora de entrada/saída) + escopo com quantidades
// + contato liberado apenas com acordo confirmado + "Declarar conclusão" (a partir do início da janela,
// com TXT.conclusaoNaoAtesta antes de confirmar) + painel de quitação + cancelamento (modal interno)
// + não comparecimento + links para lista privada e compartilhar chegada.

import * as React from "react";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  Button, Caption, Card, CardTitle, EmptyState, FixedNotice, ListRow, Modal, StateTimeline, StatusPill, toast,
  ScreenTitle,
} from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { TXT } from "@/lib/constants";
import { brl, dataBR, dataHoraBR, nowISO } from "@/lib/utils";
import { escopoLinhas, nomeJanela, ROTULOS_PRIORIDADE } from "@/components/aliada-blocos";
import { ChevronRight } from "lucide-react";

export default function AtendimentoPage() {
  // Corpo só após a hidratação — evita 404 em carregamento direto.
  return (
    <AppShell app="aliada">
        <ScreenTitle>Atendimento</ScreenTitle>
<Caption className="mt-1.5 mb-6">Checklist, conversa e quitação do serviço em uma tela só.</Caption>
      <AtendimentoInner />
    </AppShell>
  );
}

function AtendimentoInner() {
  const { id } = useParams<{ id: string }>();
  const db = useApp((s) => s.db);
  const update = useApp((s) => s.update);
  const me = useProfissionalAtual();

  const acordo = db.acordos.find((a) => a.id === id && a.profissionalId === me?.id);
  if (!me || !acordo) notFound();

  const contratante = db.contratantes.find((c) => c.id === acordo.contratanteId);
  const imovel = db.imoveis.find((i) => i.id === acordo.imovelId);
  const pagamento = db.pagamentos.find((p) => p.acordoId === acordo.id);

  const [conclusaoAberta, setConclusaoAberta] = React.useState(false);
  const [cancelamentoAberto, setCancelamentoAberto] = React.useState(false);

  // A declaração de conclusão é possível a partir do início da janela contratada.
  const hojeISO = new Date().toISOString().slice(0, 10);
  const dentroDaJanela = hojeISO >= acordo.data;
  const podeDeclararConclusao = dentroDaJanela && ["confirmado", "em_execucao"].includes(acordo.estado);
  const terminais = ["concluido", "avaliado", "cancelado_antes", "cancelado_janela", "nao_comparecimento"];
  const terminal = terminais.includes(acordo.estado);
  const contatoLiberado = !["cancelado_antes"].includes(acordo.estado);

  const eventos = [
    { rotulo: "Acordo confirmado pelo aceite bilateral", quando: dataHoraBR(acordo.criadoEm) },
    ...(acordo.declaracaoConclusao.momento
      ? [{ rotulo: `Conclusão declarada por ${acordo.declaracaoConclusao.por.join(" e ") || "as partes"}`, quando: dataHoraBR(acordo.declaracaoConclusao.momento) }]
      : terminal && ["concluido", "avaliado"].includes(acordo.estado)
        ? [{ rotulo: "Conclusão automática 24 horas após o fim da janela", quando: undefined }]
        : []),
    ...(acordo.cancelamento
      ? [{ rotulo: `Cancelamento por ${acordo.cancelamento.por === "profissional" ? "profissional" : "contratante"} (${acordo.cancelamento.antesJanela ? "antes da janela" : "após início da janela"})`, quando: dataHoraBR(acordo.cancelamento.momento) }]
      : []),
    ...(acordo.naoComparecimento
      ? [{ rotulo: "Não comparecimento declarado", quando: dataHoraBR(acordo.naoComparecimento.momento) }]
      : []),
  ];

  const declararConclusao = () => {
    const por = Array.from(new Set([...acordo.declaracaoConclusao.por, "profissional"]));
    update("acordos", acordo.id, {
      declaracaoConclusao: { por, momento: nowISO() },
      estado: "concluido",
    });
    setConclusaoAberta(false);
    toast.sucesso("Conclusão declarada. O ciclo pós-serviço começa a contar a partir desta declaração.");
  };

  const agora = new Date();
  const antesDaJanela = agora.toISOString().slice(0, 10) < acordo.data;

  return (
    <div className="space-y-4">
        <Card highlight="primary" className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <CardTitle>Atendimento — {imovel?.apelido ?? "Imóvel"}</CardTitle>
              <Caption>Cliente ZELO · {contratante?.nomeExibicao ?? "Contratante"}</Caption>
            </div>
            <StatusPill estado={acordo.estado} />
          </div>
          <p className="text-sm">
            {dataBR(acordo.data)} · janela da {nomeJanela(acordo.janela).toLowerCase()} · duração estimada {acordo.duracaoEstimada} h (estimativa, não registro de tempo)
          </p>
          <p className="text-sm font-semibold">Faixa combinada: {brl(acordo.valorTotalMin)} a {brl(acordo.valorTotalMax)} · {acordo.meioPagamento}</p>
        </Card>

        <Card className="space-y-3">
          <CardTitle>Linha do tempo do ciclo</CardTitle>
          <StateTimeline eventos={eventos} />
          <Caption>A linha do tempo registra apenas eventos de ciclo — confirmação, conclusão e cancelamento. Não existe registro de horário de entrada ou saída, cronômetro ou medição de tempo por tarefa.</Caption>
        </Card>

        <Card className="space-y-2">
          <CardTitle>Escopo combinado</CardTitle>
          <ul className="space-y-1 text-sm">
            {escopoLinhas(acordo.escopo).map((l) => <li key={l}>• {l}</li>)}
          </ul>
          {Object.keys(acordo.prioridades).length > 0 && (
            <div className="text-sm text-muted-foreground">
              {Object.entries(acordo.prioridades).map(([k, v]) => `${ROTULOS_PRIORIDADE[k] ?? k}: ${v === "prioritario" ? "prioritário" : "secundário"}`).join(" · ")}
            </div>
          )}
          <ListRow href={`/aliada/checklist-acordo/${acordo.id}`}>
            <span className="text-sm font-semibold">Abrir lista privada de tarefas</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
          </ListRow>
        </Card>

        <Card className="space-y-2">
          <CardTitle>Contato da contraparte</CardTitle>
          {contatoLiberado ? (
            <ul className="space-y-1 text-sm">
              <li>Nome completo: {contratante?.nomeCompleto ?? "—"}</li>
              <li>Telefone: {contratante?.telefone ?? "—"}</li>
            </ul>
          ) : (
            <FixedNotice tone="warning">
              Em cancelamento anterior à data da sessão, nome completo e telefone voltam a ser ocultados. Apenas o nome de exibição permanece: {contratante?.nomeExibicao ?? "—"}.
            </FixedNotice>
          )}
          <Caption>Visibilidade de nome completo e telefone: 30 dias a partir da data da sessão, com ocultação antecipada em cancelamento anterior.</Caption>
          <ListRow href={`/aliada/compartilhar-chegada/${acordo.id}`}>
            <span className="text-sm font-semibold">Compartilhar chegada</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
          </ListRow>
        </Card>

        <Card className="space-y-3">
          <CardTitle>Conclusão do atendimento</CardTitle>
          <FixedNotice>{TXT.conclusaoNaoAtesta}</FixedNotice>
          {acordo.declaracaoConclusao.por.length === 0 ? (
            podeDeclararConclusao ? (
              <Button className="w-full" onClick={() => setConclusaoAberta(true)}>Declarar conclusão</Button>
            ) : (
              <Caption>A declaração de conclusão fica disponível a partir do início da janela contratada em {dataBR(acordo.data)}.</Caption>
            )
          ) : (
            <p className="text-sm">
              Declaração registrada por {acordo.declaracaoConclusao.por.join(" e ")} em {dataHoraBR(acordo.declaracaoConclusao.momento)}.
            </p>
          )}
          <Caption>Não usar a declaração não prejudica ninguém: sem declaração bilateral, o atendimento é concluído automaticamente 24 horas após o fim da janela, com os mesmos efeitos e sem penalidade.</Caption>
        </Card>

        <Card className="space-y-3">
          <CardTitle>Quitação declaratória</CardTitle>
          {pagamento ? (
            <>
              <div className="flex items-center gap-2">
                <StatusPill estado={pagamento.estado} />
                <span className="text-sm text-muted-foreground">Faixa: {brl(pagamento.valorMin)} a {brl(pagamento.valorMax)}</span>
              </div>
              <ListRow href={`/aliada/acordo/${acordo.id}/quitacao`}>
                <span className="text-sm font-semibold">Abrir painel de quitação</span>
                <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
              </ListRow>
            </>
          ) : (
            <EmptyState titulo="Sem registro de pagamento" texto="O registro declaratório aparece aqui quando o acordo tiver quitação associada." />
          )}
        </Card>

        {!terminal && (
          <section aria-label="Outras ações do atendimento" className="grid gap-2">
            <Button variant="secondary" className="w-full" onClick={() => setCancelamentoAberto(true)}>Cancelar acordo</Button>
            <ListRow href={`/aliada/acordo/${acordo.id}/nao-comparecimento`}>
              <span className="text-sm font-semibold">Registrar não comparecimento</span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
            </ListRow>
            <ListRow href={`/aliada/acordo/${acordo.id}`}>
              <span className="text-sm font-semibold">Abrir acordo digital completo</span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
            </ListRow>
          </section>
        )}

        <Modal
          open={conclusaoAberta}
          onClose={() => setConclusaoAberta(false)}
          titulo="Declarar conclusão"
          actions={
            <>
              <Button variant="secondary" onClick={() => setConclusaoAberta(false)}>Voltar</Button>
              <Button onClick={declararConclusao}>Confirmar conclusão</Button>
            </>
          }
        >
          <p className="text-sm text-muted-foreground">{TXT.conclusaoNaoAtesta}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Quando ambas as partes declaram, o atendimento é concluído no instante da segunda declaração. Os relógios de avaliação cega (7 dias), retenção da conversa (90 dias) e guarda do acordo (5 anos) partem da conclusão.
          </p>
        </Modal>

        <Modal
          open={cancelamentoAberto}
          onClose={() => setCancelamentoAberto(false)}
          titulo="Cancelar acordo"
          actions={
            <>
              <Button variant="secondary" onClick={() => setCancelamentoAberto(false)}>Manter acordo</Button>
              <Button
                variant="danger"
                onClick={() => {
                  update("acordos", acordo.id, {
                    estado: antesDaJanela ? "cancelado_antes" : "cancelado_janela",
                    cancelamento: { por: "profissional", antesJanela: antesDaJanela, momento: nowISO() },
                  });
                  setCancelamentoAberto(false);
                  toast.sucesso("Cancelamento registrado conforme a política escrita na cláusula 6.");
                }}
              >
                Confirmar cancelamento
              </Button>
            </>
          }
        >
          <p className="text-sm text-muted-foreground">
            {antesDaJanela
              ? "Cancelamento antes da data da sessão: o contato da contraparte é ocultado em até 60 segundos."
              : "Cancelamento registrado depois do início da janela: o contato permanece pelo prazo padrão."}
          </p>
        </Modal>
    </div>
  );
}
