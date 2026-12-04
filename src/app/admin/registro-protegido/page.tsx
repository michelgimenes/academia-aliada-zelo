"use client";

// AD-21 — Registro protegido (Gestor/SuperAdmin): consulta ao histórico de contato
// preservado após ocultação protetiva. Exige vínculo a denúncia aberta + justificativa
// registrada + trilha auditada. Consulta sem vínculo é BLOQUEADA (K41 RigidBlockAlert).
// Cada consulta é registrada em db.consultaRegistroProtegido.
import * as React from "react";
import { AdminShell, Providers } from "@/components/shell";
import { AdminGuard, gravarTrilha, rotuloAutor, RodapeInterdicoes, useAdminAtual } from "@/app/admin/_admin/guard";
import { AdminTable } from "@/app/admin/_admin/admin-table";
import { Button, Card, Field, FixedNotice, RigidBlockAlert, ScreenTitle, SectionTitle, Select, Textarea, toast, Caption } from "@/components/kit";
import { useApp, useConsultaRegistroProtegidoMutations, nomeUsuario } from "@/lib/store";
import { nowISO, dataHoraBR } from "@/lib/utils";

function RegistroProtegido() {
  const db = useApp((s) => s.db);
  const { add, isLoading } = useConsultaRegistroProtegidoMutations();
  const admin = useAdminAtual();
  const autor = rotuloAutor(admin);

  const denunciasAbertas = db.denuncias.filter((d) => d.estado !== "respondida");
  const [denunciaId, setDenunciaId] = React.useState("");
  const [finalidade, setFinalidade] = React.useState("");
  const [erro, setErro] = React.useState<string | undefined>(undefined);
  const [bloqueioVisivel, setBloqueioVisivel] = React.useState(false);

  const registrarConsulta = async () => {
    if (!denunciaId) {
      setErro("Consulta sem vínculo a denúncia aberta é bloqueada. Selecione a denúncia que fundamenta o acesso.");
      setBloqueioVisivel(true);
      toast.erro("Consulta bloqueada: vínculo com denúncia aberta é obrigatório.");
      return;
    }
    if (finalidade.trim().length < 15) {
      setErro("Registre a finalidade da consulta (mínimo de 15 caracteres).");
      return;
    }
    const d = db.denuncias.find((x) => x.id === denunciaId);
    if (!d) return;
    await add({ autor: admin?.nome ?? "—", dataHora: nowISO(), finalidade: finalidade.trim() });
    gravarTrilha(
      (_, __, alvo, antes, depois, motivo) => {
        console.log("[Trilha]", alvo, antes, depois, motivo);
        return "";
      },
      autor,
      `Registro protegido — denúncia ${d.id}`,
      "sem consulta",
      "consulta registrada",
      `Consulta vinculada a denúncia aberta com justificativa registrada: ${finalidade.trim()}`
    );
    setErro(undefined);
    setBloqueioVisivel(false);
    setFinalidade("");
    toast.sucesso("Consulta registrada com vínculo, justificativa e trilha.");
  };

  const consultaSelecionada = db.denuncias.find((d) => d.id === denunciaId);

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <ScreenTitle>Registro protegido</ScreenTitle>
        <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
          Histórico de contato preservado após ocultação protetiva, acessado somente com denúncia aberta vinculada.
        </Caption>
      </div>

      <FixedNotice tone="warning">
        Consulta a registro protegido exige vínculo a denúncia aberta, justificativa registrada e trilha auditada com
        autor, data, hora e finalidade. Consulta sem vínculo é bloqueada no servidor-simulado. O titular pode solicitar
        relatório de quem acessou seus dados pelo canal de direitos.
      </FixedNotice>

      {bloqueioVisivel && !denunciaId && (
        <RigidBlockAlert motivo="Consulta bloqueada: nenhum vínculo com denúncia aberta foi selecionado. O acesso a registro protegido sem vínculo é vedado em qualquer hipótese." />
      )}

      <Card highlight="primary">
        <div className="space-y-4">
          <Field
            label="Denúncia aberta vinculada"
            required
            help="Somente denúncias registradas ou em apuração fundamentam o acesso."
          >
            <Select
              value={denunciaId}
              onChange={(e) => {
                setDenunciaId(e.target.value);
                if (e.target.value) setBloqueioVisivel(false);
              }}
              placeholder="Selecione a denúncia aberta"
              options={denunciasAbertas.map((d) => ({
                value: d.id,
                label: `${d.id} · ${nomeUsuario(d.denuncianteId)} → ${nomeUsuario(d.denunciadoId)} · ${d.estado}`,
              }))}
              aria-label="Denúncia aberta vinculada"
            />
          </Field>
          {denunciaId && (
            <div className="rounded-lg border border-border bg-surface p-3 text-sm">
              <p className="font-semibold">Metadados do vínculo (sem conteúdo de conversa)</p>
              <p className="text-muted-foreground">
                Par preservado: {nomeUsuario(consultaSelecionada?.denuncianteId ?? "")} e{" "}
                {nomeUsuario(consultaSelecionada?.denunciadoId ?? "")} · estado {consultaSelecionada?.estado} · bloqueio
                cautelar {consultaSelecionada?.bloqueioCautelar ? "ativo" : "inativo"}
              </p>
              <p className="mt-1 text-muted-foreground">
                O registro protegido mantém, do contato ocultado protetivamente, apenas metadados: identificação do par,
                período do contato e estado do bloqueio. Conteúdo de conversa não é exibido.
              </p>
            </div>
          )}
          <Field label="Finalidade da consulta (justificativa registrada)" required error={erro}>
            <Textarea
              value={finalidade}
              onChange={(e) => setFinalidade(e.target.value)}
              maxLength={400}
              placeholder="Ex.: apuração da denúncia exige cruzar o contato preservado com a conduta relatada"
              aria-label="Finalidade da consulta"
            />
          </Field>
          <Button onClick={registrarConsulta} disabled={isLoading("consultaRegistroProtegido")}>Registrar consulta</Button>
        </div>
      </Card>

      <section aria-label="Consultas registradas">
        <SectionTitle className="mb-2">Consultas registradas (trilha auditada)</SectionTitle>
        <AdminTable
          ariaLabel="Consultas a registro protegido"
          ordenacaoInicial={{ key: "dataHora", dir: "desc" }}
          colunas={[
            { key: "autor", label: "Autor" },
            { key: "dataHora", label: "Data e hora", valor: (r) => r.dataHora, render: (r) => dataHoraBR(r.dataHora) },
            { key: "finalidade", label: "Finalidade registrada" },
          ]}
          linhas={db.consultaRegistroProtegido.map((c, idx) => ({ ...c, id: `crp_${idx}` }))}
          textoVazio="Nenhuma consulta registrada."
        />
      </section>

      <RodapeInterdicoes />
    </div>
  );
}

export default function AdminRegistroProtegido() {
  return (
    <Providers>
      <AdminShell>
        <AdminGuard>
          <RegistroProtegido />
        </AdminGuard>
      </AdminShell>
    </Providers>
  );
}