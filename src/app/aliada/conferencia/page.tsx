"use client";

// A-48 — Conferência documental: rota inexistente fora do plano anual pago com
// primeira cobrança confirmada (404 por ausência estrutural, nunca aviso de bloqueio).
// Sem biometria, sem vídeo, sem segunda imagem. Resultado não expira.
import * as React from "react";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  Avatar,
  Badge,
  Button,
  Caption,
  Card,
  CardTitle,
  DocumentSeal,
  Field,
  FixedNotice,
  Input,
  ScreenTitle,
  SectionTitle,
  StatusPill,
  toast,
} from "@/components/kit";
import { K } from "@/lib/constants";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { dataHoraBR } from "@/lib/utils";
import type { FilaConferenciaItem } from "@/lib/types";

export default function ConferenciaPage() {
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

  // Interdição estrutural: o fluxo não existe fora do anual pago com primeira cobrança confirmada.
  const elegivel = pro.plano.id === "pro_anual" && pro.plano.primeiraCobrancaConfirmada === true;
  if (!elegivel) notFound();

  return <Painel pro={pro} item={db.filaConferencia.filter((f) => f.profissionalId === pro.id).slice(-1)[0]} />;
}

function Painel({
  pro,
  item,
}: {
  pro: NonNullable<ReturnType<typeof useProfissionalAtual>>;
  item?: FilaConferenciaItem;
}) {
  const add = useApp((s) => s.add);
  const update = useApp((s) => s.update);

  const [arquivo, setArquivo] = React.useState("");

  const estado = item?.estado ?? "nao_enviado";

  function enviar() {
    if (!arquivo) { toast.erro("Selecione a imagem do documento com foto para registrar o envio."); return; }
    const prazo = new Date();
    prazo.setHours(prazo.getHours() + K.conferenciaAlvoHoras);
    add("filaConferencia", {
      profissionalId: pro.id,
      documentoEnviado: true,
      estado: "em_analise",
      enviadoEm: new Date().toISOString(),
      prazoAlvo: prazo.toISOString(),
    });
    update("profissionais", pro.id, { conferencia: "em_analise" });
    toast.sucesso("Documento enviado para a fila humana de conferência.");
    setArquivo("");
  }

  function reenviar() {
    const prazo = new Date();
    prazo.setHours(prazo.getHours() + K.conferenciaAlvoHoras);
    add("filaConferencia", {
      profissionalId: pro.id,
      documentoEnviado: true,
      estado: "em_analise",
      enviadoEm: new Date().toISOString(),
      prazoAlvo: prazo.toISOString(),
    });
    update("profissionais", pro.id, { conferencia: "em_analise" });
    toast.sucesso("Reenvio registrado em um toque, sem limite de tentativas.");
  }

  function simularDemo() {
    if (!item) return;
    const proximo = item.estado === "em_analise" ? "conferida" : item.estado === "conferida" ? "rejeitada" : "em_analise";
    update("filaConferencia", item.id, {
      estado: proximo,
      motivoRejeicao: proximo === "rejeitada" ? "Bordas do documento ilegíveis: reenvie com o documento completo e sem reflexo." : undefined,
    });
    update("profissionais", pro.id, { conferencia: proximo === "conferida" ? "conferida" : proximo === "em_analise" ? "em_analise" : "nao_conferida" });
    toast.info(
      proximo === "conferida"
        ? "Demonstração: conferência concluída. Selo emitido; a imagem é eliminada em 30 dias."
        : proximo === "rejeitada"
          ? "Demonstração: rejeição com motivo específico. Reenvio em um toque disponível."
          : "Demonstração: retorno para em análise."
    );
  }

  return (
    <div className="space-y-4">
      <ScreenTitle>Conferência documental</ScreenTitle>
      <Caption className="mt-1.5 mb-6">
        Validação documental estática básica, exclusiva do plano anual pago. Uma pessoa da equipe confere a
        legibilidade do documento e a correspondência visual com a foto de rosto já cadastrada.
      </Caption>

      <Card highlight="amber">
        <CardTitle>O que este fluxo não faz</CardTitle>
        <Caption className="mt-1">
          Não há extração biométrica, não há comparação algorítmica de semelhança, não há chamada de vídeo e não há
          segunda imagem ou arquivo de evidência adicional. A foto de comparação é a de rosto já existente no perfil.
        </Caption>
      </Card>

      <SectionTitle>Estado atual</SectionTitle>
      <Card>
        <div className="flex flex-wrap items-center gap-3">
          {estado === "conferida" ? (
            <StatusPill estado="conferida" />
          ) : estado === "em_analise" ? (
            <StatusPill estado="em_analise" />
          ) : estado === "rejeitada" ? (
            <Badge variant="erro">Rejeitada</Badge>
          ) : (
            <StatusPill estado="nao_conferida" />
          )}
          {item && <Caption>Enviado em {dataHoraBR(item.enviadoEm)}</Caption>}
        </div>
        {estado === "conferida" && (
          <div className="mt-3 space-y-2">
            <DocumentSeal />
            <Caption>O resultado não expira: não existe prazo de vigência, aviso de vencimento ou revalidação periódica.</Caption>
            <Caption>A imagem do documento é eliminada em até 30 dias; guarda-se apenas resultado, data e responsável.</Caption>
          </div>
        )}
        {estado === "em_analise" && (
          <Caption className="mt-2">
            Prazo-alvo de 24 horas úteis; prazo máximo de 48 horas úteis. Nenhuma contagem regressiva é exibida aqui.
          </Caption>
        )}
        {estado === "rejeitada" && (
          <div className="mt-2 space-y-2">
            <p className="text-sm text-destructive-texto" role="alert">
              Motivo específico: {item?.motivoRejeicao ?? "documento ilegível"}
            </p>
            <Button variant="secondary" onClick={reenviar}>Reenviar em um toque</Button>
          </div>
        )}
      </Card>

      {estado !== "conferida" && (
        <Card>
          <CardTitle>Comparação do que será conferido</CardTitle>
          <Caption className="mt-1">
            Lado a lado: a imagem do documento que você envia e a foto de rosto já cadastrada no perfil. Nenhuma
            segunda imagem é criada.
          </Caption>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="flex flex-col items-center gap-2 rounded-lg border border-border bg-surface p-4">
              {arquivo ? (
                <div className="flex h-32 w-full items-center justify-center rounded-lg border border-border bg-elevated text-center text-sm text-muted-foreground">
                  <span className="px-2 break-all">{arquivo}</span>
                </div>
              ) : (
                <div className="flex h-32 w-full items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted-foreground">
                  Imagem do documento
                </div>
              )}
              <Caption>Documento oficial com foto</Caption>
            </div>
            <div className="flex flex-col items-center gap-2 rounded-lg border border-border bg-surface p-4">
              <div className="flex h-32 w-full items-center justify-center rounded-lg border border-border bg-elevated">
                <Avatar nome={pro.nomeExibicao} foto={pro.fotoRosto} size={96} />
              </div>
              <Caption>Foto de rosto já cadastrada</Caption>
            </div>
          </div>
          <div className="mt-3 space-y-3">
            <Field label="Imagem do documento oficial com foto" help="Registro simulado do envio nesta demonstração.">
              <Input type="file" accept="image/*" onChange={(e) => setArquivo(e.target.files?.[0]?.name ?? "")} />
            </Field>
            {estado === "em_analise" && (
              <FixedNotice>Um envio está em análise. Novo envio só é necessário se o resultado for rejeição com motivo específico.</FixedNotice>
            )}
            {estado !== "em_analise" && <Button onClick={enviar}>Enviar para conferência</Button>}
          </div>
        </Card>
      )}

      {item && (
        <Card>
          <CardTitle>Simulador da fila (demonstração)</CardTitle>
          <Caption className="mt-1">
            Alterna o estado da fila entre em análise, conferida e rejeitada para você ver os três desfechos.
          </Caption>
          <div className="mt-3">
            <Button variant="outline" onClick={simularDemo}>Simular resultado da fila (demo)</Button>
          </div>
        </Card>
      )}
    </div>
  );
}
