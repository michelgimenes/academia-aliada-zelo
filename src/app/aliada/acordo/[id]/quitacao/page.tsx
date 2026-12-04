"use client";

// A-13 — Quitação (visão da profissional): MoneyHighlight com o valor, instrução fixa
// TXT.instrucaoQuitacao, chave Pix em TEXTO PLANO com botão copiar nativo (K54),
// K59 DeclaratoryPaymentPanel com os 5 estados e aviso TXT.naoCustodia.
// ZERO QR Code, zero comprovante, zero conciliação, zero link bancário.

import * as React from "react";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  Button, Caption, Card, CardTitle, EmptyState, FixedNotice, MoneyHighlight,
  StateTimeline, StatusPill, toast,
  ScreenTitle,
} from "@/components/kit";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { TXT } from "@/lib/constants";
import { brl, dataHoraBR } from "@/lib/utils";

// K54 CopyKeyButton — cópia nativa da chave em texto plano, confirmação visual.
function CopyKeyButton({ chave, copiado, onCopiar }: { chave: string; copiado: boolean; onCopiar: () => void }) {
  return (
    <Button variant="secondary" onClick={onCopiar} aria-label={`Copiar chave ${chave}`}>
      {copiado ? "Chave copiada" : "Copiar Chave"}
    </Button>
  );
}

export default function QuitacaoPage() {
  // Corpo só após a hidratação — evita 404 em carregamento direto.
  return (
    <AppShell app="aliada">
        <ScreenTitle>Quitação</ScreenTitle>
<Caption className="mt-1.5 mb-6">Valor, chave de pagamento e declaração de pagamento realizado.</Caption>
      <QuitacaoInner />
    </AppShell>
  );
}

function QuitacaoInner() {
  const { id } = useParams<{ id: string }>();
  const db = useApp((s) => s.db);
  const update = useApp((s) => s.update);
  const me = useProfissionalAtual();

  const acordo = db.acordos.find((a) => a.id === id && a.profissionalId === me?.id);
  if (!me || !acordo) notFound();

  const pagamento = db.pagamentos.find((p) => p.acordoId === acordo.id);
  const [copiado, setCopiado] = React.useState(false);

  if (!pagamento) {
    return (
      <EmptyState
        titulo="Sem quitação associada"
        texto="Este acordo não tem registro declaratório de pagamento."
        acao={{ href: `/aliada/acordo/${acordo.id}`, label: "Voltar ao acordo" }}
      />
    );
  }

  const meioPix = pagamento.meioPagamento.toLowerCase().includes("pix");

  const copiarChave = async () => {
    try {
      await navigator.clipboard.writeText(pagamento.chavePix);
      setCopiado(true);
      toast.sucesso("Chave copiada para a área de transferência.");
      window.setTimeout(() => setCopiado(false), 3000);
    } catch {
      toast.erro("Não foi possível copiar agora. Selecione a chave e copie manualmente.");
    }
  };

  const confirmarRecebimento = () => {
    const novoEstado = pagamento.estado === "realizado_contratante" ? "confirmado_ambos" : "confirmado_profissional";
    update("pagamentos", pagamento.id, { estado: novoEstado });
    toast.sucesso(
      novoEstado === "confirmado_ambos"
        ? "Pagamento confirmado por ambos. Estado terminal do registro declaratório."
        : "Recebimento declarado. Quando o contratante declarar realizado, o estado passa a confirmado por ambos."
    );
  };

  const estadosPanel: { rotulo: string; quando?: string; ativo: boolean }[] = [
    { rotulo: "Aguardando declaração das partes", ativo: pagamento.estado === "aguardando" },
    { rotulo: "Contratante marcou realizado", ativo: pagamento.estado === "realizado_contratante" },
    { rotulo: "Profissional marcou confirmado", ativo: pagamento.estado === "confirmado_profissional" },
    { rotulo: "Confirmado por ambos (terminal)", ativo: pagamento.estado === "confirmado_ambos" },
    ...(pagamento.estado === "divergencia" ? [{ rotulo: "Divergência declaratória aberta", ativo: true }] : []),
  ];

  return (
    <div className="space-y-4">
        <Card highlight="primary" className="space-y-3">
          <CardTitle>Quitação declaratória</CardTitle>
          {/* C118 ([2.12.0]) — espelho do N5-iv na A-13: "exatamente este valor" só para
              acordo de valor único; acordos com faixa recebem o aviso honesto de confirmação */}
          {pagamento.valorMin === pagamento.valorMax ? (
            <>
              <MoneyHighlight>{brl(pagamento.valorMin)}</MoneyHighlight>
              <FixedNotice>{TXT.instrucaoQuitacao}</FixedNotice>
            </>
          ) : (
            <>
              <MoneyHighlight>{`${brl(pagamento.valorMin)} – ${brl(pagamento.valorMax)}`}</MoneyHighlight>
              <FixedNotice tone="warning">{TXT.avisoQuitacaoFaixa}</FixedNotice>
            </>
          )}

          {meioPix ? (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Chave de pagamento instantâneo (texto plano)</p>
              <p className="break-all text-base font-mono">{pagamento.chavePix}</p>
              <CopyKeyButton chave={pagamento.chavePix} copiado={copiado} onCopiar={copiarChave} />
            </div>
          ) : (
            <p className="text-sm">Meio combinado: {pagamento.meioPagamento}. O campo de meio de pagamento é informativo; a transação acontece direto entre as partes.</p>
          )}
          <Caption>
            A transação ocorre fora da plataforma, no aplicativo do seu banco. Cabe ao contratante abrir o banco, colar a chave e digitar o montante. Nenhum código de pagamento, imagem de código, sequência copiável ou link bancário é gerado pela plataforma.
          </Caption>
        </Card>

        <Card className="space-y-3">
          <CardTitle>Painel declaratório</CardTitle>
          <div className="flex items-center gap-2">
            <StatusPill estado={pagamento.estado} />
          </div>
          <StateTimeline eventos={estadosPanel.map((e) => ({ rotulo: e.rotulo, quando: e.ativo ? "estado atual" : undefined }))} />
          <ul className="space-y-1 text-sm text-muted-foreground">
            <li>• Aguardando: nenhuma das partes declarou.</li>
            <li>• Contratante marcou realizado: apenas o contratante declarou.</li>
            <li>• Profissional marcou confirmado: apenas a profissional declarou.</li>
            <li>• Confirmado por ambos: ambas declararam. Estado terminal.</li>
            <li>• Divergência declaratória: uma afirma e a outra nega.</li>
          </ul>
          {["aguardando", "realizado_contratante"].includes(pagamento.estado) && (
            <Button className="w-full" onClick={confirmarRecebimento}>Pagamento Confirmado</Button>
          )}
          {pagamento.estado === "confirmado_ambos" && <Caption>Registro terminal. Nada mais é verificável pela plataforma.</Caption>}
          {pagamento.estado === "divergencia" && (
            <Link href={`/aliada/acordo/${acordo.id}/divergencia`} className="text-sm font-semibold text-primary-texto underline">
              Abrir painel de divergência declaratória
            </Link>
          )}
        </Card>

        <FixedNotice>{TXT.naoCustodia}</FixedNotice>

        <Card className="space-y-2">
          <CardTitle>Regime declaratório</CardTitle>
          <p className="text-sm text-muted-foreground">
            A confirmação é integralmente declaratória. Não há verificação bancária, conciliação, consulta a instituição financeira ou conferência de comprovante. A plataforma não sabe se o dinheiro chegou e não afirma que sabe.
          </p>
          <Caption>
            Não existe upload, trânsito ou armazenamento de comprovante em nenhuma superfície. Se as partes quiserem trocar comprovantes, fazem-no por canal externo.
          </Caption>
          <Caption>Registro declaratório criado em {dataHoraBR(pagamento.criadoEm)}. O estado exibido reflete as declarações registradas pelas partes.</Caption>
        </Card>
    </div>
  );
}
