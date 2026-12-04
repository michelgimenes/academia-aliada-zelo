"use client";

// A-29 — Lista de orçamentos: regime, estado, cliente por identificador.
// Zero endereço em qualquer cartão. Contador de modelos ativos no LIVRE.
import * as React from "react";
import Link from "next/link";
import { AppShell } from "@/components/shell";
import {
  Badge,
  EmptyState,
  Button,
  Caption,
  Card,
  QuotaNotice,
  ScreenTitle,
  SectionTitle,
  StatusPill,
  FixedNotice,
} from "@/components/kit";
import { K } from "@/lib/constants";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { brl, dataBR } from "@/lib/utils";
import { cat } from "@/lib/catalog";
import { BadgeRegime, ROTULO_REGIME } from "../_kit4b/compartilhado";

export default function OrcamentosPage() {
  return (
    <AppShell app="aliada">
      <Conteudo />
    </AppShell>
  );
}

function Conteudo() {
  const db = useApp((s) => s.db);
  const pro = useProfissionalAtual();

  if (!pro) return null;
  const livre = pro.plano.id === "livre";
  const meus = db.orcamentos
    .filter((o) => o.profissionalId === pro.id)
    .sort((a, b) => (b.atualizadoEm ?? "").localeCompare(a.atualizadoEm ?? ""));
  const ativos = meus.filter((o) => o.estado !== "arquivado");
  const cheio = livre && ativos.length >= K.orcamentosLivre;

  function nomeCliente(clienteId?: string) {
    if (!clienteId) return "Sem cliente vinculado";
    const c = db.carteira.find((x) => x.id === clienteId);
    return c ? c.nomeCompleto : "Sem cliente vinculado";
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-6">
        <div className="min-w-0">
          <ScreenTitle>Orçamentos</ScreenTitle>
          <Caption className="mt-1.5">Sua precificação em faixas definidas por você. Nenhum endereço entra em orçamento.</Caption>
        </div>
        <Link href="/aliada/orcamentos/novo">
          <Button>Novo orçamento</Button>
        </Link>
      </div>

      {livre && (
        <Card highlight="primary">
          <p className="text-sm font-semibold">
            {ativos.length} de {K.orcamentosLivre} modelos ativos
          </p>
        </Card>
      )}
      {cheio && (
        <QuotaNotice>
          Você chegou a {K.orcamentosLivre} modelos ativos no plano gratuito. Arquive um modelo ou assine o plano pago
          para salvar novos. O cálculo na tela e o envio continuam funcionando normalmente.
        </QuotaNotice>
      )}

      <SectionTitle>Modelos salvos</SectionTitle>
      {meus.length === 0 ? (
        <EmptyState
          titulo="Nenhum orçamento salvo"
          texto="Crie seu primeiro modelo com a calculadora Dual: faixa mínima e máxima sempre editáveis, com regime calculado, misto ou manual puro."
          acao={{ label: "Novo orçamento", href: "/aliada/orcamentos/novo" }}
        />
      ) : (
        <div className="space-y-2">
          {meus.map((o) => (
            <Link
              key={o.id}
              href={`/aliada/orcamentos/${o.id}`}
              className="block rounded-xl border border-border bg-elevated p-4 transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-ring"
            >
              <div className="flex flex-wrap items-center gap-2">
                <BadgeRegime regime={o.regime} />
                <StatusPill estado={o.estado} />
                {o.clonadoDe && <Badge variant="inativo">Cópia sanitizada</Badge>}
              </div>
              <p className="mt-2 text-base font-semibold">
                {o.servicoA ? `Limpeza — ${cat(o.servicoA)?.nome ?? ""}` : "Serviços secundários"}
                {o.servicosE.length > 0 ? ` + ${o.servicosE.length} adicional${o.servicosE.length > 1 ? "is" : ""}` : ""}
              </p>
              <p className="text-sm text-muted-foreground">Cliente: {nomeCliente(o.clienteCarteiraId)}</p>
              <p className="mt-1 text-sm font-semibold">
                Faixa final: {brl(o.faixaFinalMin)} – {brl(o.faixaFinalMax)}{" "}
                <span className="font-normal text-muted-foreground">· regime {ROTULO_REGIME[o.regime]} · {dataBR(o.atualizadoEm)}</span>
              </p>
            </Link>
          ))}
        </div>
      )}

      <FixedNotice>
        O orçamento referencia o cliente por identificador. O endereço fica apenas na ficha privada da carteira, lido
        por você na sua agenda.
      </FixedNotice>
    </div>
  );
}
