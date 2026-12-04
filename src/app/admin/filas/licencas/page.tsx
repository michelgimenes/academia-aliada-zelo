"use client";

// AD-05 — Fila de conferência de licenças de serviços regulados (Gestor/SuperAdmin).
// Declaração de habilitação + documento: conferência humana de existência e
// autenticidade APARENTE. Não constitui certificação de competência.
import * as React from "react";
import { AdminShell, Providers } from "@/components/shell";
import { AdminGuard, gravarTrilha, rotuloAutor, RodapeInterdicoes, useAdminAtual } from "@/app/admin/_admin/guard";
import { AdminTable } from "@/app/admin/_admin/admin-table";
import { GuardedQueueCard } from "@/app/admin/_admin/guarded-queue-card";
import { FixedNotice, ScreenTitle, toast, Caption } from "@/components/kit";
import { useApp, useCollection, useFilaLicencasMutations } from "@/lib/store";
import { K } from "@/lib/constants";
import { dataHoraBR } from "@/lib/utils";
import { cat } from "@/lib/catalog";
import { MotivoOpcao } from "@/app/admin/_admin/motive-required-select";

const MOTIVOS_REJEICAO: MotivoOpcao[] = [
  { value: "ilegivel", label: "Documento ilegível", ajuda: "Legibilidade insuficiente do documento da licença." },
  { value: "sem_validade", label: "Licença sem validade aparente", ajuda: "O documento não comprova validade vigente na data da conferência." },
  { value: "declaracao_ausente", label: "Declaração de habilitação ausente", ajuda: "A declaração exigida para o serviço regulado não acompanha o documento." },
  { value: "incompativel", label: "Documento incompatível com o serviço", ajuda: "A licença apresentada não corresponde ao serviço regulado declarado." },
];

function FilaLicencas() {
  const itens = useCollection("filaLicencas");
  const { update, isLoading } = useFilaLicencasMutations();
  const admin = useAdminAtual();
  const autor = rotuloAutor(admin);
  const db = useApp((s) => s.db);

  const nomeProfissional = (id: string) => db.profissionais.find((p) => p.id === id)?.nomeExibicao ?? "—";

  const conferir = async (itemId: string) => {
    const item = itens.find((i) => i.id === itemId);
    if (!item || !admin) return;
    await update(itemId, { estado: "conferida" });
    gravarTrilha(
      update,
      autor,
      `Licença ${item.servico} — ${nomeProfissional(item.profissionalId)}`,
      item.estado,
      "conferida",
      "Existência e autenticidade aparente da declaração e do documento confirmadas por conferência humana. Registro de autor, data, hora e resultado."
    );
    toast.sucesso("Licença conferida. Serviço regulado liberado no perfil.");
  };

  const rejeitar = async (itemId: string, motivo: string, justificativa: string) => {
    const item = itens.find((i) => i.id === itemId);
    if (!item || !admin) return;
    const rotuloMotivo = MOTIVOS_REJEICAO.find((m) => m.value === motivo)?.label ?? motivo;
    const motivoCompleto = justificativa ? `${rotuloMotivo} — ${justificativa}` : rotuloMotivo;
    await update(itemId, { estado: "rejeitada", motivoRejeicao: motivoCompleto });
    gravarTrilha(
      update,
      autor,
      `Licença ${item.servico} — ${nomeProfissional(item.profissionalId)}`,
      item.estado,
      "rejeitada",
      motivoCompleto
    );
    toast.erro("Rejeição registrada com motivo específico. A profissional pode reenviar.");
  };

  const reenviar = async (itemId: string) => {
    const item = itens.find((i) => i.id === itemId);
    if (!item) return;
    await update(itemId, { estado: "em_analise", motivoRejeicao: undefined, enviadoEm: new Date().toISOString() });
    gravarTrilha(
      update,
      autor,
      `Licença ${item.servico} — ${nomeProfissional(item.profissionalId)} (reenvio)`,
      "rejeitada",
      "em_analise",
      "Reenvio registrado em um toque, com novo prazo-alvo de 24 horas úteis."
    );
    toast.info("Reenvio registrado. Item de volta à fila em análise.");
  };

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <ScreenTitle>Fila de licenças reguladas</ScreenTitle>
        <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
          Habilitação técnica e licença sanitária ou ambiental dos serviços regulados (dedetização e limpeza de fossa).
        </Caption>
      </div>

      <FixedNotice tone="warning">
        A conferência verifica a existência e a autenticidade aparente da declaração de habilitação e do documento, com
        registro de autor, data, hora e resultado. Não constitui certificação de competência e não substitui a validação
        do órgão emitidor.
      </FixedNotice>

      <section aria-label="Itens da fila de licenças" className="grid gap-4 xl:grid-cols-2">
        {itens.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhum item na fila de licenças no momento.</p>
        ) : (
          itens.map((item) => {
            const servico = cat(item.servico);
            return (
              <GuardedQueueCard
                key={item.id}
                titulo={`${nomeProfissional(item.profissionalId)} — ${servico?.nome ?? item.servico}`}
                subtitulo={`${servico?.nome ?? item.servico} · serviço regulado`}
                nomeProfissional={nomeProfissional(item.profissionalId)}
                estado={item.estado}
                motivoRejeicao={item.motivoRejeicao}
                enviadoEm={item.enviadoEm}
                prazoTexto={`disponível para decisão até 24 horas úteis após o envio (máximo ${K.conferenciaMaxHoras})`}
                motivosRejeicao={MOTIVOS_REJEICAO}
                rotuloConferir="Conferir existência e autenticidade aparente"
                onConferir={() => conferir(item.id)}
                onRejeitar={(motivo, just) => rejeitar(item.id, motivo, just)}
                onReenvio={() => reenviar(item.id)}
                disabled={isLoading(item.id)}
              />
            );
          })
        )}
      </section>

      <section aria-label="Declaração e documento">
        <h2 className="mb-2 font-heading text-xl font-semibold">Declaração e documento por item</h2>
        <AdminTable
          ariaLabel="Itens da fila de licenças"
          ordenacaoInicial={{ key: "enviadoEm", dir: "desc" }}
          colunas={[
            { key: "profissional", label: "Profissional", valor: (r) => nomeProfissional(r.profissionalId), render: (r) => nomeProfissional(r.profissionalId) },
            { key: "servico", label: "Serviço", valor: (r) => cat(r.servico)?.nome ?? r.servico, render: (r) => cat(r.servico)?.nome ?? r.servico },
            { key: "declaracaoHabilitacao", label: "Declaração de habilitação", valor: (r) => (r.declaracaoHabilitacao ? "1" : "0"), render: (r) => (r.declaracaoHabilitacao ? "Declarada" : "Ausente") },
            { key: "documentoEnviado", label: "Documento", valor: (r) => (r.documentoEnviado ? "1" : "0"), render: (r) => (r.documentoEnviado ? "Enviado" : "Ausente") },
            { key: "estado", label: "Estado" },
            { key: "enviadoEm", label: "Enviado em", valor: (r) => r.enviadoEm, render: (r) => dataHoraBR(r.enviadoEm) },
          ]}
          linhas={itens}
        />
      </section>

      <RodapeInterdicoes />
    </div>
  );
}

export default function AdminFilaLicencas() {
  return (
    <Providers>
      <AdminShell>
        <AdminGuard>
          <FilaLicencas />
        </AdminGuard>
      </AdminShell>
    </Providers>
  );
}
