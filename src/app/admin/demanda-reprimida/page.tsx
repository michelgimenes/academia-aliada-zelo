"use client";

// AD-24 — Demanda reprimida (Gestor/SuperAdmin): agregado anônimo de escassez por
// região e serviço. Zero mensagem à profissional sugerindo que assinar resolveria
// a escassez (texto fixo). Nenhum contratante é identificado.
import * as React from "react";
import { AdminShell, Providers } from "@/components/shell";
import { AdminGuard, RodapeInterdicoes } from "@/app/admin/_admin/guard";
import { AdminTable } from "@/app/admin/_admin/admin-table";
import { Card, FixedNotice, MoneyHighlight, ScreenTitle, SectionTitle, Caption } from "@/components/kit";
import { useApp } from "@/lib/store";
import { cat } from "@/lib/catalog";

function DemandaReprimida() {
  const db = useApp((s) => s.db);
  // Linhas com id estável para a tabela (região + serviço identificam o agregado).
  type LinhaDemanda = { id: string; regiao: string; servico: string; pedidos: number };
  const dados: LinhaDemanda[] = [...db.demandaReprimida]
    .sort((a, b) => b.pedidos - a.pedidos)
    .map((d) => ({ id: `${d.regiao}::${d.servico}`, regiao: d.regiao, servico: d.servico, pedidos: d.pedidos }));
  const totalPedidos = dados.reduce((acc, d) => acc + d.pedidos, 0);
  const regioes = new Set(dados.map((d) => d.regiao)).size;
  const servicos = new Set(dados.map((d) => d.servico)).size;

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <ScreenTitle>Demanda reprimida</ScreenTitle>
        <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
          Agregado anônimo de escassez por região e serviço: pedidos em aberto que permanecem sem candidatura.
        </Caption>
      </div>

      <section aria-label="Totais agregados" className="grid gap-4 sm:grid-cols-3">
        <Card highlight="primary">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Pedidos em aberto sem candidatura</p>
          <MoneyHighlight>{totalPedidos}</MoneyHighlight>
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Regiões com escassez</p>
          <MoneyHighlight>{regioes}</MoneyHighlight>
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Serviços afetados</p>
          <MoneyHighlight>{servicos}</MoneyHighlight>
        </Card>
      </section>

      <section aria-label="Escassez por região e serviço">
        <SectionTitle className="mb-2">Escassez por região e serviço</SectionTitle>
        <AdminTable
          ariaLabel="Demanda reprimida por região e serviço"
          ordenacaoInicial={{ key: "pedidos", dir: "desc" }}
          colunas={[
            { key: "regiao", label: "Região" },
            { key: "servico", label: "Serviço", valor: (r) => cat(r.servico)?.nome ?? r.servico, render: (r) => cat(r.servico)?.nome ?? r.servico },
            { key: "pedidos", label: "Pedidos em aberto", valor: (r) => r.pedidos, render: (r) => r.pedidos },
            { key: "participacao", label: "Participação no agregado", valor: (r) => (totalPedidos > 0 ? Math.round((r.pedidos / totalPedidos) * 1000) / 10 : 0), render: (r) => `${totalPedidos > 0 ? Math.round((r.pedidos / totalPedidos) * 1000) / 10 : 0}%` },
          ]}
          linhas={dados}
          textoVazio="Nenhum registro de escassez agregada."
        />
        <p className="mt-2 text-xs text-muted-foreground">
          Dados anônimos e agregados: nenhum contratante é identificado, nenhum contato é disparado a partir deste
          painel e nenhuma coordenada geográfica é exibida — apenas região declarada e serviço.
        </p>
      </section>

      <FixedNotice tone="warning">
        Zero mensagem à profissional sugerindo que assinar resolveria a escassez: este agregado nunca é usado como
        argumento de venda. Nenhuma notificação, mural ou e-mail sugere que o plano pago aumenta a chance de receber
        pedidos de uma região com escassez.
      </FixedNotice>
      <FixedNotice>
        O agregado orienta apenas decisões operacionais neutras, como divulgação institucional e confirmação de
        cobertura declarada. Nenhum perfil é impulsionado por escassez e nenhum serviço é atribuído a profissional.
      </FixedNotice>

      <RodapeInterdicoes />
    </div>
  );
}

export default function AdminDemandaReprimida() {
  return (
    <Providers>
      <AdminShell>
        <AdminGuard>
          <DemandaReprimida />
        </AdminGuard>
      </AdminShell>
    </Providers>
  );
}
