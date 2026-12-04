"use client";

// A-54 — Avaliações recebidas: média pública (limiar de 3), lista com as três
// dimensões avaliadas pelo contratante, estado de publicação cega e direito de
// resposta única (PublicReplyBox, sem edição posterior).
import * as React from "react";
import Link from "next/link";
import { AppShell } from "@/components/shell";
import {
  Button,
  Caption,
  Card,
  CardTitle,
  EmptyState,
  RatingSummary,
  ScreenTitle,
  SectionTitle,
  FixedNotice,
  toast,
} from "@/components/kit";
import { K } from "@/lib/constants";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { PublicReplyBox } from "../_kit4b/compartilhado";
import { addDays, dataBR } from "@/lib/utils";

export default function AvaliacoesPage() {
  return (
    <AppShell app="aliada">
      <Conteudo />
    </AppShell>
  );
}

function EstrelasLeitura({ valor, rotulo }: { valor: number; rotulo: string }) {
  if (!valor) return null;
  return (
    <p className="flex items-center gap-2 text-sm">
      <span className="text-muted-foreground">{rotulo}:</span>
      <span aria-label={`${rotulo}: ${valor} de 5`} className="text-warning-texto">
        {"★".repeat(valor)}
        <span className="text-muted-foreground">{"★".repeat(5 - valor)}</span>
      </span>
    </p>
  );
}

function Conteudo() {
  const db = useApp((s) => s.db);
  const pro = useProfissionalAtual();
  const update = useApp((s) => s.update);

  if (!pro) return null;
  const profissionalId = pro.id;

  const recebidas = db.avaliacoes
    .filter((a) => a.alvoId === profissionalId && a.autorRole === "contratante")
    .sort((a, b) => (b.criadoEm ?? "").localeCompare(a.criadoEm ?? ""));
  const feitas = db.avaliacoes
    .filter((a) => a.autorId === profissionalId && a.autorRole === "profissional")
    .sort((a, b) => (b.criadoEm ?? "").localeCompare(a.criadoEm ?? ""));

  function estaPublica(av: (typeof recebidas)[number]): boolean {
    if (av.publicadaEm) return true;
    const outra = db.avaliacoes.some(
      (o) => o.acordoId === av.acordoId && o.autorRole === "profissional" && o.autorId === profissionalId
    );
    const prazoFim = addDays(av.criadoEm, K.avaliacaoCegaDias);
    return outra || prazoFim <= new Date().toISOString().slice(0, 10);
  }

  function responder(id: string, texto: string) {
    update("avaliacoes", id, { resposta: texto });
    toast.sucesso("Resposta publicada. Uma resposta por avaliação, sem edição posterior.");
  }

  return (
    <div className="space-y-4">
      <ScreenTitle className="mb-6">Avaliações</ScreenTitle>

      <Card highlight="primary">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <RatingSummary media={pro.notaMedia} contagem={pro.avaliacoesCount} />
          <Link href="/aliada/avaliacoes/avaliar">
            <Button variant="secondary">Avaliar contratante</Button>
          </Link>
        </div>
        <Caption className="mt-2">
          A nota média só é exibida publicamente com {K.limiarAvaliacoes} avaliações ou mais; abaixo disso, "Ainda sem
          avaliações suficientes". A média pública é a das dimensões avaliadas pelo contratante.
        </Caption>
      </Card>

      <SectionTitle>Recebidas de contratantes</SectionTitle>
      {recebidas.length === 0 ? (
        <EmptyState
          titulo="Nenhuma avaliação recebida ainda"
          texto="Avaliações aparecem aqui depois que acordos concluídos são avaliados pelos contratantes. A publicação é cega: as notas ficam públicas quando ambas as partes avaliam, ou em 7 dias."
        />
      ) : (
        <div className="space-y-3">
          {recebidas.map((av) => {
            const publica = estaPublica(av);
            return (
              <Card key={av.id}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle>{dataBR(av.criadoEm)} · {av.acordoId}</CardTitle>
                  {publica ? (
                    <Caption>Publicada</Caption>
                  ) : (
                    <Caption>Publicação cega — disponível até {dataBR(addDays(av.criadoEm, K.avaliacaoCegaDias))}</Caption>
                  )}
                </div>
                {publica ? (
                  <div className="mt-2 space-y-1">
                    <EstrelasLeitura valor={av.pontualidade} rotulo="Pontualidade" />
                    <EstrelasLeitura valor={av.qualidade} rotulo="Qualidade" />
                    <EstrelasLeitura valor={av.comunicacao} rotulo="Comunicação" />
                    {av.comentario && <p className="mt-2 text-sm text-foreground">"{av.comentario}"</p>}
                  </div>
                ) : (
                  <FixedNotice>
                    Em período cego: as notas desta avaliação só ficam visíveis quando ambas as partes avaliam o mesmo
                    acordo, ou quando o prazo de {K.avaliacaoCegaDias} dias encerra. Nenhuma das partes vê a avaliação
                    da outra antes disso.
                  </FixedNotice>
                )}
                <div className="mt-3">
                  {publica ? (
                    <PublicReplyBox resposta={av.resposta} onEnviar={(t) => responder(av.id, t)} />
                  ) : (
                    <Caption>A resposta pública fica disponível quando a avaliação for publicada.</Caption>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <SectionTitle>Avaliações que você fez</SectionTitle>
      {feitas.length === 0 ? (
        <Caption>Nenhuma avaliação de contratante feita por você até aqui.</Caption>
      ) : (
        <div className="space-y-3">
          {feitas.map((av) => {
            const contra = db.avaliacoes.some(
              (o) => o.acordoId === av.acordoId && o.autorRole === "contratante"
            );
            const publica = !!av.publicadaEm || contra || addDays(av.criadoEm, K.avaliacaoCegaDias) <= new Date().toISOString().slice(0, 10);
            return (
              <Card key={av.id}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle>{dataBR(av.criadoEm)} · {av.acordoId}</CardTitle>
                  <Caption>{publica ? "Publicada" : `Publicação cega — disponível até ${dataBR(addDays(av.criadoEm, K.avaliacaoCegaDias))}`}</Caption>
                </div>
                <div className="mt-2 space-y-1">
                  <EstrelasLeitura valor={av.clarezaEscopo ?? 0} rotulo="Clareza do escopo" />
                  <EstrelasLeitura valor={av.respeito ?? 0} rotulo="Respeito" />
                  <EstrelasLeitura valor={av.cumprimentoPagamento ?? 0} rotulo="Cumprimento do combinado de pagamento" />
                  {av.comentario && <p className="mt-2 text-sm text-foreground">"{av.comentario}"</p>}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <FixedNotice>
        Avaliação não é removida por cancelamento de assinatura, retorno ao plano gratuito, exclusão de conta ou
        mudança de nível. Crítica legítima nunca é removida a pedido.
      </FixedNotice>
    </div>
  );
}
