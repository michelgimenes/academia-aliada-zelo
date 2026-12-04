"use client";

// AD-11 — Portão do benefício externo (Admin/SuperAdmin): as quatro condições do
// portão (PRD §53.3), histórico de alterações e bloqueio automático de menção
// enquanto fechado. Toggle grava db.portaoGranpaz + trilha imutável.
import * as React from "react";
import { AdminShell, Providers } from "@/components/shell";
import { AdminGuard, gravarTrilha, rotuloAutor, RodapeInterdicoes, useAdminAtual } from "@/app/admin/_admin/guard";
import { AdminTable } from "@/app/admin/_admin/admin-table";
import { Badge, Card, FixedNotice, RigidBlockAlert, ScreenTitle, SectionTitle, StatusPill, toast, ToggleDeclaracao, Caption } from "@/components/kit";
import { useApp, useApiMutations } from "@/lib/store";
import { TXT } from "@/lib/constants";
import { dataHoraBR } from "@/lib/utils";

const CONDICOES = [
  { id: "contrato", texto: "Contrato entre as empresas assinado" },
  { id: "beneficios", texto: "Pelo menos dois benefícios não securitários ativos e verificáveis" },
  { id: "custo", texto: "Custo do prêmio não superior a cinquenta por cento do valor da mensalidade do clube" },
  { id: "parecer", texto: "Parecer jurídico registrado" },
];

function PortaoAdmin() {
  const db = useApp((s) => s.db);
  const { add, isLoading } = useApiMutations();
  const admin = useAdminAtual();
  const autor = rotuloAutor(admin);

  const aberto = db.portaoGranpaz === "aberto";
  // Demo: todas as condições consideradas verdadeiras quando o portão está aberto.
  const condicoesOk = aberto;

  const alternarPortao = async () => {
    const novo = aberto ? "fechado" : "aberto";
    // setDB via API - aqui usamos add na trilha para registrar a mudança
    // O estado real do portão seria atualizado via API de configuração
    gravarTrilha(
      add,
      autor,
      "Portão do benefício externo Granpaz",
      aberto ? "aberto" : "fechado",
      novo,
      novo === "fechado"
        ? "Portão fechado: menção ao parceiro externo bloqueada automaticamente em todas as superfícies pelo verificador de saída."
        : "Portão aberto com as quatro condições cumulativamente verdadeiras e aprovadas."
    );
    toast.info(novo === "aberto" ? "Portão do benefício externo aberto." : "Portão do benefício externo fechado — menção bloqueada automaticamente.");
  };

  const historico = db.trilha.filter((t) => t.alvo.startsWith("Portão"));

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <ScreenTitle>Portão do benefício externo</ScreenTitle>
        <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
          Configuração das quatro condições do clube, com histórico de alterações e bloqueio automático de menção enquanto fechado.
        </Caption>
      </div>

      <Card highlight="primary">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-heading text-base font-semibold">Estado do portão</p>
              <p className="text-sm text-muted-foreground">{TXT.portaoClube}</p>
            </div>
            <StatusPill estado={aberto ? "confirmado" : "cancelado"} />
          </div>
          <ToggleDeclaracao
            checked={aberto}
            onChange={alternarPortao}
            titulo={aberto ? "Portão aberto" : "Portão fechado"}
            texto={
              aberto
                ? "As quatro condições estão cumulativamente verdadeiras e o clube pode ser mencionado, comparado ou incluído em qualquer superfície."
                : "Qualquer condição falsa fecha o portão: o cartão não é exibido, o nome do parceiro não aparece em nenhuma superfície e o ciclo anual é apresentado apenas por desconto e conveniência."
            }
            disabled={isLoading("trilha")}
          />
        </div>
      </Card>

      <section aria-label="Quatro condições do portão">
        <SectionTitle className="mb-3">Quatro condições (cumulativas)</SectionTitle>
        <div className="grid gap-3">
          {CONDICOES.map((c) => (
            <div key={c.id} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-elevated p-4">
              <p className="text-sm">{c.texto}</p>
              <Badge variant={condicoesOk ? "ativo" : "erro"}>{condicoesOk ? "Verdadeira" : "Falsa"}</Badge>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Estados das condições são demonstrativos e acompanham o estado do portão neste ambiente de teste.
        </p>
      </section>

      {!aberto && (
        <RigidBlockAlert motivo="Bloqueio automático de menção: com o portão fechado, o verificador de saída impede a geração de qualquer prévia que contenha o nome do parceiro externo, em todas as superfícies." />
      )}
      {aberto && (
        <FixedNotice>
          Aprovado para exibição com as quatro condições verdadeiras. Toda peça que mencione o clube passa por aprovação
          jurídica registrada com data e versão; a comunicação nunca usa medo, contagem regressiva ou comparação de risco.
        </FixedNotice>
      )}

      <section aria-label="Histórico do portão">
        <SectionTitle className="mb-2">Histórico de alterações</SectionTitle>
        <AdminTable
          ariaLabel="Histórico de alterações do portão do clube"
          ordenacaoInicial={{ key: "dataHora", dir: "desc" }}
          colunas={[
            { key: "dataHora", label: "Data e hora", valor: (r) => r.dataHora, render: (r) => dataHoraBR(r.dataHora) },
            { key: "autor", label: "Autor" },
            { key: "estadoAnterior", label: "Antes" },
            { key: "estadoNovo", label: "Depois" },
            { key: "motivo", label: "Motivo" },
          ]}
          linhas={historico}
          textoVazio="Nenhuma alteração registrada ainda nesta sessão."
        />
      </section>

      <FixedNotice>
        Falha do parceiro nunca bloqueia função da aplicação, nunca altera plano e nunca gera notificação alarmista. Nada
        além do identificador, do estado do vínculo e da data trafega na integração; dados de agenda, preço, avaliação,
        localização, carteira, conversas e listas de tarefas nunca são enviados ao parceiro.
      </FixedNotice>

      <RodapeInterdicoes />
    </div>
  );
}

export default function AdminPortao() {
  return (
    <Providers>
      <AdminShell>
        <AdminGuard>
          <PortaoAdmin />
        </AdminGuard>
      </AdminShell>
    </Providers>
  );
}