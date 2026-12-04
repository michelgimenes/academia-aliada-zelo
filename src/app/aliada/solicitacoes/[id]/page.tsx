"use client";

// A-03 — Detalhe da solicitação: escopo completo com quantidades, prioridades (TXT.prioridades),
// retrato físico sem endereço, convivência, WarningCards por divergência (avisosDivergencia),
// faixa pretendida vs publicada. Endereço NÃO é exibido antes do acordo. TXT.imagens e TXT.visita.

import * as React from "react";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  ScreenTitle,
  Button, Caption, Card, CardTitle, FixedNotice, ListRow, StatusPill, WarningCard,
} from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { avisosDivergencia, type EntradaBusca } from "@/lib/search";
import { TXT, K } from "@/lib/constants";
import { brl, dataBR, dataHoraBR } from "@/lib/utils";
import {
  ROTULOS_PRIORIDADE, escopoLinhas, nomeJanela, origemSolicitacao, prazoSolicitacao, rotuloItem,
} from "@/components/aliada-blocos";
import { ChevronRight } from "lucide-react";

export default function DetalheSolicitacaoPage() {
  // Corpo só após a hidratação — evita 404 em carregamento direto.
  return (
    <AppShell app="aliada">
      <DetalheSolicitacaoInner />
    </AppShell>
  );
}

function DetalheSolicitacaoInner() {
  const { id } = useParams<{ id: string }>();
  const db = useApp((s) => s.db);
  const me = useProfissionalAtual();

  const sol = db.solicitacoes.find((s) => s.id === id && s.profissionalId === me?.id);
  if (!me || !sol) notFound();

  const contratante = db.contratantes.find((c) => c.id === sol.contratanteId);
  const imovel = db.imoveis.find((i) => i.id === sol.imovelId);
  const conversa = db.conversas.find((c) => c.solicitacaoId === sol.id);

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

  const porteArea = sol.retrato.areaM2;
  const faixaPublicada = me.faixas.find(
    (f) => f.servico === (sol.servicoA ?? "") && (f.porte === "unico" || (porteArea > 80 && f.porte === "p3") || (porteArea > 50 && porteArea <= 80 && f.porte === "p2") || (porteArea <= 50 && f.porte === "p1"))
  );

  const respostaAberta = ["enviada", "em_conversa", "respondida"].includes(sol.estado);
  const podeContrapropor = sol.rodadasContraproposta < K.rodadasContraproposta;

  const prioritarios = Object.entries(sol.prioridades).filter(([, v]) => v === "prioritario").map(([k]) => ROTULOS_PRIORIDADE[k] ?? k);
  const secundarios = Object.entries(sol.prioridades).filter(([, v]) => v === "secundario").map(([k]) => ROTULOS_PRIORIDADE[k] ?? k);

  return (
    <div className="space-y-4">
      {/* C117 ([2.12.0]): cabeçalho da página no padrão único — título + subtítulo fora dos cards */}
      <div className="flex items-start justify-between gap-2 mb-6">
        <div className="min-w-0">
          <ScreenTitle>Solicitação de {contratante?.nomeExibicao ?? "contratante"}</ScreenTitle>
          <Caption className="mt-1.5">{origemSolicitacao(sol.origem)} · recebida em {dataBR(sol.criadoEm)}</Caption>
        </div>
        <StatusPill estado={sol.estado} />
      </div>

      <Card className="space-y-2" highlight="primary">
          <p className="text-sm">
            {dataBR(sol.data)} · janela da {nomeJanela(sol.janela).toLowerCase()} · duração pretendida: {sol.duracaoPretendida} horas
          </p>
          {sol.datasAlternativas.length > 0 && (
            <p className="text-sm text-muted-foreground">Datas alternativas: {sol.datasAlternativas.map((d) => dataBR(d)).join(", ")}</p>
          )}
          <p className="text-sm text-muted-foreground">Disponível até {dataHoraBR(prazo.toISOString())} (sem penalidade por expirar).</p>
          <p className="text-sm text-muted-foreground">Local: {imovel ? `${imovel.apelido} · ${contratante?.cidade ?? "—"}` : "—"}. O endereço exato aparece apenas no acordo.</p>
        </Card>

        <Card className="space-y-2">
          <CardTitle>Escopo com quantidades</CardTitle>
          <ul className="space-y-1 text-sm">
            {sol.servicoA && <li>• {escopoLinhas([{ codigo: sol.servicoA, quantidade: 1 }])[0]}</li>}
            {sol.extrasB.map((it) => <li key={`b-${it.codigo}-${it.quantidade}`}>• {rotuloItem(it)} × {it.quantidade}</li>)}
            {sol.extrasC.map((it) => <li key={`c-${it.codigo}-${it.quantidade}`}>• {rotuloItem(it)} × {it.quantidade}</li>)}
            {sol.servicosE.map((it) => <li key={`e-${it.codigo}-${it.quantidade}`}>• {rotuloItem(it)} × {it.quantidade}</li>)}
          </ul>
        </Card>

        {(prioritarios.length > 0 || secundarios.length > 0) && (
          <Card className="space-y-2">
            <CardTitle>Prioridades</CardTitle>
            {prioritarios.length > 0 && <p className="text-sm">Prioritários: {prioritarios.join(", ")}</p>}
            {secundarios.length > 0 && <p className="text-sm">Secundários: {secundarios.join(", ")}</p>}
            <FixedNotice>{TXT.prioridades}</FixedNotice>
          </Card>
        )}

        <Card className="space-y-2">
          <CardTitle>Retrato físico do imóvel</CardTitle>
          <ul className="space-y-1 text-sm text-muted-foreground">
            <li>Construção: {sol.retrato.tipoConstrucao} · {sol.retrato.areaM2} m²</li>
            <li>{sol.retrato.quartos} quartos · {sol.retrato.banheiros} banheiros</li>
            <li>Andar {sol.retrato.andar} · {sol.retrato.elevador ? "tem elevador" : "sem elevador"} · escadas {sol.retrato.escadas}</li>
            {sol.retrato.produtosRestricao.length > 0 && <li>Produtos com restrição: {sol.retrato.produtosRestricao.join(", ")}</li>}
          </ul>
          <Caption>O endereço exato é exibido somente depois que o acordo estiver confirmado.</Caption>
        </Card>

        <Card className="space-y-2">
          <CardTitle>Convivência</CardTitle>
          <ul className="space-y-1 text-sm text-muted-foreground">
            <li>Animais circulando livremente: {sol.convivencia.animaisLivre ? "sim" : "não"}</li>
            <li>Crianças ou idosos no imóvel durante o serviço: {sol.convivencia.criancasIdosos ? "sim" : "não"}</li>
            <li>Condomínio com regra de acesso: {sol.convivencia.condominioRegra ? "sim" : "não"}</li>
            <li>Vaga de estacionamento: {sol.convivencia.vaga ? "disponível" : "não garantida"}</li>
            <li>Aceita deslocamento: {sol.aceitaDeslocamento ? "sim" : "não"}</li>
          </ul>
        </Card>

        <Card className="space-y-2">
          <CardTitle>Faixa pretendida</CardTitle>
          <p className="text-sm">Contratante pretende: {brl(sol.faixaPretendidaMin)} a {brl(sol.faixaPretendidaMax)}</p>
          {faixaPublicada && (
            <p className="text-sm">Sua faixa publicada para este serviço e porte: {brl(faixaPublicada.min)} a {brl(faixaPublicada.max)}</p>
          )}
          {!faixaPublicada && <Caption>Você não publicou faixa para este serviço e porte. Você define o valor na proposta.</Caption>}
        </Card>

        {avisos.length > 0 && (
          <div className="space-y-2">
            {avisos.map((a) => (
              <WarningCard key={a.codigo}>{a.texto}</WarningCard>
            ))}
          </div>
        )}

        <FixedNotice>{TXT.imagens}</FixedNotice>
        <FixedNotice>{TXT.visita}</FixedNotice>

        {conversa && (
          <ListRow href={`/aliada/conversa/${conversa.id}`}>
            <span className="text-sm font-semibold">Abrir conversa com {contratante?.nomeExibicao ?? "contratante"}</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
          </ListRow>
        )}

        {respostaAberta && (
          <div className="grid gap-2">
            <Link href={`/aliada/solicitacoes/${sol.id}/aceitar`}><Button className="w-full">Aceitar</Button></Link>
            {podeContrapropor ? (
              <Link href={`/aliada/solicitacoes/${sol.id}/contrapropor`}>
                <Button variant="secondary" className="w-full">Contrapropor</Button>
              </Link>
            ) : (
              <Caption>Limite de {K.rodadasContraproposta} rodadas de contraproposta atingido nesta solicitação.</Caption>
            )}
            <Link href={`/aliada/solicitacoes/${sol.id}/recusar`}>
              <Button variant="ghost" className="w-full">Recusar</Button>
            </Link>
          </div>
        )}

        {sol.estado === "convertida" && sol.inicioPrazo && (
          <Caption>Esta solicitação foi convertida em acordo. Abra a agenda ou a tela Hoje para encontrar o atendimento.</Caption>
        )}
    </div>
  );
}
