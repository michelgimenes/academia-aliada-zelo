"use client";

// Z-18 — Acordo digital: K55 (13 cláusulas travadas) + K57 (aceite eletrônico) +
// download .txt + histórico de versões (K56) + MoneyHighlight + links do ciclo.
import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  Card, CardTitle, Caption, Button, StatusPill, EmptyState, FixedNotice, Modal, MoneyHighlight, toast,
  ScreenTitle,
} from "@/components/kit";
import { TXT, JANELAS } from "@/lib/constants";
import { useApp, useContratanteAtual } from "@/lib/store";
import { brl, dataBR, dataHoraBR, nowISO } from "@/lib/utils";
import { clausulasDoAcordo, acordoTextoDownload } from "../../_components/clausulas";
import { AgreementViewer, ElectronicAcceptSheet, VersionDiff } from "../../_components/kit-extra";
import type { AceiteEletronico } from "@/lib/types";

export default function AcordoPage() {
  const params = useParams<{ id: string }>();
  const db = useApp((s) => s.db);
  const update = useApp((s) => s.update);
  const contratante = useContratanteAtual();
  const [confirmar, setConfirmar] = React.useState(false);

  const acordo = db.acordos.find((a) => a.id === params?.id);
  const naoMeu = !!acordo && !!contratante && acordo.contratanteId !== contratante.id;

  if (!acordo || naoMeu) {
    return (
      <AppShell app="zelo">
        <ScreenTitle className="sr-only">Acordo digital</ScreenTitle>
        <EmptyState titulo="Acordo não encontrado" texto="Este acordo não existe ou pertence a outra conta." acao={{ href: "/zelo/solicitacoes", label: "Voltar aos pedidos" }} />
      </AppShell>
    );
  }

  const pro = db.profissionais.find((p) => p.id === acordo.profissionalId);
  const imovel = db.imoveis.find((i) => i.id === acordo.imovelId);
  const clausulas = clausulasDoAcordo(acordo, contratante, pro, imovel);
  const pagamento = db.pagamentos.find((p) => p.acordoId === acordo.id);

  const aceitar = () => {
    if (!contratante) return;
    const aceite: AceiteEletronico = {
      parte: "contratante",
      dataHora: nowISO(),
      origemRede: "Rede local (demonstração)",
      aparelho: "Navegador atual",
      versao: `v${acordo.versao}`,
      resumo: "sha256:" + Math.abs(hashTexto(JSON.stringify(clausulas))).toString(16).slice(0, 12),
      codigo: String(Math.floor(100000 + Math.random() * 900000)),
    };
    update("acordos", acordo.id, { aceiteContratante: aceite });
    setConfirmar(false);
    toast.sucesso("Aceite registrado. O contato da profissional fica liberado na tela do atendimento.");
  };

  const baixar = () => {
    const texto = acordoTextoDownload(clausulas, acordo, contratante?.nomeExibicao ?? "Contratante", pro?.nomeExibicao ?? "Profissional");
    const blob = new Blob([texto], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `acordo-zelo-${acordo.id}-v${acordo.versao}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.sucesso("Download iniciado. O documento fica disponível por 5 anos.");
  };

  // C118 ([2.12.0]): formatação monetária padrão pt-BR (brl) nos dois regimes
  const valor = acordo.valorTotalMin === acordo.valorTotalMax ? brl(acordo.valorTotalMin) : `${brl(acordo.valorTotalMin)} – ${brl(acordo.valorTotalMax)}`;

  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="flex items-start justify-between gap-2 mb-6">
          <div>
            <ScreenTitle>Acordo digital — {pro?.nomeExibicao ?? "—"}</ScreenTitle>
            <Caption className="mt-1.5">Versão {acordo.versao} · criado em {dataHoraBR(acordo.criadoEm)}</Caption>
          </div>
          <StatusPill estado={acordo.estado} />
        </div>

        <Card className="space-y-2" highlight="primary">
          <CardTitle>Valor e data</CardTitle>
          <MoneyHighlight>{valor}</MoneyHighlight>
          <p className="text-sm text-muted-foreground">
            {dataBR(acordo.data)} · janela da {(JANELAS.find((j) => j.id === acordo.janela)?.nome ?? acordo.janela).toLowerCase()} · duração estimada {acordo.duracaoEstimada} h · {acordo.meioPagamento}
          </p>
          <FixedNotice>{TXT.naoCustodia}</FixedNotice>
          {/* PRD §22.12 — acordo: aviso obrigatório de não-processamento de valores */}
          <FixedNotice>{TXT.semAmbientePagamento}</FixedNotice>
        </Card>

        {/* AD-50 — paridade com A-09 (ALIADA): ZELO também declara o aceite pendente */}
        {(!acordo.aceiteProfissional || !acordo.aceiteContratante) && (
          <FixedNotice tone="warning">
            Falta aceite bilateral nesta versão. Até o novo aceite das duas partes, o conteúdo alterado aguarda confirmação.
          </FixedNotice>
        )}

        <Card className="space-y-2">
          <CardTitle>Cláusulas do acordo</CardTitle>
          <Caption>As cláusulas estruturais 1 a 13 são imutáveis. A personalização restringe-se à cláusula 6 e às descrições operacionais da cláusula 2.</Caption>
          <AgreementViewer clausulas={clausulas} />
        </Card>

        <Card className="space-y-3">
          <CardTitle>Aceites eletrônicos</CardTitle>
          <ElectronicAcceptSheet aceite={acordo.aceiteProfissional} />
          <ElectronicAcceptSheet aceite={acordo.aceiteContratante} />
          {!acordo.aceiteContratante && (
            <Button onClick={() => setConfirmar(true)}>Aceitar acordo</Button>
          )}
          {acordo.aceiteContratante && (
            <Caption>Seu aceite está registrado. O endereço exato do imóvel e o contato da profissional ficam visíveis na tela do atendimento.</Caption>
          )}
        </Card>

        <Card className="space-y-2">
          <CardTitle>Histórico de versões</CardTitle>
          <VersionDiff versoes={acordo.historicoVersoes.map((v) => ({ versao: v.versao, motivo: v.motivo, momento: v.momento }))} />
        </Card>

        <div className="grid gap-2 sm:grid-cols-2">
          <Link href={`/zelo/atendimento/${acordo.id}`}><Button variant="secondary" className="w-full">Atendimento</Button></Link>
          <Link href={`/zelo/atendimento/${acordo.id}/quitacao`}><Button variant="secondary" className="w-full">Quitação</Button></Link>
          <Link href={`/zelo/acordo/${acordo.id}/cancelamento`}><Button variant="outline" className="w-full">Cancelamento</Button></Link>
          <Link href={`/zelo/acordo/${acordo.id}/divergencia`}><Button variant="outline" className="w-full">Divergência</Button></Link>
        </div>

        <Button onClick={baixar}>Baixar documento (.txt)</Button>
        <Caption>Disponível por 5 anos após a conclusão, inclusive após cancelamento de assinatura ou exclusão de conta.</Caption>
        {pagamento && (
          <Caption>Estado do pagamento: declaratório, acompanhado na tela de quitação.</Caption>
        )}
      </div>

      <Modal
        open={confirmar}
        onClose={() => setConfirmar(false)}
        titulo="Aceite eletrônico"
        actions={
          <>
            <Button onClick={aceitar}>Confirmar aceite</Button>
            <Button variant="secondary" onClick={() => setConfirmar(false)}>Voltar</Button>
          </>
        }
      >
        <p className="text-sm text-muted-foreground">
          Será registrado: data e hora, origem de rede, identificador do aparelho, versão do documento, resumo do conteúdo e código de confirmação enviado ao telefone confirmado da conta (código de demonstração). O aceite eletrônico não é certificado digital qualificado; a força probatória decorre do aceite mútuo do meio.
        </p>
      </Modal>
    </AppShell>
  );
}

function hashTexto(t: string): number {
  let h = 0;
  for (let i = 0; i < t.length; i++) h = (Math.imul(31, h) + t.charCodeAt(i)) | 0;
  return h;
}
