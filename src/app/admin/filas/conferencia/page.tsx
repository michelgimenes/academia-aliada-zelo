"use client";

// AD-04 — Fila de conferência documental (Gestor/SuperAdmin; 404 para outros papéis).
// K70 GuardedQueueCard: prazo útil, documento + foto de rosto lado a lado, motivo específico
// de rejeição (K67) e reenvio em um toque. Taxa de rejeição com alerta em 20%.
// Zero dado individual de prontidão; nada de credencial de acesso ao imóvel.
import * as React from "react";
import { AdminShell, Providers } from "@/components/shell";
import { AdminGuard, gravarTrilha, rotuloAutor, RodapeInterdicoes, useAdminAtual } from "@/app/admin/_admin/guard";
import { AdminTable } from "@/app/admin/_admin/admin-table";
import { GuardedQueueCard } from "@/app/admin/_admin/guarded-queue-card";
import { Badge, FixedNotice, ScreenTitle, toast, WarningCard, Caption } from "@/components/kit";
import { useApp, useCollection, useFilaConferenciaMutations, useProfissionaisMutations } from "@/lib/store";
import { K } from "@/lib/constants";
import { dataHoraBR } from "@/lib/utils";
import { MotivoOpcao } from "@/app/admin/_admin/motive-required-select";

const MOTIVOS_REJEICAO: MotivoOpcao[] = [
  { value: "ilegivel", label: "Documento ilegível", ajuda: "Legibilidade insuficiente dos dados do documento oficial." },
  { value: "foto_nao_corresponde", label: "Foto não corresponde", ajuda: "A foto de rosto não corresponde visualmente à pessoa do documento." },
  { value: "documento_vencido", label: "Documento vencido", ajuda: "A validade do documento informada está expirada." },
];

function FilaConferencia() {
  const itens = useCollection("filaConferencia");
  const { update: updateFila, isLoading: isLoadingFila } = useFilaConferenciaMutations();
  const { update: updateProfissional } = useProfissionaisMutations();
  const admin = useAdminAtual();
  const autor = rotuloAutor(admin);
  const db = useApp((s) => s.db);

  const total = itens.length;
  const rejeitadas = itens.filter((i) => i.estado === "rejeitada").length;
  const taxa = total > 0 ? Math.round((rejeitadas / total) * 1000) / 10 : 0;
  const taxaAcima = taxa > K.conferenciaAlertaRejeicao;

  const nomeProfissional = (id: string) => db.profissionais.find((p) => p.id === id)?.nomeExibicao ?? "—";

  const conferir = async (itemId: string) => {
    const item = itens.find((i) => i.id === itemId);
    if (!item || !admin) return;
    await updateFila(itemId, { estado: "conferida", responsavel: admin.nome });
    await updateProfissional(item.profissionalId, { conferencia: "conferida" });
    gravarTrilha(
      updateFila,
      autor,
      `Conferência documental — ${nomeProfissional(item.profissionalId)}`,
      item.estado,
      "conferida",
      "Legibilidade do documento confirmada e correspondência visual com a foto de rosto. Prazo-alvo dentro de 24 horas úteis."
    );
    toast.sucesso("Documento conferido. Selo de identidade confirmada fica visível no perfil.");
  };

  const rejeitar = async (itemId: string, motivo: string, justificativa: string) => {
    const item = itens.find((i) => i.id === itemId);
    if (!item || !admin) return;
    const rotuloMotivo = MOTIVOS_REJEICAO.find((m) => m.value === motivo)?.label ?? motivo;
    const motivoCompleto = justificativa ? `${rotuloMotivo} — ${justificativa}` : rotuloMotivo;
    await updateFila(itemId, { estado: "rejeitada", motivoRejeicao: motivoCompleto, responsavel: admin.nome });
    await updateProfissional(item.profissionalId, { conferencia: "nao_conferida" });
    gravarTrilha(
      updateFila,
      autor,
      `Conferência documental — ${nomeProfissional(item.profissionalId)}`,
      item.estado,
      "rejeitada",
      motivoCompleto
    );
    toast.erro("Rejeição registrada. A profissional pode reenviar o documento (reenvio ilimitado).");
  };

  const reenviar = async (itemId: string) => {
    const item = itens.find((i) => i.id === itemId);
    if (!item) return;
    const novoPrazo = new Date(Date.now() + K.conferenciaAlvoHoras * 3600000).toISOString();
    await updateFila(itemId, {
      estado: "em_analise",
      motivoRejeicao: undefined,
      enviadoEm: new Date().toISOString(),
      prazoAlvo: novoPrazo,
      responsavel: undefined,
    });
    await updateProfissional(item.profissionalId, { conferencia: "em_analise" });
    gravarTrilha(
      updateFila,
      autor,
      `Conferência documental — ${nomeProfissional(item.profissionalId)} (reenvio)`,
      "rejeitada",
      "em_analise",
      "Reenvio registrado em um toque, com novo prazo-alvo de 24 horas úteis."
    );
    toast.info("Reenvio registrado. Item de volta à fila em análise.");
  };

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <ScreenTitle>Fila de conferência documental</ScreenTitle>
        <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
          Única fila do sistema, restrita a assinantes anuais com primeira cobrança confirmada. Solicitações de contas
          gratuitas ou em experiência são recusadas na origem e não chegam à fila.
        </Caption>
      </div>

      <FixedNotice>
        Prazo-alvo de {K.conferenciaAlvoHoras} horas úteis, máximo de {K.conferenciaMaxHoras}. A conferência é visual:
        legibilidade do documento oficial com foto e correspondência com a foto de rosto cadastrada. Não há checagem de
        antecedentes, não há biometria, e o resultado não garante conduta futura.
      </FixedNotice>

      <section aria-label="Indicador de taxa de rejeição">
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant={taxaAcima ? "erro" : "ativo"}>
            Taxa de rejeição da fila: {taxa}% ({rejeitadas} de {total})
          </Badge>
          <span className="text-sm text-muted-foreground">Alerta ao ultrapassar {K.conferenciaAlertaRejeicao}% dos envios — portão de capacidade antes de escalar a aquisição.</span>
        </div>
        {taxaAcima && (
          <WarningCard className="mt-3">
            Taxa de rejeição acima de {K.conferenciaAlertaRejeicao}%. Nova aquisição fica no portão de capacidade até a
            taxa retornar ao patamar compatível.
          </WarningCard>
        )}
      </section>

      <section aria-label="Itens da fila" className="grid gap-4 xl:grid-cols-2">
        {itens.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhum item na fila de conferência no momento.</p>
        ) : (
          itens.map((item) => (
            <GuardedQueueCard
              key={item.id}
              titulo={nomeProfissional(item.profissionalId)}
              subtitulo="Conferência documental estática — plano anual pago"
              nomeProfissional={nomeProfissional(item.profissionalId)}
              estado={item.estado}
              motivoRejeicao={item.motivoRejeicao}
              enviadoEm={item.enviadoEm}
              prazoTexto={`disponível para decisão até ${dataHoraBR(item.prazoAlvo)} (${K.conferenciaAlvoHoras} horas úteis; máximo ${K.conferenciaMaxHoras})`}
              responsavel={item.responsavel}
              motivosRejeicao={MOTIVOS_REJEICAO}
              onConferir={() => conferir(item.id)}
              onRejeitar={(motivo, just) => rejeitar(item.id, motivo, just)}
              onReenvio={() => reenviar(item.id)}
              disabled={isLoadingFila(item.id)}
            />
          ))
        )}
      </section>

      <section aria-label="Histórico da fila">
        <h2 className="mb-2 font-heading text-xl font-semibold">Histórico da fila</h2>
        <AdminTable
          ariaLabel="Histórico de itens da fila de conferência"
          ordenacaoInicial={{ key: "enviadoEm", dir: "desc" }}
          rolar
          colunas={[
            { key: "profissional", label: "Profissional", valor: (r) => nomeProfissional(r.profissionalId), render: (r) => nomeProfissional(r.profissionalId) },
            { key: "estado", label: "Estado", render: (r) => r.estado },
            { key: "enviadoEm", label: "Enviado em", valor: (r) => r.enviadoEm, render: (r) => dataHoraBR(r.enviadoEm) },
            { key: "motivo", label: "Motivo", render: (r) => r.motivoRejeicao ?? "—" },
          ]}
          linhas={itens}
        />
      </section>

      <RodapeInterdicoes />
    </div>
  );
}

export default function AdminFilaConferencia() {
  return (
    <Providers>
      <AdminShell>
        <AdminGuard>
          <FilaConferencia />
        </AdminGuard>
      </AdminShell>
    </Providers>
  );
}
