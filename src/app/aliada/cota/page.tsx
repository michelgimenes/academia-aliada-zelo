"use client";

// A-07 — Aviso de cota: texto agregado de limite mensal atingido no plano gratuito (LIVRE = 3).
// Sem identificação de quem enviou e sem registro individual do pedido não entregue.

import * as React from "react";
import Link from "next/link";
import { AppShell } from "@/components/shell";
import { Caption, Card, CardTitle, QuotaNotice, UpsellNotice, ScreenTitle } from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { K } from "@/lib/constants";

export default function CotaPage() {
  const db = useApp((s) => s.db);
  const me = useProfissionalAtual();

  const noLivre = me?.plano.id === "livre";
  const recebidasNoMes = me
    ? db.solicitacoes.filter((s) => {
        if (s.profissionalId !== me.id) return false;
        const mesSolicitado = new Date(s.criadoEm);
        const agora = new Date();
        return mesSolicitado.getMonth() === agora.getMonth() && mesSolicitado.getFullYear() === agora.getFullYear();
      }).length
    : 0;

  return (
    <AppShell app="aliada">
        <ScreenTitle>Aviso de cota</ScreenTitle>
<Caption className="mt-1.5 mb-6">Limite mensal de solicitações do plano gratuito — o que ele faz e o que não faz.</Caption>
      <div className="space-y-4">
        <Card className="space-y-3">
          <QuotaNotice>
            <p className="font-semibold">
              {noLivre && recebidasNoMes >= K.solicitacoesMesLivre
                ? "Limite mensal de solicitações atingido no plano gratuito."
                : "Como funciona o limite mensal do plano gratuito"}
            </p>
            <p className="mt-2">
              No plano gratuito, você recebe até {K.solicitacoesMesLivre} solicitações por mês. Quando o limite é atingido, a quarta solicitação do mês não é entregue a você.
            </p>
            <p className="mt-2">
              Este aviso é agregado: não identifica quem enviou e não registra individualmente o pedido não entregue. O contratante vê um aviso neutro de indisponibilidade temporária e sugestões de alternativas compatíveis.
            </p>
          </QuotaNotice>
          {noLivre ? (
            <Caption>
              No mês atual você recebeu {recebidasNoMes} {recebidasNoMes === 1 ? "solicitação" : "solicitações"}. Compromissos com clientes próprios são ilimitados em qualquer plano e não consomem esta cota.
            </Caption>
          ) : (
            <Caption>Seu plano atual tem solicitações recebidas ilimitadas. Este texto explica a regra aplicada no plano gratuito.</Caption>
          )}
        </Card>

        <Card className="space-y-3">
          <CardTitle>O que o limite não faz</CardTitle>
          <ul className="space-y-1 text-sm text-muted-foreground">
            <li>• Não aponta quem enviou os pedidos não entregues.</li>
            <li>• Não mantém registro individual dos pedidos não entregues.</li>
            <li>• Não gera penalidade, bloqueio ou efeito em reputação.</li>
          </ul>
        </Card>

        {noLivre && (
          <div className="space-y-3">
            <UpsellNotice lista={["solicitações recebidas ilimitadas", "carteira ilimitada", "orçamentos ilimitados"]} />
            <Link href="/aliada/assinatura" className="text-sm font-semibold text-primary-texto underline">
              Ver planos na Minha Assinatura
            </Link>
          </div>
        )}
      </div>
    </AppShell>
  );
}
