"use client";

// Z-16 — Desistência: confirmação + redirecionamento a alternativa compatível.
// Desistência após 12 h sem resposta não consome cota.
import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import { AppShell } from "@/components/shell";
import { ScreenTitle, Card, CardTitle, Caption, Button, EmptyState, FixedNotice, Avatar, ListRow, toast } from "@/components/kit";
import { cat } from "@/lib/catalog";
import { useApp, useContratanteAtual, useSolicitacoesMutations, useConversasMutations } from "@/lib/store";
import { nowISO, dataBR } from "@/lib/utils";
import { lerResultadosUltimos, nomeJanela, horasDesde } from "@/app/zelo/_components/pedido";

export default function DesistirPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const db = useApp((s) => s.db);
  const { update: updateSolicitacao, add: addSolicitacao } = useSolicitacoesMutations();
  const { add: addConversa } = useConversasMutations();
  const contratante = useContratanteAtual();

  const sol = db.solicitacoes.find((s) => s.id === params?.id);

  if (!sol) {
    return (
      <AppShell app="zelo">
        <EmptyState titulo="Pedido não encontrado" texto="Esta solicitação não existe mais." acao={{ href: "/zelo/solicitacoes", label: "Voltar aos pedidos" }} />
      </AppShell>
    );
  }

  const pro = db.profissionais.find((p) => p.id === sol.profissionalId);
  const alternativas = lerResultadosUltimos()
    .filter((id) => id !== sol.profissionalId)
    .map((id) => db.profissionais.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => !!p && !p.oculto);
  const podeSemCota = horasDesde(sol.criadoEm) >= 12;

  const desistir = async () => {
    await updateSolicitacao(sol.id, { estado: "desistida", encerradoEm: nowISO() });
    toast.info("Desistência registrada. Nenhuma penalidade para ninguém.");
    router.push("/zelo/solicitacoes");
  };

  const redirecionar = async (proId: string) => {
    if (!contratante) return;
    const pro = db.profissionais.find((p) => p.id === proId);
    if (!pro) return;
    const idSol = await addSolicitacao({
      contratanteId: contratante.id,
      imovelId: sol.imovelId,
      profissionalId: proId,
      origem: sol.origem,
      estado: "enviada" as const,
      servicoA: sol.servicoA,
      extrasB: sol.extrasB,
      extrasC: sol.extrasC,
      servicosE: sol.servicosE,
      prioridades: sol.prioridades,
      aceitePrioridades: sol.aceitePrioridades,
      data: sol.data,
      janela: sol.janela,
      duracaoPretendida: sol.duracaoPretendida,
      datasAlternativas: sol.datasAlternativas,
      faixaPretendidaMin: sol.faixaPretendidaMin,
      faixaPretendidaMax: sol.faixaPretendidaMax,
      aceitaDeslocamento: sol.aceitaDeslocamento,
      retrato: sol.retrato,
      convivencia: sol.convivencia,
      rodadasContraproposta: 0,
      criadoEm: nowISO(),
    });
    await addConversa({ solicitacaoId: idSol, parteA: proId, parteB: contratante.id, somenteLeitura: false, mensagens: [], criadoEm: nowISO() });
    await updateSolicitacao(sol.id, { estado: "desistida", encerradoEm: nowISO() });
    toast.sucesso(`Pedido redirecionado para ${pro.nomeExibicao}, sem consumir cota.`);
    router.push("/zelo/solicitacoes");
  };

  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Desistência do pedido</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">Pedido enviado a {pro?.nomeExibicao ?? "—"} em {dataBR(sol.criadoEm)}.</Caption>
        </div>

        <Card className="space-y-2" highlight="amber">
          <p className="text-sm">
            Após 12 horas sem resposta, você pode desistir e redirecionar a solicitação a outra profissional compatível, <span className="font-semibold">sem consumir cota</span>.
            {podeSemCota ? " Esta desistência está no prazo de 12 horas." : " Em regime de demonstração, a ação está disponível desde o primeiro minuto."}
          </p>
          <Caption>Expiração e desistência não são recusa: nenhuma penalidade, bloqueio ou registro negativo para ninguém.</Caption>
          <div className="flex flex-wrap gap-2">
            <Button variant="danger" onClick={desistir}>Confirmar desistência</Button>
            <Button variant="secondary" onClick={() => router.push(`/zelo/solicitacoes/${sol.id}`)}>Manter pedido</Button>
          </div>
        </Card>

        <Card className="space-y-3">
          <CardTitle>Alternativas compatíveis</CardTitle>
          {alternativas.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nenhuma alternativa desta busca em memória. Você pode repetir a busca — o relaxamento progressivo oferece caminhos quando a lista é pequena.
            </p>
          ) : (
            <div className="space-y-2">
              {alternativas.map((p) => (
                <ListRow key={p.id} onClick={() => redirecionar(p.id)}>
                  <span className="flex items-center gap-3">
                    <Avatar nome={p.nomeExibicao} foto={p.fotoRosto} size={40} />
                    <span>
                      <span className="block font-semibold">{p.nomeExibicao}</span>
                      <span className="block text-sm text-muted-foreground">
                        {sol.servicoA ? cat(sol.servicoA)?.nome : ""} · {dataBR(sol.data)} · {nomeJanela(sol.janela).toLowerCase()}
                      </span>
                    </span>
                  </span>
                  <span className="text-sm font-semibold text-primary-texto">Redirecionar</span>
                </ListRow>
              ))}
            </div>
          )}
          <FixedNotice>A janela semanal declarada pelas profissionais nunca é alargada. A compatibilidade de data e janela é revalidada no envio.</FixedNotice>
        </Card>
      </div>
    </AppShell>
  );
}