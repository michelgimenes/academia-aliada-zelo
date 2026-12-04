"use client";

// A-41 — Serviços regulados (E7/E9): declaração de habilitação, upload simulado
// de licença, estado da conferência e avisos obrigatórios.
import * as React from "react";
import Link from "next/link";
import { AppShell } from "@/components/shell";
import {
  Badge,
  Button,
  Caption,
  Card,
  CardTitle,
  FactualLabel,
  Field,
  FixedNotice,
  Input,
  ScreenTitle,
  SectionTitle,
  StatusPill,
  ToggleDeclaracao,
  toast,
} from "@/components/kit";
import type { DB } from "@/lib/types";
import { useApp, useProfissionalAtual } from "@/lib/store";
import { dataHoraBR } from "@/lib/utils";

type ServicoRegulado = "E7" | "E9";

export default function ReguladosPage() {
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

  return (
    <div className="space-y-4">
      <ScreenTitle>Serviços regulados</ScreenTitle>
      <Caption className="mt-1.5 mb-6">Dedetização e limpeza de fossa exigem declaração de habilitação, envio da licença e conferência humana antes da liberação.</Caption>

      <FixedNotice>
        Dedetização e limpeza de fossa ficam indisponíveis até a conferência humana do documento. Enquanto isso, o seu
        perfil não aparece em buscas que exijam esses serviços.
      </FixedNotice>

      <Card highlight="amber">
        <CardTitle>O que a conferência faz — e o que não faz</CardTitle>
        <Caption className="mt-1">
          A conferência verifica existência e autenticidade aparente do documento. Não constitui certificação de
          qualidade nem atestado de competência técnica. A imagem enviada é eliminada em até 30 dias após a
          conferência; guarda-se apenas resultado, data e responsável.
        </Caption>
      </Card>

      <SectionTitle>Estado das licenças</SectionTitle>
      {(["E7", "E9"] as ServicoRegulado[]).map((servico) => (
        <SecaoLicenca key={servico} servico={servico} pro={pro} fila={db.filaLicencas} />
      ))}

      <Card>
        <CardTitle>Rótulo factual da sua conta</CardTitle>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <StatusPill estado={pro.conferencia} />
          <FactualLabel estado={pro.conferencia} />
        </div>
        <Caption className="mt-2">
          O estado da licença é independente do rótulo factual da conta. Para a conferência documental da identidade,{" "}
          <Link href="/aliada/conferencia" className="font-semibold underline">veja a tela de conferência</Link>.
        </Caption>
      </Card>
    </div>
  );
}

function SecaoLicenca({
  servico,
  pro,
  fila,
}: {
  servico: ServicoRegulado;
  pro: NonNullable<ReturnType<typeof useProfissionalAtual>>;
  fila: DB["filaLicencas"];
}) {
  const add = useApp((s) => s.add);
  const update = useApp((s) => s.update);

  const itens = fila.filter((f) => f.profissionalId === pro.id && f.servico === servico);
  const ultimo = itens.slice(-1)[0];
  const nomeServico = servico === "E7" ? "Dedetização" : "Limpeza de fossa";

  const derivada = pro.servicos[servico] === "faz" && pro.id === "pro_marta" && !ultimo;

  const [declaracao, setDeclaracao] = React.useState(ultimo?.declaracaoHabilitacao ?? false);
  const [arquivo, setArquivo] = React.useState("");

  const estado = derivada ? "conferida" : ultimo?.estado ?? "nao_enviada";

  function enviar() {
    if (!declaracao) { toast.erro("Marque a declaração de habilitação antes de enviar."); return; }
    if (!arquivo) { toast.erro("Selecione o arquivo da licença para registrar o envio."); return; }
    add("filaLicencas", {
      profissionalId: pro.id,
      servico,
      declaracaoHabilitacao: true,
      documentoEnviado: true,
      estado: "em_analise",
      enviadoEm: new Date().toISOString(),
    });
    toast.sucesso("Licença enviada para a fila de conferência humana. Estado atual: em análise.");
    setArquivo("");
  }

  function reenviar() {
    add("filaLicencas", {
      profissionalId: pro.id,
      servico,
      declaracaoHabilitacao: true,
      documentoEnviado: true,
      estado: "em_analise",
      enviadoEm: new Date().toISOString(),
    });
    toast.sucesso("Reenvio registrado em um toque.");
  }

  function simularDemo() {
    if (!ultimo) return;
    const proximo = ultimo.estado === "em_analise" ? "conferida" : ultimo.estado === "conferida" ? "rejeitada" : "em_analise";
    update("filaLicencas", ultimo.id, {
      estado: proximo,
      motivoRejeicao: proximo === "rejeitada" ? "Licença sem nome legível do titular: reenvie com o documento completo." : undefined,
    });
    toast.info(
      proximo === "conferida"
        ? "Demonstração: licença conferida. O serviço fica disponível para seleção; a imagem é eliminada em 30 dias."
        : proximo === "rejeitada"
          ? "Demonstração: rejeição com motivo específico. Reenvio em um toque disponível."
          : "Demonstração: retorno para em análise."
    );
  }

  return (
    <Card highlight={estado === "conferida" ? "primary" : "none"}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <CardTitle>{nomeServico}</CardTitle>
        {estado === "conferida" ? (
          <StatusPill estado="conferida" />
        ) : estado === "em_analise" ? (
          <StatusPill estado="em_analise" />
        ) : estado === "rejeitada" ? (
          <Badge variant="erro">Rejeitada</Badge>
        ) : (
          <StatusPill estado="nao_conferida" />
        )}
      </div>

      {derivada && (
        <Caption className="mt-1">
          Licença conferida no cadastro de demonstração desta conta. {nomeServico} habilitado para seleção.
        </Caption>
      )}

      {estado === "em_analise" && (
        <Caption className="mt-1">
          Enviado em {dataHoraBR(ultimo?.enviadoEm)}. A conferência é humana; não há prazo exibido como contagem.
        </Caption>
      )}
      {estado === "conferida" && !derivada && (
        <Caption className="mt-1">Conferida em {dataHoraBR(ultimo?.enviadoEm)}. A imagem do documento é eliminada em até 30 dias.</Caption>
      )}
      {estado === "rejeitada" && (
        <div className="mt-2 space-y-2">
          <p className="text-sm text-destructive-texto" role="alert">Motivo específico: {ultimo?.motivoRejeicao ?? "documento ilegível"}</p>
          <Button variant="secondary" onClick={reenviar}>Reenviar em um toque</Button>
        </div>
      )}

      {estado !== "conferida" && (
        <div className="mt-3 space-y-3">
          <ToggleDeclaracao
            titulo="Declaro habilitação técnica para este serviço"
            texto="Declaração sua, sob sua responsabilidade, de que possui habilitação para executar o serviço regulado."
            checked={declaracao}
            onChange={setDeclaracao}
          />
          <Field label="Documento da licença" help="Registro simulado do envio: apenas o nome do arquivo fica registrado nesta demonstração.">
            <Input
              type="file"
              accept="image/*,application/pdf"
              onChange={(e) => setArquivo(e.target.files?.[0]?.name ?? "")}
            />
          </Field>
          {arquivo && <Caption>Arquivo registrado: {arquivo}</Caption>}
          <Button onClick={enviar}>Enviar para conferência</Button>
        </div>
      )}

      {ultimo && (
        <div className="mt-3 rounded-lg border border-border bg-surface p-3">
          <Caption>Simulador da fila (demonstração): alterna o estado entre em análise, conferida e rejeitada.</Caption>
          <div className="mt-2">
            <Button variant="outline" onClick={simularDemo}>Simular resultado da fila (demo)</Button>
          </div>
        </div>
      )}
    </Card>
  );
}
