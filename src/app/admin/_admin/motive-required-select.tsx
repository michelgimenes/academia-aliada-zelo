"use client";

// K67 MotiveRequiredSelect — modal com lista pré-aprovada de motivos + justificativa textual.
// Bloqueia a submissão sem motivo selecionado (erro abaixo do campo).
import * as React from "react";
import { Button, Field, Modal, Select, Textarea } from "@/components/kit";

export interface MotivoOpcao {
  value: string;
  label: string;
  /** Critério objetivo exibido junto ao motivo (ex.: §9.2). */
  ajuda?: string;
}

interface MotiveRequiredSelectProps {
  open: boolean;
  onClose: () => void;
  titulo: string;
  descricao?: string;
  motivos: MotivoOpcao[];
  rotuloJustificativa?: string;
  /** Exige justificativa textual quando o motivo selecionado é "outro". */
  exigirJustificativaSeOutro?: boolean;
  rotuloConfirmar?: string;
  onConfirmar: (motivo: string, justificativa: string) => void;
}

export function MotiveRequiredSelect({
  open,
  onClose,
  titulo,
  descricao,
  motivos,
  rotuloJustificativa = "Justificativa textual (opcional)",
  exigirJustificativaSeOutro,
  rotuloConfirmar = "Confirmar",
  onConfirmar,
}: MotiveRequiredSelectProps) {
  const [motivo, setMotivo] = React.useState("");
  const [justificativa, setJustificativa] = React.useState("");
  const [erro, setErro] = React.useState<string | undefined>(undefined);

  React.useEffect(() => {
    if (open) {
      setMotivo("");
      setJustificativa("");
      setErro(undefined);
    }
  }, [open]);

  const confirmar = () => {
    if (!motivo) {
      setErro("Selecione um motivo da lista pré-aprovada. A submissão sem motivo é bloqueada.");
      return;
    }
    if (exigirJustificativaSeOutro && motivo === "outro" && justificativa.trim().length < 10) {
      setErro("Para o motivo Outro, escreva a justificativa textual (mínimo de 10 caracteres). Ela fica sujeita a auditoria trimestral.");
      return;
    }
    setErro(undefined);
    onConfirmar(motivo, justificativa.trim());
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} titulo={titulo}>
      {descricao && <p className="mb-3 text-sm text-muted-foreground">{descricao}</p>}
      <div className="space-y-4">
        <Field label="Motivo (lista pré-aprovada)" required error={erro} htmlFor="motivo-required-select">
          <Select
            id="motivo-required-select"
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            placeholder="Selecione o motivo"
            options={motivos.map((m) => ({ value: m.value, label: m.label }))}
          />
        </Field>
        {motivo && (
          <p className="text-sm text-muted-foreground" role="note">
            {motivos.find((m) => m.value === motivo)?.ajuda}
          </p>
        )}
        <Field label={rotuloJustificativa} help={exigirJustificativaSeOutro ? "Obrigatória quando o motivo é Outro." : undefined}>
          <Textarea
            value={justificativa}
            onChange={(e) => setJustificativa(e.target.value)}
            maxLength={500}
            aria-label={rotuloJustificativa}
          />
        </Field>
        <p className="text-xs text-muted-foreground">
          A ação fica registrada na trilha imutável com autor, data, hora, origem de rede e motivo.
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button variant="secondary" onClick={onClose} className="flex-1">Cancelar</Button>
          <Button onClick={confirmar} className="flex-1">{rotuloConfirmar}</Button>
        </div>
      </div>
    </Modal>
  );
}
