"use client";

// AD-14 — Painel financeiro (Financeiro/SuperAdmin): receita bruta, impostos, cobrança,
// custo do parceiro externo e contribuição líquida por tipo de pagante (PRD §51.3:
// mensal R$ 43,41; anual R$ 17,18). Participação do ciclo anual com alerta em 35% e
// teto de 40%. Zero projeção sem impostos.
import * as React from "react";
import { AdminShell, Providers } from "@/components/shell";
import { AdminGuard, RodapeInterdicoes, useAdminAtual } from "@/app/admin/_admin/guard";
import { AdminTable } from "@/app/admin/_admin/admin-table";
import { Badge, Card, FixedNotice, MoneyHighlight, ScreenTitle, SectionTitle, WarningCard, Caption } from "@/components/kit";
import { useApp } from "@/lib/store";
import { K } from "@/lib/constants";
import { brl } from "@/lib/utils";

// Valores vinculantes do PRD §51.3 (por pagante, por mês)
const MENSAL_PRECO = 49.9;
const MENSAL_COBRANCA = 1.5;
const MENSAL_IMPOSTOS = 4.99;
const MENSAL_CONTRIBUICAO = 43.41;
const ANUAL_EQ_MES = 41.58;
const ANUAL_COBRANCA = 1.25;
const ANUAL_IMPOSTOS = 4.16;
const ANUAL_CLUBE = 19.0;
const ANUAL_CONTRIBUICAO = 17.18;
const ANUAL_CONTRIBUICAO_SEM_CLUBE = 36.18;

function FinanceiroAdmin() {
  const db = useApp((s) => s.db);
  const admin = useAdminAtual();

  const nMensal = db.profissionais.filter((p) => p.plano.id === "pro_mensal").length;
  const nAnual = db.profissionais.filter((p) => p.plano.id === "pro_anual").length;
  const portaoAberto = db.portaoGranpaz === "aberto";

  const receitaBrutaMes = nMensal * MENSAL_PRECO + nAnual * ANUAL_EQ_MES;
  const impostosMes = nMensal * MENSAL_IMPOSTOS + nAnual * ANUAL_IMPOSTOS;
  const cobrancaMes = nMensal * MENSAL_COBRANCA + nAnual * ANUAL_COBRANCA;
  const custoParceiroMes = portaoAberto ? nAnual * ANUAL_CLUBE : 0;
  const contribuicaoLiquidaMes = receitaBrutaMes - impostosMes - cobrancaMes - custoParceiroMes;

  const pagantes = nMensal + nAnual;
  const participacaoAnual = pagantes > 0 ? Math.round((nAnual / pagantes) * 1000) / 10 : 0;
  const acimaAlerta = participacaoAnual >= K.participacaoAnualAlerta;
  const acimaTeto = participacaoAnual >= K.participacaoAnualTeto;

  const linhasContribuicao = [
    { id: "mensal", tipo: "Assinante mensal", preco: MENSAL_PRECO, cobranca: MENSAL_COBRANCA, impostos: MENSAL_IMPOSTOS, parceiro: 0, contribuicao: MENSAL_CONTRIBUICAO },
    { id: "anual", tipo: "Assinante anual (cenário de ativação do clube)", preco: ANUAL_EQ_MES, cobranca: ANUAL_COBRANCA, impostos: ANUAL_IMPOSTOS, parceiro: ANUAL_CLUBE, contribuicao: ANUAL_CONTRIBUICAO },
  ];

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <ScreenTitle>Financeiro</ScreenTitle>
        <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
          Receita bruta, impostos, cobrança, custo do parceiro externo e contribuição líquida por tipo de pagante — base
          assinantes do seed, valores mensais.
        </Caption>
      </div>

      <section aria-label="Totais do mês" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Receita bruta (mês)</p>
          <MoneyHighlight>{brl(receitaBrutaMes)}</MoneyHighlight>
          <p className="text-sm text-muted-foreground">{nMensal} mensal(is) · {nAnual} anual(is)</p>
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Impostos (mês)</p>
          <MoneyHighlight>{brl(impostosMes)}</MoneyHighlight>
          <p className="text-sm text-muted-foreground">R$ 4,99 por mensal · R$ 4,16 por anual</p>
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Custo de cobrança (mês)</p>
          <MoneyHighlight>{brl(cobrancaMes)}</MoneyHighlight>
          <p className="text-sm text-muted-foreground">R$ 1,50 por mensal · R$ 1,25 por anual</p>
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Custo do parceiro externo (mês)</p>
          <MoneyHighlight>{brl(custoParceiroMes)}</MoneyHighlight>
          <p className="text-sm text-muted-foreground">
            {portaoAberto
              ? `R$ 19,00 por assinante anual ativo (portão aberto)`
              : "R$ 0,00 — com o portão fechado, o custo do clube não incide sobre os pagantes anuais"}
          </p>
        </Card>
        <Card highlight="primary">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Contribuição líquida (mês)</p>
          <MoneyHighlight>{brl(contribuicaoLiquidaMes)}</MoneyHighlight>
          <p className="text-sm text-muted-foreground">Receita bruta − impostos − cobrança − custo do parceiro</p>
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Participação do ciclo anual</p>
          <MoneyHighlight>{participacaoAnual}%</MoneyHighlight>
          <p className="text-sm text-muted-foreground">
            {nAnual} de {pagantes} pagantes · meta mínima 25% · alerta {K.participacaoAnualAlerta}% · teto {K.participacaoAnualTeto}%
          </p>
        </Card>
      </section>

      {acimaAlerta && (
        <WarningCard>
          Participação do ciclo anual em {participacaoAnual}% — acima do alerta de {K.participacaoAnualAlerta}%.
          {acimaTeto
            ? ` Acima do teto de ${K.participacaoAnualTeto}%: reprecificação do clube ou do ciclo exigida sob pena de comprometer o ponto de equilíbrio.`
            : ""}
        </WarningCard>
      )}

      <section aria-label="Contribuição líquida por tipo de pagante">
        <SectionTitle className="mb-2">Contribuição líquida por tipo de pagante</SectionTitle>
        <AdminTable
          ariaLabel="Contribuição líquida por tipo de pagante"
          ordenacaoInicial={null}
          colunas={[
            { key: "tipo", label: "Tipo de pagante" },
            { key: "preco", label: "Mensalidade equivalente", valor: (r) => r.preco, render: (r) => brl(r.preco) },
            { key: "cobranca", label: "Cobrança", valor: (r) => r.cobranca, render: (r) => brl(r.cobranca) },
            { key: "impostos", label: "Impostos", valor: (r) => r.impostos, render: (r) => brl(r.impostos) },
            { key: "parceiro", label: "Custo do clube", valor: (r) => r.parceiro, render: (r) => brl(r.parceiro) },
            { key: "contribuicao", label: "Contribuição líquida", valor: (r) => r.contribuicao, render: (r) => <span className="font-semibold">{brl(r.contribuicao)}</span> },
          ]}
          linhas={linhasContribuicao}
        />
        <p className="mt-2 text-sm text-muted-foreground">
          Com o portão fechado, a contribuição anual temporária é de {brl(ANUAL_CONTRIBUICAO_SEM_CLUBE)} por mês; as
          linhas da tabela mantêm a simulação de {brl(ANUAL_CONTRIBUICAO)}, que permanece como cenário de ativação do
          clube e base conservadora dos pontos de equilíbrio.
        </p>
      </section>

      <FixedNotice tone="warning">
        Zero projeção sem impostos: nenhuma projeção de receita é exibida sem impostos e custo de cobrança destacados. A
        tabela acima mostra sempre as quatro deduções lado a lado.
      </FixedNotice>

      <section aria-label="Assinantes por estado">
        <SectionTitle className="mb-2">Assinaturas por estado (seed)</SectionTitle>
        <AdminTable
          ariaLabel="Assinaturas por estado"
          ordenacaoInicial={{ key: "estado", dir: "asc" }}
          colunas={[
            { key: "plano", label: "Plano", render: (r) => (r.plano.id === "livre" ? "Gratuito" : r.plano.id === "pro_mensal" ? "PRO Mensal" : "PRO Anual") },
            { key: "estado", label: "Estado da assinatura" },
            { key: "ciclo", label: "Ciclo", render: (r) => (r.plano.id === "pro_anual" ? "Anual" : r.plano.id === "pro_mensal" ? "Mensal" : "Permanente") },
          ]}
          linhas={db.profissionais.map((p) => ({ id: p.id, plano: p.plano, estado: p.plano.status }))}
          textoVazio="Nenhuma assinatura registrada."
        />
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge variant="ativo">Estornos e ajustes permitidos a este papel</Badge>
          <Badge variant="inativo">Sem acesso a dados de serviço entre as partes</Badge>
        </div>
      </section>

      <p className="text-sm text-muted-foreground">
        Papel Financeiro: visualização de assinaturas, perda de assinantes e relatórios de receita com tributação
        destacada. Proibido alterar planos ou níveis, proibido moderar conteúdo, proibido cadastrar usuários.
      </p>

      <RodapeInterdicoes />
    </div>
  );
}

export default function AdminFinanceiro() {
  return (
    <Providers>
      <AdminShell>
        <AdminGuard>
          <FinanceiroAdmin />
        </AdminGuard>
      </AdminShell>
    </Providers>
  );
}
