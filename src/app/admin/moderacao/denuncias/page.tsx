"use client";

// AD-06 — Moderação de denúncias (Suporte/SuperAdmin).
// Bloqueio cautelar bilateral (toggle), preservação nominal por par, prazo de 24 h úteis.
// ZERO mediação de conflito em curso; ZERO contato com autoridades; ZERO conteúdo de
// conversa — apenas metadados (identificação do par, tipo, estado e datas).
import * as React from "react";
import { AdminShell, Providers } from "@/components/shell";
import { AdminGuard, gravarTrilha, rotuloAutor, RodapeInterdicoes, useAdminAtual } from "@/app/admin/_admin/guard";
import { AdminTable } from "@/app/admin/_admin/admin-table";
import { Button, Card, Field, FixedNotice, Modal, ScreenTitle, StatusPill, Textarea, toast, Caption } from "@/components/kit";
import { useApp, useCollection, useApiMutations, nomeUsuario } from "@/lib/store";
import { K, TXT } from "@/lib/constants";
import { dataHoraBR } from "@/lib/utils";
import type { Denuncia } from "@/lib/types";

const ROTULO_TIPO: Record<Denuncia["tipo"], string> = {
  assedio: "Assédio",
  ameaca: "Ameaça",
  carcere: "Encarceramento",
  conduta_abusiva: "Conduta abusiva",
};

function DenunciasAdmin() {
  const denuncias = useCollection("denuncias");
  const { update, isLoading } = useApiMutations();
  const admin = useAdminAtual();
  const autor = rotuloAutor(admin);
  const db = useApp((s) => s.db);

  const [respostaAberta, setRespostaAberta] = React.useState<string | null>(null);
  const [textoResposta, setTextoResposta] = React.useState("");
  const [erroResposta, setErroResposta] = React.useState<string | undefined>(undefined);

  const alternarBloqueio = async (d: Denuncia) => {
    const novo = !d.bloqueioCautelar;
    await update("denuncias", d.id, { bloqueioCautelar: novo });
    gravarTrilha(
      update,
      autor,
      `Denúncia ${d.id} (${ROTULO_TIPO[d.tipo]})`,
      d.bloqueioCautelar ? "bloqueio cautelar bilateral ativo" : "sem bloqueio cautelar",
      novo ? "bloqueio cautelar bilateral ativo" : "sem bloqueio cautelar",
      "Bloqueio cautelar bilateral alterado com preservação de prova. Ambas as partes do par ficam com contato bloqueado enquanto ativo."
    );
    toast.info(novo ? "Bloqueio cautelar bilateral ativado." : "Bloqueio cautelar bilateral desativado.");
  };

  const abrirResposta = (id: string) => {
    setRespostaAberta(id);
    setTextoResposta("");
    setErroResposta(undefined);
  };

  const responder = async () => {
    if (!respostaAberta) return;
    if (textoResposta.trim().length < 10) {
      setErroResposta("Escreva a resposta que encerra a apuração (mínimo de 10 caracteres).");
      return;
    }
    const d = denuncias.find((x) => x.id === respostaAberta);
    if (!d) return;
    await update("denuncias", d.id, { estado: "respondida", resposta: textoResposta.trim() });
    gravarTrilha(
      update,
      autor,
      `Denúncia ${d.id} (${ROTULO_TIPO[d.tipo]})`,
      d.estado,
      "respondida",
      "Resposta registrada dentro do prazo de 24 horas úteis, encerrando a apuração."
    );
    setRespostaAberta(null);
    toast.sucesso("Resposta registrada. Denúncia encerrada.");
  };

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <ScreenTitle>Denúncias</ScreenTitle>
        <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
          Moderação inicial de denúncias, com bloqueio cautelar bilateral e resposta em até {K.respostaDenunciaHoras} horas úteis.
        </Caption>
      </div>

      <FixedNotice>
        Este painel não medeia conflito em curso e não tem competência para contato com autoridades. Em situação de risco
        imediato, as usuárias são orientadas a acionar diretamente os serviços de emergência (190 e 192). {TXT.emergencia}
      </FixedNotice>
      <FixedNotice>
        Metadados apenas: o conteúdo de conversas não é exibido em nenhum painel. O que se vê é a identificação nominal
        do par (denunciante e denunciado), o tipo, o relato enviado pela denunciante, o estado e as datas.
      </FixedNotice>

      <section aria-label="Denúncias registradas" className="grid gap-4">
        {denuncias.length === 0 && <p className="text-sm text-muted-foreground">Nenhuma denúncia registrada.</p>}
        {denuncias.map((d) => (
          <Card key={d.id} highlight={d.estado === "em_apuracao" ? "amber" : "none"}>
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-heading text-base font-semibold">
                  {ROTULO_TIPO[d.tipo]} · {d.id}
                </p>
                <StatusPill estado={d.estado === "registrada" ? "enviada" : d.estado === "em_apuracao" ? "em_analise" : "respondida"} />
              </div>
              <div className="grid gap-1 text-sm">
                <p><span className="font-semibold">Denunciante:</span> {nomeUsuario(d.denuncianteId)}</p>
                <p><span className="font-semibold">Denunciado:</span> {nomeUsuario(d.denunciadoId)}</p>
                <p><span className="font-semibold">Registrada em:</span> {dataHoraBR(d.criadoEm)}</p>
                <p>
                  <span className="font-semibold">Preservação nominal por par:</span> registro mantido nominalmente para
                  eventual apuração, vinculado apenas a este par de contas.
                </p>
              </div>
              <div className="rounded-lg border border-border bg-surface p-3 text-sm">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Relato enviado pela denunciante</p>
                <p className="mt-1">{d.relato}</p>
              </div>
              {d.resposta && (
                <div className="rounded-lg border border-border bg-surface p-3 text-sm">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Resposta registrada</p>
                  <p className="mt-1">{d.resposta}</p>
                </div>
              )}
              {d.estado !== "respondida" && (
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant={d.bloqueioCautelar ? "outline" : "secondary"}
                    onClick={() => alternarBloqueio(d)}
                    aria-pressed={d.bloqueioCautelar}
                    disabled={isLoading("denuncias", d.id)}
                  >
                    {d.bloqueioCautelar ? "Desativar bloqueio cautelar bilateral" : "Ativar bloqueio cautelar bilateral"}
                  </Button>
                  <Button onClick={() => abrirResposta(d.id)} disabled={isLoading("denuncias", d.id)}>Responder e encerrar</Button>
                </div>
              )}
              {d.bloqueioCautelar && (
                <p className="rounded-lg border border-warning/40 bg-amber-soft p-3 text-sm" role="note">
                  Bloqueio cautelar bilateral ativo: o contato entre o par fica bloqueado na plataforma enquanto a
                  apuração estiver em curso. Preservação de prova mantida.
                </p>
              )}
            </div>
          </Card>
        ))}
      </section>

      <section aria-label="Tabela de denúncias">
        <h2 className="mb-2 font-heading text-xl font-semibold">Metadados das denúncias</h2>
        <AdminTable
          ariaLabel="Metadados das denúncias"
          ordenacaoInicial={{ key: "criadoEm", dir: "desc" }}
          colunas={[
            { key: "id", label: "Denúncia" },
            { key: "tipo", label: "Tipo", render: (r) => ROTULO_TIPO[r.tipo] },
            { key: "denunciante", label: "Denunciante", valor: (r) => nomeUsuario(r.denuncianteId), render: (r) => nomeUsuario(r.denuncianteId) },
            { key: "denunciado", label: "Denunciado", valor: (r) => nomeUsuario(r.denunciadoId), render: (r) => nomeUsuario(r.denunciadoId) },
            { key: "estado", label: "Estado" },
            { key: "bloqueio", label: "Bloqueio cautelar", valor: (r) => (r.bloqueioCautelar ? "1" : "0"), render: (r) => (r.bloqueioCautelar ? "Ativo" : "Inativo") },
            { key: "criadoEm", label: "Registrada em", valor: (r) => r.criadoEm, render: (r) => dataHoraBR(r.criadoEm) },
          ]}
          linhas={denuncias}
        />
      </section>

      <Modal open={respostaAberta !== null} onClose={() => setRespostaAberta(null)} titulo="Responder e encerrar apuração">
        <div className="space-y-4">
          <Field label="Resposta que encerra a apuração" required error={erroResposta}>
            <Textarea value={textoResposta} onChange={(e) => setTextoResposta(e.target.value)} maxLength={500} aria-label="Resposta que encerra a apuração" />
          </Field>
          <p className="text-xs text-muted-foreground">
            A resposta é enviada à denunciante e à denunciada, sem conteúdo de conversa e sem mediação de conflito em
            curso. O prazo de resposta é de {K.respostaDenunciaHoras} horas úteis.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button variant="secondary" onClick={() => setRespostaAberta(null)} className="flex-1">Cancelar</Button>
            <Button onClick={responder} className="flex-1" disabled={isLoading("denuncias", respostaAberta ?? undefined)}>Registrar resposta</Button>
          </div>
        </div>
      </Modal>

      <RodapeInterdicoes />
    </div>
  );
}

export default function AdminDenuncias() {
  return (
    <Providers>
      <AdminShell>
        <AdminGuard>
          <DenunciasAdmin />
        </AdminGuard>
      </AdminShell>
    </Providers>
  );
}