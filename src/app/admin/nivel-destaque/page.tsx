"use client";

// AD-20 — Nível de destaque (Gestor/SuperAdmin): ÚNICA exceção auditável de alteração
// manual de estado da profissional. Motivo obrigatório de lista pré-aprovada (K67)
// com os critérios do §9.2 + justificativa; grava nivelMotivo e trilha imutável.
// Zero rebaixamento por decurso de prazo (texto fixo).
import * as React from "react";
import { AdminShell, Providers } from "@/components/shell";
import { AdminGuard, gravarTrilha, rotuloAutor, RodapeInterdicoes, useAdminAtual } from "@/app/admin/_admin/guard";
import { MotiveRequiredSelect, type MotivoOpcao } from "@/app/admin/_admin/motive-required-select";
import { Button, Card, Field, FixedNotice, ScreenTitle, SectionTitle, Segmented, Select, toast, Caption } from "@/components/kit";
import { useApp, useProfissionaisMutations } from "@/lib/store";
import { dataHoraBR } from "@/lib/utils";
import type { Nivel } from "@/lib/types";

const MOTIVOS_NIVEL: MotivoOpcao[] = [
  {
    value: "reputacao_historica",
    label: "Reputação consolidada — via histórica",
    ajuda: "Mais de 50 avaliações com média igual ou superior a 4,8, de contratantes distintos com acordo concluído.",
  },
  {
    value: "reputacao_recente",
    label: "Reputação consolidada — via recente",
    ajuda: "30 avaliações ou mais nos últimos 12 meses, com média igual ou superior a 4,8.",
  },
  {
    value: "tempo_de_casa",
    label: "Tempo de casa",
    ajuda: "Mais de 12 meses de atividade contínua sem ocorrência grave registrada.",
  },
  {
    value: "parceria_estrategica",
    label: "Parceria estratégica",
    ajuda: "Indicação por parceiro comercial validado, com documentação anexada.",
  },
  {
    value: "outro",
    label: "Outro",
    ajuda: "Justificativa textual obrigatória, sujeita a auditoria trimestral.",
  },
];

function NivelDestaque() {
  const db = useApp((s) => s.db);
  const { update, isLoading } = useProfissionaisMutations();
  const admin = useAdminAtual();
  const autor = rotuloAutor(admin);

  const [profissionalId, setProfissionalId] = React.useState("");
  const [novoNivel, setNovoNivel] = React.useState<Nivel | "">("");
  const [modalAberto, setModalAberto] = React.useState(false);

  const profissional = db.profissionais.find((p) => p.id === profissionalId);

  const abrirConfirmacao = () => {
    if (!profissional) {
      toast.erro("Selecione a profissional.");
      return;
    }
    if (!novoNivel) {
      toast.erro("Selecione o nível de destino (1, 2 ou 3).");
      return;
    }
    setModalAberto(true);
  };

  const aplicarNivel = async (motivo: string, justificativa: string) => {
    if (!profissional || !novoNivel) return;
    const rotulo = MOTIVOS_NIVEL.find((m) => m.value === motivo)?.label ?? motivo;
    const nivelMotivo = justificativa ? `${rotulo} — ${justificativa}` : rotulo;
    await update(profissional.id, { nivel: novoNivel, nivelMotivo });
    gravarTrilha(
      (_, __, alvo, antes, depois, motivo) => {
        // A trilha é gravada via API internamente pelo update
        console.log("[Trilha]", alvo, antes, depois, motivo);
        return "";
      },
      autor,
      `Nível de destaque — ${profissional.nomeExibicao}`,
      `nível ${profissional.nivel}`,
      `nível ${novoNivel}`,
      `${nivelMotivo}. Única exceção auditável de alteração manual de estado da profissional (guarda de 5 anos).`
    );
    toast.sucesso(`Nível de ${profissional.nomeExibicao} alterado para ${novoNivel}, com motivo registrado.`);
    setModalAberto(false);
    setNovoNivel("");
  };

  const historicoNiveis = db.trilha.filter((t) => t.alvo.startsWith("Nível de destaque"));

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <ScreenTitle>Nível de destaque</ScreenTitle>
        <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
          Alteração manual do nível (1, 2, 3) por Gestor ou SuperAdmin, com motivo obrigatório e registro imutável.
        </Caption>
      </div>

      <FixedNotice tone="warning">
        Esta é a ÚNICA exceção auditável de alteração manual do estado de uma profissional. Não existe rebaixamento,
        ocultação de selo ou perda de posição por decurso de prazo, de qualquer natureza. Nenhum selo possui prazo de
        validade. É proibido usar rebaixamento como punição por recusa, cancelamento, nota baixa isolada, inatividade
        ou baixo faturamento.
      </FixedNotice>

      <Card>
        <div className="space-y-4">
          <Field label="Profissional" required>
            <Select
              value={profissionalId}
              onChange={(e) => setProfissionalId(e.target.value)}
              placeholder="Selecione a profissional"
              options={db.profissionais.map((p) => ({ value: p.id, label: `${p.nomeExibicao} — nível atual ${p.nivel}` }))}
              aria-label="Profissional"
            />
          </Field>
          {profissional && (
            <div className="rounded-lg border border-border bg-surface p-3 text-sm">
              <p><span className="font-semibold">Nível atual:</span> {profissional.nivel}</p>
              {profissional.nivelMotivo && (
                <p className="mt-1 text-muted-foreground"><span className="font-semibold">Motivo registrado:</span> {profissional.nivelMotivo}</p>
              )}
            </div>
          )}
          <Field label="Novo nível" required>
            <Segmented
              value={novoNivel === "" ? "0" : String(novoNivel)}
              onChange={(v) => setNovoNivel(v === "0" ? "" : (Number(v) as Nivel))}
              options={[
                { value: "1", label: "Nível 1" },
                { value: "2", label: "Nível 2" },
                { value: "3", label: "Nível 3" },
              ]}
            />
          </Field>
          <p className="text-xs text-muted-foreground">
            Subida ao Nível 2 é automática na confirmação do pagamento; ao Nível 3, manual por Gestor ou topo, ou
            automática quando o critério objetivo é atingido — sempre com registro do motivo.
          </p>
          <Button onClick={abrirConfirmacao} disabled={!profissional || !novoNivel || isLoading(profissionalId)}>
            Registrar novo nível com motivo
          </Button>
        </div>
      </Card>

      <section aria-label="Critérios pré-aprovados do nível 3">
        <SectionTitle className="mb-2">Lista pré-aprovada de motivos</SectionTitle>
        <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
          {MOTIVOS_NIVEL.map((m) => (
            <li key={m.value}>
              <span className="font-semibold text-foreground">{m.label}</span> — {m.ajuda}
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Histórico de níveis">
        <SectionTitle className="mb-2">Histórico na trilha (guarda de 5 anos)</SectionTitle>
        <ul className="space-y-2">
          {historicoNiveis.length === 0 && <p className="text-sm text-muted-foreground">Nenhuma alteração manual nesta sessão.</p>}
          {historicoNiveis
            .slice()
            .sort((a, b) => b.dataHora.localeCompare(a.dataHora))
            .map((t) => (
              <li key={t.id} className="rounded-lg border border-border bg-elevated p-3 text-sm">
                <p className="font-semibold">{t.alvo}</p>
                <p className="text-muted-foreground">
                  {t.estadoAnterior} → {t.estadoNovo} · {dataHoraBR(t.dataHora)} · {t.autor}
                </p>
                <p className="mt-1">{t.motivo}</p>
              </li>
            ))}
        </ul>
      </section>

      <MotiveRequiredSelect
        open={modalAberto}
        onClose={() => setModalAberto(false)}
        titulo={`Registrar nível ${novoNivel ?? ""} de ${profissional?.nomeExibicao ?? ""}`}
        descricao="Motivo obrigatório da lista pré-aprovada; para Outro, a justificativa textual é obrigatória."
        motivos={MOTIVOS_NIVEL}
        exigirJustificativaSeOutro
        rotuloConfirmar="Aplicar nível"
        onConfirmar={aplicarNivel}
      />

      <RodapeInterdicoes />
    </div>
  );
}

export default function AdminNivelDestaque() {
  return (
    <Providers>
      <AdminShell>
        <AdminGuard>
          <NivelDestaque />
        </AdminGuard>
      </AdminShell>
    </Providers>
  );
}