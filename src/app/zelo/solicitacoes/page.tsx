"use client";

// Z-14 — Pedidos (solicitações do contratante) por estado.
// Prazo factual "disponível até [data/hora]" — nunca contador regressivo.
// Desistência após 12 h sem resposta (demonstração: ação visível desde o primeiro minuto).
import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/shell";
import { ScreenTitle, Card, CardTitle, Caption, Button, Segmented, StatusPill, EmptyState, ListRow, toast } from "@/components/kit";
import { cat } from "@/lib/catalog";
import { useApp, useContratanteAtual, useSolicitacoesMutations, useCollection } from "@/lib/store";
import { brl, dataHoraBR, dataBR } from "@/lib/utils";
import { K } from "@/lib/constants";
import {
  solComContraproposta, disponivelAte, horasDesde, nomeJanela,
} from "@/app/zelo/_components/pedido";

type Grupo = "abertos" | "conversa" | "respondidos" | "encerrados";

const GRUPOS: { value: Grupo; label: string }[] = [
  { value: "abertos", label: "Abertos" },
  { value: "conversa", label: "Em conversa" },
  { value: "respondidos", label: "Respondidos" },
  { value: "encerrados", label: "Encerrados" },
];

function grupoDe(estado: string): Grupo {
  if (estado === "enviada") return "abertos";
  if (estado === "em_conversa") return "conversa";
  if (estado === "respondida" || estado === "aceita" || estado === "confirmada") return "respondidos";
  return "encerrados";
}

export default function SolicitacoesPage() {
  const router = useRouter();
  const solicitacoes = useCollection("solicitacoes");
  const { update, isLoading } = useSolicitacoesMutations();
  const contratante = useContratanteAtual();
  const varrerExpiracoes = useApp((s) => s.varrerExpiracoes);
  const [grupo, setGrupo] = React.useState<Grupo>("abertos");
  const [, setTick] = React.useState(0);

  // C83 — expiração canônica: aplica o estado "expirada" às solicitações vencidas (§21.3)
  React.useEffect(() => {
    varrerExpiracoes();
  }, [varrerExpiracoes]);

  const minhas = solicitacoes
    .filter((s) => s.contratanteId === contratante?.id)
    .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));

  const aceitar = (id: string) => {
    // O aceite da contraproposta cria acordo + pagamento e é concluído no detalhe,
    // onde os dois artefatos são exibidos após a criação (Z-15).
    router.push(`/zelo/solicitacoes/${id}`);
  };

  const recusar = async (id: string) => {
    await update(id, { estado: "recusada", encerradoEm: new Date().toISOString() });
    toast.info("Contraproposta recusada. Nada é registrado contra ninguém.");
    setTick((t) => t + 1);
  };

  const desistir = (id: string) => {
    router.push(`/zelo/solicitacoes/${id}/desistir`);
  };

  const lista = minhas.filter((s) => grupoDe(s.estado) === grupo);

  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Seus pedidos</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">Expiração não é recusa: nenhuma penalidade, bloqueio ou perda de posição para ninguém.</Caption>
        </div>

        <Segmented value={grupo} onChange={setGrupo} options={GRUPOS} />

        {lista.length === 0 ? (
          <EmptyState
            titulo="Nenhum pedido neste estado"
            texto="As solicitações que você enviar aparecem aqui com o estado factual do ciclo."
            acao={{ href: "/zelo/buscar", label: "Começar uma busca" }}
          />
        ) : (
          <div className="space-y-3">
            {lista.map((s) => {
              const sol = solComContraproposta(s);
              const cp = sol.contraproposta;
              const pro = useApp.getState().cache.profissionais.find((p) => p.id === s.profissionalId);
              const disponivel = disponivelAte(s.primeiroAvisoElegivel, s.criadoEm, s.data, s.janela);
              const podeDesistir = (s.estado === "enviada" || s.estado === "em_conversa") && horasDesde(s.criadoEm) > 0;
              return (
                <Card key={s.id} className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle>{pro?.nomeExibicao ?? "Profissional"}</CardTitle>
                    <StatusPill estado={s.estado} />
                  </div>
                  <Caption>
                    {s.servicoA ? cat(s.servicoA)?.nome : s.servicosE.map((e) => cat(e.codigo)?.nome).join(", ")} · {dataBR(s.data)} · janela da {nomeJanela(s.janela).toLowerCase()} · faixa {brl(s.faixaPretendidaMin)} – {brl(s.faixaPretendidaMax)}
                  </Caption>
                  {(s.estado === "enviada" || s.estado === "em_conversa") && (
                    <p className="text-sm text-muted-foreground">Disponível até {dataHoraBR(disponivel)}.</p>
                  )}

                  {cp && (s.estado === "respondida" || s.estado === "em_conversa") && (
                    <div className="rounded-lg border border-border bg-surface p-3 text-sm">
                      <p className="font-semibold">Contraproposta recebida (rodada {cp.rodada} de {K.rodadasContraproposta})</p>
                      <p className="mt-1 text-muted-foreground">
                        {dataBR(cp.data)} · janela da {nomeJanela(cp.janela).toLowerCase()} · faixa {brl(cp.faixaMin)} – {brl(cp.faixaMax)}
                      </p>
                      {cp.mensagem && <p className="mt-1">{cp.mensagem}</p>}
                      <div className="mt-2 flex flex-wrap gap-2">
                        <Button size="sm" onClick={() => aceitar(s.id)}>Aceitar</Button>
                        <Button size="sm" variant="secondary" onClick={() => recusar(s.id)} disabled={isLoading("solicitacoes", s.id)}>Recusar</Button>
                        <Button size="sm" variant="tertiary" onClick={() => desistir(s.id)}>Desistir</Button>
                      </div>
                    </div>
                  )}

                  {podeDesistir && !(cp && s.estado === "respondida") && (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm text-muted-foreground">Desistência disponível após 12 horas sem resposta, sem consumir cota.</p>
                      <Link href={`/zelo/solicitacoes/${s.id}/desistir`}>
                        <Button size="sm" variant="tertiary">Desistir</Button>
                      </Link>
                    </div>
                  )}

                  <ListRow href={`/zelo/solicitacoes/${s.id}`}>
                    <span className="text-sm font-semibold">Abrir detalhe</span>
                    <span aria-hidden>›</span>
                  </ListRow>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}