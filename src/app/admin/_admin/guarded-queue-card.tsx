"use client";

// K70 GuardedQueueCard — item de fila humana com prazo útil, visualização lado a lado
// (documento + foto de rosto, placeholders SVG), motivo específico de rejeição via K67
// e reenvio em um toque. Nunca exibe dado pessoal de não-usuário nem credencial de acesso.
import * as React from "react";
import { Button, Card, Field, Modal, Select, StatusPill, Textarea } from "@/components/kit";
import { dataHoraBR } from "@/lib/utils";
import type { MotivoOpcao } from "./motive-required-select";
import { cn } from "@/lib/utils";

/** Placeholder SVG do documento enviado (demo — a plataforma não hospeda imagem de ambiente). */
function DocumentoPlaceholder() {
  return (
    <svg viewBox="0 0 160 200" role="img" aria-label="Prévia do documento enviado (imagem de demonstração)" className="h-full w-full rounded-lg border border-border bg-surface">
      <rect x="16" y="14" width="128" height="172" rx="6" fill="var(--elevated)" stroke="var(--border)" />
      <rect x="30" y="30" width="100" height="14" rx="3" fill="var(--border)" />
      <rect x="30" y="54" width="46" height="56" rx="4" fill="var(--primary-soft)" stroke="var(--primary)" />
      <circle cx="53" cy="74" r="13" fill="var(--primary)" opacity="0.55" />
      <path d="M38 92c4-9 26-9 30 0" fill="var(--primary)" opacity="0.55" />
      <rect x="84" y="58" width="44" height="8" rx="2" fill="var(--border)" />
      <rect x="84" y="72" width="44" height="8" rx="2" fill="var(--border)" />
      <rect x="84" y="86" width="30" height="8" rx="2" fill="var(--border)" />
      <rect x="30" y="122" width="100" height="8" rx="2" fill="var(--border)" />
      <rect x="30" y="136" width="100" height="8" rx="2" fill="var(--border)" />
      <rect x="30" y="150" width="64" height="8" rx="2" fill="var(--border)" />
      <text x="80" y="182" textAnchor="middle" fontSize="9" fill="var(--muted-foreground)">Documento (demo)</text>
    </svg>
  );
}

/** Placeholder SVG da foto de rosto cadastrada (demo). */
function RostoPlaceholder({ nome }: { nome: string }) {
  const iniciais = nome
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
  return (
    <svg viewBox="0 0 160 200" role="img" aria-label={`Foto de rosto cadastrada de ${nome} (imagem de demonstração)`} className="h-full w-full rounded-lg border border-border bg-surface">
      <rect x="16" y="14" width="128" height="172" rx="6" fill="var(--elevated)" stroke="var(--border)" />
      <circle cx="80" cy="82" r="34" fill="var(--magenta)" opacity="0.28" />
      <circle cx="80" cy="82" r="26" fill="var(--primary)" opacity="0.5" />
      <text x="80" y="90" textAnchor="middle" fontSize="22" fontWeight="700" fill="var(--primary-foreground)">{iniciais}</text>
      <rect x="40" y="130" width="80" height="8" rx="2" fill="var(--border)" />
      <rect x="52" y="144" width="56" height="8" rx="2" fill="var(--border)" />
      <text x="80" y="182" textAnchor="middle" fontSize="9" fill="var(--muted-foreground)">Foto de rosto (demo)</text>
    </svg>
  );
}

interface GuardedQueueCardProps {
  titulo: string;
  subtitulo?: string;
  nomeProfissional: string;
  estado: "em_analise" | "conferida" | "rejeitada";
  motivoRejeicao?: string;
  enviadoEm: string;
  /** Texto factual do prazo, sem cor de urgência e sem contador regressivo. */
  prazoTexto: string;
  responsavel?: string;
  motivosRejeicao: MotivoOpcao[];
  onConferir: () => void;
  onRejeitar: (motivo: string, justificativa: string) => void;
  /** Reenvio em um toque — presente apenas quando a fila suporta reenvio. */
  onReenvio?: () => void;
  rotuloConferir?: string;
}

export function GuardedQueueCard({
  titulo,
  subtitulo,
  nomeProfissional,
  estado,
  motivoRejeicao,
  enviadoEm,
  prazoTexto,
  responsavel,
  motivosRejeicao,
  onConferir,
  onRejeitar,
  onReenvio,
  rotuloConferir = "Conferir",
}: GuardedQueueCardProps) {
  const [rejeitarAberto, setRejeitarAberto] = React.useState(false);
  const [motivo, setMotivo] = React.useState("");
  const [justificativa, setJustificativa] = React.useState("");
  const [erro, setErro] = React.useState<string | undefined>(undefined);

  const confirmarRejeicao = () => {
    if (!motivo) {
      setErro("Selecione o motivo específico da rejeição. A submissão sem motivo é bloqueada.");
      return;
    }
    setErro(undefined);
    onRejeitar(motivo, justificativa.trim());
    setRejeitarAberto(false);
    setMotivo("");
    setJustificativa("");
  };

  return (
    <Card highlight={estado === "rejeitada" ? "amber" : "none"}>
      <div className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="font-heading text-base font-semibold">{titulo}</p>
            {subtitulo && <p className="text-sm text-muted-foreground">{subtitulo}</p>}
          </div>
          <StatusPill estado={estado} />
        </div>

        <div className="grid grid-cols-2 gap-3" aria-label="Visualização do documento e da foto de rosto, lado a lado">
          <DocumentoPlaceholder />
          <RostoPlaceholder nome={nomeProfissional} />
        </div>
        <p className="text-xs text-muted-foreground">
          Conferência visual de legibilidade do documento e de correspondência com a foto de rosto. Imagens de
          demonstração — a plataforma não hospeda imagem de ambiente de imóvel.
        </p>

        <div className="grid gap-1 text-sm">
          <p><span className="font-semibold">Enviado em:</span> {dataHoraBR(enviadoEm)}</p>
          <p><span className="font-semibold">Prazo:</span> {prazoTexto}</p>
          {responsavel && <p><span className="font-semibold">Responsável pela decisão:</span> {responsavel}</p>}
        </div>

        {estado === "rejeitada" && motivoRejeicao && (
          <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm" role="note">
            <p className="font-semibold">Rejeição registrada</p>
            <p className="text-muted-foreground">Motivo: {motivoRejeicao}</p>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {estado === "em_analise" && (
            <>
              <Button onClick={onConferir}>{rotuloConferir}</Button>
              <Button variant="danger" onClick={() => setRejeitarAberto(true)}>Rejeitar com motivo</Button>
            </>
          )}
          {estado === "rejeitada" && onReenvio && (
            <Button onClick={onReenvio}>Registrar reenvio em um toque</Button>
          )}
          {estado === "conferida" && <p className="text-sm text-muted-foreground">Decisão registrada na trilha imutável.</p>}
        </div>
      </div>

      <Modal open={rejeitarAberto} onClose={() => setRejeitarAberto(false)} titulo="Rejeitar com motivo específico">
        <div className="space-y-4">
          <Field label="Motivo específico (lista pré-aprovada)" required error={erro} htmlFor={`motivo-rejeicao-${titulo}`}>
            <Select
              id={`motivo-rejeicao-${titulo}`}
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Selecione o motivo"
              options={motivosRejeicao.map((m) => ({ value: m.value, label: m.label }))}
            />
          </Field>
          <Field label="Justificativa livre (opcional)">
            <Textarea value={justificativa} onChange={(e) => setJustificativa(e.target.value)} maxLength={300} aria-label="Justificativa livre" />
          </Field>
          <p className="text-xs text-muted-foreground">
            A rejeição permite reenvio ilimitado pela profissional. O registro entra na trilha imutável com autor,
            data, hora, origem de rede, estado anterior, estado novo e motivo.
          </p>
          <div className={cn("flex flex-col gap-2 sm:flex-row")}>
            <Button variant="secondary" onClick={() => setRejeitarAberto(false)} className="flex-1">Cancelar</Button>
            <Button variant="danger" onClick={confirmarRejeicao} className="flex-1">Confirmar rejeição</Button>
          </div>
        </div>
      </Modal>
    </Card>
  );
}
