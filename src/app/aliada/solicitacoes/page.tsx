"use client";

// A-02 — Caixa de solicitações: segmentos Novas · Em conversa · Respondidas · Encerradas.
// Prazo exibido como "disponível até [data/hora]" — sem cor de urgência, sem contador regressivo.

import * as React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  Caption, Card, CardTitle, EmptyState, ListRow, QuotaNotice, Segmented, StatusPill, WarningCard,
  ScreenTitle,
} from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { avisosDivergencia, type EntradaBusca } from "@/lib/search";
import { K } from "@/lib/constants";
import { brl, dataBR, dataHoraBR } from "@/lib/utils";
import { bairroDoImovel, escopoLinhas, nomeJanela, origemSolicitacao, prazoSolicitacao } from "@/components/aliada-blocos";
import { ChevronRight } from "lucide-react";

type Segmento = "novas" | "conversa" | "respondidas" | "encerradas";

const SEGMENTOS: { value: Segmento; label: string }[] = [
  { value: "novas", label: "Novas" },
  { value: "conversa", label: "Em conversa" },
  { value: "respondidas", label: "Respondidas" },
  { value: "encerradas", label: "Encerradas" },
];

const ESTADOS_POR_SEGMENTO: Record<Segmento, string[]> = {
  novas: ["enviada"],
  conversa: ["em_conversa"],
  respondidas: ["respondida", "aceita", "confirmada"],
  encerradas: ["recusada", "expirada", "convertida", "liberada", "desistida", "retirada"],
};

export default function SolicitacoesPage() {
  // Corpo só após a hidratação — evita 404 em carregamento direto.
  return (
    <AppShell app="aliada">
        <ScreenTitle>Caixa de solicitações</ScreenTitle>
<Caption className="mt-1.5 mb-6">Pedidos que chegaram para você: aceitar, contrapropor ou recusar.</Caption>
      <SolicitacoesInner />
    </AppShell>
  );
}

function SolicitacoesInner() {
  const db = useApp((s) => s.db);
  const me = useProfissionalAtual();
  const varrerExpiracoes = useApp((s) => s.varrerExpiracoes);
  const [segmento, setSegmento] = React.useState<Segmento>("novas");

  // C83 — expiração canônica: aplica o estado "expirada" às solicitações vencidas (§21.3)
  React.useEffect(() => {
    varrerExpiracoes();
  }, [varrerExpiracoes]);

  if (!me) notFound();

  const minhas = db.solicitacoes.filter((s) => s.profissionalId === me.id);
  const doSegmento = minhas.filter((s) => ESTADOS_POR_SEGMENTO[segmento].includes(s.estado));

  return (
    <div className="space-y-4">
        <Segmented value={segmento} onChange={setSegmento} options={SEGMENTOS} />

        {me.plano.id === "livre" && (
          <QuotaNotice>
            <p className="font-semibold">Plano gratuito: até {K.solicitacoesMesLivre} solicitações recebidas por mês.</p>
            <p className="mt-1 text-muted-foreground">
              A partir da quarta solicitação do mês, os pedidos não são entregues. Veja o <Link href="/aliada/cota" className="underline">aviso de cota</Link>.
            </p>
          </QuotaNotice>
        )}

        {doSegmento.length === 0 ? (
          <EmptyState
            titulo="Nenhuma solicitação neste segmento"
            texto="Solicitações que chegarem até você aparecem aqui, com data, janela e faixa pretendida pelo contratante."
            acao={{ href: "/aliada/perfil", label: "Revisar meu perfil" }}
          />
        ) : (
          <ul className="space-y-3">
            {doSegmento.map((sol) => {
              const contratante = db.contratantes.find((c) => c.id === sol.contratanteId);
              const imovel = db.imoveis.find((i) => i.id === sol.imovelId);
              const entrada: EntradaBusca = {
                contratante: { insumosPref: contratante?.insumosPref ?? "tanto_faz", convivenciaCriancaIdoso: contratante?.convivenciaCriancaIdoso ?? false },
                imovel,
                retrato: sol.retrato,
                servicoA: sol.servicoA,
                servicosE: sol.servicosE,
                extrasB: sol.extrasB,
                extrasC: sol.extrasC,
                data: sol.data,
                janelaId: sol.janela,
                faixaMin: sol.faixaPretendidaMin,
                faixaMax: sol.faixaPretendidaMax,
                duracaoPretendida: sol.duracaoPretendida,
                bairro: contratante?.cidade ?? "",
                cidade: contratante?.cidade ?? "",
                uf: contratante?.uf ?? "",
                aceitaDeslocamento: sol.aceitaDeslocamento,
                convivencia: sol.convivencia,
                filtroSoConferidas: false,
              };
              const avisos = avisosDivergencia(me, entrada);
              const prazo = prazoSolicitacao(sol, me);
              const resumo = escopoLinhas([
                ...(sol.servicoA ? [{ codigo: sol.servicoA, quantidade: 1 }] : []),
                ...sol.extrasB,
                ...sol.extrasC,
                ...sol.servicosE,
              ]);
              return (
                <li key={sol.id}>
                  <Card className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <CardTitle>{sol.servicoA ? resumo[0] : "Serviço secundário"}</CardTitle>
                        <Caption>{origemSolicitacao(sol.origem)} · {contratante?.nomeExibicao ?? "Contratante"}</Caption>
                      </div>
                      <StatusPill estado={sol.estado} />
                    </div>
                    <p className="text-sm">
                      {dataBR(sol.data)} · janela da {nomeJanela(sol.janela).toLowerCase()} · {imovel ? imovel.apelido : "Imóvel informado"} · {bairroDoImovel(imovel) || contratante?.cidade || "—"}
                    </p>
                    <p className="text-sm text-muted-foreground">Local: {imovel ? `${imovel.apelido} (${contratante?.cidade ?? "—"})` : "—"}. O endereço exato aparece apenas no acordo.</p>
                    <p className="text-sm">Faixa pretendida: {brl(sol.faixaPretendidaMin)} a {brl(sol.faixaPretendidaMax)}</p>
                    <p className="text-sm text-muted-foreground">
                      Disponível até {dataHoraBR(prazo.toISOString())} — expirar não é recusa e não gera penalidade.
                    </p>
                    {avisos.length > 0 && (
                      <WarningCard>
                        <p>{avisos[0].texto}</p>
                        {avisos.length > 1 && <p className="mt-1 text-muted-foreground">Mais {avisos.length - 1} {avisos.length - 1 === 1 ? "divergência avisável" : "divergências avisáveis"} no detalhe.</p>}
                      </WarningCard>
                    )}
                    <ListRow href={`/aliada/solicitacoes/${sol.id}`}>
                      <span className="text-sm font-semibold">Abrir detalhe da solicitação</span>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
                    </ListRow>
                  </Card>
                </li>
              );
            })}
          </ul>
        )}

        <Caption>
          O prazo corre a partir do primeiro momento elegível de notificação, com pausa entre 21h e 8h, e termina no máximo 2 horas antes do início da janela.
        </Caption>
    </div>
  );
}
