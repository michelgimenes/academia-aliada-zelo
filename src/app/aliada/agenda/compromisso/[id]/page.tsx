"use client";

// A-23 — Compromisso próprio: rótulo permanente "Cliente próprio — fora do ZELO",
// ContextSessionHeader + TXT.clienteProprio na primeira abertura (chave por compromisso),
// estados (agendado/em execução/concluído/cancelado/não compareceu) + marcar conclusão,
// link para lista privada, compartilhar chegada com endereço privado,
// endereço referenciado da ficha do cliente.

import * as React from "react";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  Button, Caption, Card, CardTitle, ContextSessionHeader, EmptyState, FixedNotice, ListRow,
  Modal, StateTimeline, StatusPill, toast,
  ScreenTitle,
} from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { TXT } from "@/lib/constants";
import type { CompromissoProprio } from "@/lib/types";
import { brl, dataBR, ehHoje } from "@/lib/utils";
import { escopoLinhas, nomeJanela, pillEstadoCompromisso } from "@/components/aliada-blocos";
import { ChevronRight } from "lucide-react";

type EstadoCompromisso = CompromissoProprio["estado"];

const NOME_ESTADO: Record<EstadoCompromisso, string> = {
  agendado: "Agendado",
  em_execucao: "Em execução",
  concluido: "Concluído",
  cancelado: "Cancelado",
  nao_compareceu: "Não compareceu",
};

export default function CompromissoProprioPage() {
  // Corpo só após a hidratação — evita 404 em carregamento direto.
  return (
    <AppShell app="aliada">
        <ScreenTitle>Compromisso próprio</ScreenTitle>
<Caption className="mt-1.5 mb-6">Cliente, horário, lista e notas do compromisso próprio.</Caption>
      <CompromissoProprioInner />
    </AppShell>
  );
}

function CompromissoProprioInner() {
  const { id } = useParams<{ id: string }>();
  const db = useApp((s) => s.db);
  const update = useApp((s) => s.update);
  const me = useProfissionalAtual();

  const compromisso = db.compromissos.find((c) => c.id === id && c.profissionalId === me?.id);
  if (!me || !compromisso) notFound();

  const cliente = db.carteira.find((c) => c.id === compromisso.clienteId);
  const checklist = db.checklistPrivado.find((c) => c.compromissoId === compromisso.id);

  const [primeiraAbertura, setPrimeiraAbertura] = React.useState(false);
  const [conclusaoAberta, setConclusaoAberta] = React.useState(false);

  React.useEffect(() => {
    const chave = `aliada_clienteProprio_${compromisso.id}`;
    if (localStorage.getItem(chave) !== "visto") {
      setPrimeiraAbertura(true);
      localStorage.setItem(chave, "visto");
    }
  }, [compromisso.id]);

  const marcarEstado = (novo: EstadoCompromisso) => {
    update("compromissos", compromisso.id, { estado: novo });
  };

  const eventos = [
    { rotulo: "Sessão registrada na agenda", quando: dataBR(compromisso.criadoEm) },
    ...(compromisso.estado !== "agendado"
      ? [{ rotulo: `Estado atual: ${NOME_ESTADO[compromisso.estado]}`, quando: undefined }]
      : []),
  ];

  const terminal = ["concluido", "cancelado", "nao_compareceu"].includes(compromisso.estado);

  return (
    <>
      <ContextSessionHeader
        origem="Cliente próprio — fora do ZELO"
        cliente={cliente?.nomeCompleto ?? "Cliente próprio"}
        imovel={cliente ? `Ficha privada · ${cliente.bairro}` : "Ficha privada"}
      />

      <div className="space-y-4">
        {primeiraAbertura && (
          <FixedNotice tone="warning">{TXT.clienteProprio}</FixedNotice>
        )}

        <Card highlight="primary" className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <CardTitle>Sessão privada externa</CardTitle>
            <StatusPill estado={pillEstadoCompromisso(compromisso.estado)} />
          </div>
          <p className="text-sm">
            <span className="font-semibold text-primary-texto">{ehHoje(compromisso.data) ? "Hoje · " : ""}</span>
            {dataBR(compromisso.data)} · janela da {nomeJanela(compromisso.janela).toLowerCase()} a partir das {compromisso.inicioPreferida} · duração estimada {compromisso.duracaoEstimada} h
          </p>
          <p className="text-sm font-semibold">Faixa combinada: {brl(compromisso.valorMin)} a {brl(compromisso.valorMax)} · {compromisso.meioPagamento}</p>
          <Caption>Conclusão automática 24 horas após o fim da janela, sem avaliação e sem contador público.</Caption>
        </Card>

        <Card className="space-y-2">
          <CardTitle>Endereço da sessão</CardTitle>
          <p className="text-sm">{cliente?.endereco ?? "—"}</p>
          <Caption>Endereço referenciado da ficha privada do cliente, na carteira. A sessão não o duplica.</Caption>
          {cliente?.telefone && <p className="text-sm text-muted-foreground">Telefone da ficha: {cliente.telefone}</p>}
        </Card>

        <Card className="space-y-2">
          <CardTitle>Escopo combinado</CardTitle>
          <ul className="space-y-1 text-sm">
            {escopoLinhas(compromisso.escopo).map((l) => <li key={l}>• {l}</li>)}
          </ul>
          {compromisso.observacoes && <p className="text-sm text-muted-foreground">Observações: {compromisso.observacoes}</p>}
        </Card>

        <Card className="space-y-3">
          <CardTitle>Estado da sessão</CardTitle>
          <StateTimeline eventos={eventos} />
          {compromisso.estado === "agendado" && (
            <Button variant="secondary" className="w-full" onClick={() => { marcarEstado("em_execucao"); toast.sucesso("Sessão marcada como em execução."); }}>
              Marcar em execução
            </Button>
          )}
          {["agendado", "em_execucao"].includes(compromisso.estado) && (
            <>
              <Button className="w-full" onClick={() => setConclusaoAberta(true)}>Marcar conclusão</Button>
              <Button variant="ghost" className="w-full" onClick={() => { marcarEstado("cancelado"); toast.sucesso("Cancelamento registrado para o seu histórico. Não gera pendência na plataforma."); }}>
                Registrar cancelamento
              </Button>
              <Button variant="ghost" className="w-full" onClick={() => { marcarEstado("nao_compareceu"); toast.sucesso("Não comparecimento registrado para o seu histórico."); }}>
                Registrar não comparecimento do cliente
              </Button>
            </>
          )}
          {terminal && <Caption>Estado terminal. Sem efeito de reputação: esta sessão não gera avaliação nem contador público.</Caption>}
        </Card>

        <section aria-label="Ações da sessão" className="grid gap-2">
          {checklist ? (
            <ListRow href={`/aliada/checklist-privado/${compromisso.id}`}>
              <span className="text-sm font-semibold">Abrir lista privada de tarefas</span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
            </ListRow>
          ) : (
            <EmptyState
              titulo="Lista privada ainda não criada"
              texto="A lista do formato 2 é criada junto com a sessão. Você pode gerar os itens básicos agora."
              acao={{
                href: `/aliada/checklist-privado/${compromisso.id}`,
                label: "Abrir e criar lista",
              }}
            />
          )}
          <ListRow href={`/aliada/compartilhar-chegada/${compromisso.id}?tipo=compromisso`}>
            <span className="text-sm font-semibold">Compartilhar chegada (endereço privado)</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
          </ListRow>
          {cliente && (
            <ListRow href={`/aliada/carteira/${cliente.id}`}>
              <span className="text-sm font-semibold">Abrir ficha do cliente</span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
            </ListRow>
          )}
        </section>

        <FixedNotice>
          Cancelamento ou não comparecimento desta sessão não gera pendência na plataforma. A profissional registra para o próprio histórico.
        </FixedNotice>

        <Link href="/aliada/agenda" className="text-sm font-semibold text-primary-texto underline">Voltar à agenda</Link>

        <Modal
          open={conclusaoAberta}
          onClose={() => setConclusaoAberta(false)}
          titulo="Marcar conclusão"
          actions={
            <>
              <Button variant="secondary" onClick={() => setConclusaoAberta(false)}>Voltar</Button>
              <Button onClick={() => { marcarEstado("concluido"); setConclusaoAberta(false); toast.sucesso("Sessão concluída no seu histórico privado."); }}>
                Confirmar conclusão
              </Button>
            </>
          }
        >
          <p className="text-sm text-muted-foreground">{TXT.conclusaoNaoAtesta}</p>
        </Modal>
      </div>
    </>
  );
}
