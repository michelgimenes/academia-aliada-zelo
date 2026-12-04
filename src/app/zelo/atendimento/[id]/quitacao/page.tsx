"use client";

// Z-20 — Quitação declaratória. K58 MoneyHighlight (32 px, negrito) → instrução fixa
// (TXT.instrucaoQuitacao) → chave em TEXTO PLANO → "Copiar Chave" → "Pagamento Realizado"
// → K59 DeclaratoryPaymentPanel (5 estados) → TXT.naoCustodia.
// Ausências estruturais: ZERO QR Code, ZERO string copia-e-cola de pagamento,
// ZERO link bancário, ZERO comprovante, ZERO campo de comprovante.
import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AppShell } from "@/components/shell";
import { Card, CardTitle, Caption, Button, EmptyState, FixedNotice, MoneyHighlight, toast, ScreenTitle } from "@/components/kit";
import { TXT } from "@/lib/constants";
import { useApp, useContratanteAtual } from "@/lib/store";
import { brl } from "@/lib/utils";
import { ChavePixTextoPlano, DeclaratoryPaymentPanel } from "@/app/zelo/_components/kit-extra";

export default function QuitacaoPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const db = useApp((s) => s.db);
  const update = useApp((s) => s.update);
  const contratante = useContratanteAtual();
  const [copiado, setCopiado] = React.useState(false);

  const acordo = db.acordos.find((a) => a.id === params?.id);
  const pagamento = acordo ? db.pagamentos.find((p) => p.acordoId === acordo.id) : undefined;

  if (!acordo || !pagamento || (contratante && acordo.contratanteId !== contratante.id)) {
    return (
      <AppShell app="zelo">
        <ScreenTitle className="sr-only">Quitação</ScreenTitle>
        <EmptyState titulo="Quitação indisponível" texto="Não há pagamento declaratório vinculado a este acordo." acao={{ href: "/zelo/solicitacoes", label: "Voltar aos pedidos" }} />
      </AppShell>
    );
  }

  const valorUnico = pagamento.valorMin === pagamento.valorMax;
  const ehPix = pagamento.meioPagamento.toLowerCase() === "pix";

  const copiarChave = async () => {
    try {
      await navigator.clipboard.writeText(pagamento.chavePix);
      setCopiado(true);
      toast.sucesso("Chave copiada. Cole no aplicativo do seu banco e digite o valor exato.");
      window.setTimeout(() => setCopiado(false), 4000);
    } catch {
      toast.erro("Não foi possível copiar automaticamente. Selecione a chave e copie manualmente.");
    }
  };

  const declararRealizado = () => {
    if (pagamento.estado === "confirmado_ambos") return;
    update("pagamentos", pagamento.id, { estado: "realizado_contratante" });
    toast.sucesso("Você declarou o pagamento como realizado. A confirmação da profissional completa o estado por ambas.");
  };

  const encerrarDivergencia = () => {
    if (pagamento.estado !== "divergencia") return;
    toast.info("A divergência declaratória permanece aberta pelo prazo de composição. Registre o desfecho na tela própria, se as partes quiserem.");
    router.push(`/zelo/acordo/${acordo.id}/divergencia`);
  };

  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="mb-6">
          <ScreenTitle>Quitação</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">Pagamento direto entre as partes; a declaração de quitação é mútua.</Caption>
        </div>

        <Card className="space-y-3" highlight="primary">
          <CardTitle>Valor a transferir</CardTitle>
          <MoneyHighlight>
            {valorUnico ? brl(pagamento.valorMin) : `${brl(pagamento.valorMin)} – ${brl(pagamento.valorMax)}`}
          </MoneyHighlight>
          {/* C112 (N5-iv) — "exatamente este valor" só para acordo de valor único;
              acordos legados com faixa recebem aviso honesto de confirmação prévia */}
          {valorUnico ? (
            <FixedNotice>{TXT.instrucaoQuitacao}</FixedNotice>
          ) : (
            <FixedNotice tone="warning">{TXT.avisoQuitacaoFaixa}</FixedNotice>
          )}
          {ehPix && pagamento.chavePix ? (
            <>
              <ChavePixTextoPlano meio={pagamento.meioPagamento} chave={pagamento.chavePix} />
              <Button variant="secondary" onClick={copiarChave}>{copiado ? "Chave copiada" : "Copiar Chave"}</Button>
            </>
          ) : (
            <p className="text-sm">
              <span className="font-semibold">Meio de pagamento: </span>
              {pagamento.meioPagamento}. O campo é informativo — a transação acontece direto entre vocês, no meio combinado.
            </p>
          )}
          <Caption>A transação ocorre fora da plataforma, no aplicativo do seu banco. A chave é exibida apenas porque o Pix está entre os meios escolhidos no acordo confirmado.</Caption>
        </Card>

        <Card className="space-y-3">
          <CardTitle>Confirmação declaratória</CardTitle>
          {pagamento.estado === "realizado_contratante" ? (
            <p className="text-sm font-semibold text-success-texto">Você declarou o pagamento realizado. Aguardando a confirmação declaratória da profissional.</p>
          ) : pagamento.estado === "confirmado_profissional" ? (
            <p className="text-sm">A profissional já declarou recebimento. Confirme de seu lado para completar o estado por ambos.</p>
          ) : pagamento.estado === "confirmado_ambos" ? (
            <p className="text-sm font-semibold text-success-texto">Pagamento confirmado por ambas as partes. Estado terminal.</p>
          ) : pagamento.estado === "divergencia" ? (
            <p className="text-sm font-semibold">Há divergência declaratória aberta neste pagamento.</p>
          ) : (
            <p className="text-sm text-muted-foreground">Nenhuma das partes declarou ainda.</p>
          )}
          {pagamento.estado !== "confirmado_ambos" && (
            <Button onClick={declararRealizado}>Pagamento Realizado</Button>
          )}
          {pagamento.estado === "divergencia" && (
            <Button variant="secondary" onClick={encerrarDivergencia}>Ir para a divergência declaratória</Button>
          )}
        </Card>

        <DeclaratoryPaymentPanel pagamento={pagamento} />

        <Card className="space-y-2">
          <FixedNotice>{TXT.naoCustodia}</FixedNotice>
          <Caption>
            Não existe upload, trânsito ou armazenamento de comprovante em nenhuma superfície. Se quiserem trocar comprovantes, as partes fazem por canal externo. Nenhum código de barras, QR Code ou link bancário é gerado pela plataforma.
          </Caption>
          <Link href={`/zelo/acordo/${acordo.id}/divergencia`}>
            <Button variant="tertiary">Divergência declaratória</Button>
          </Link>
        </Card>
      </div>
    </AppShell>
  );
}
