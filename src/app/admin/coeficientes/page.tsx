"use client";

// AD-22 — Coeficientes de tempo (Gestor/SuperAdmin): tabela fixa publicada e versionada
// (catálogo com coeficienteMin/Max), parecer registrado e aviso prévio de 30 dias.
// Zero derivação de agregados de outras profissionais; zero variação regional.
import * as React from "react";
import { AdminShell, Providers } from "@/components/shell";
import { AdminGuard, gravarTrilha, rotuloAutor, RodapeInterdicoes, rotuloClassificacao, useAdminAtual, useLocalState } from "@/app/admin/_admin/guard";
import { AdminTable } from "@/app/admin/_admin/admin-table";
import { Badge, Button, Card, Field, FixedNotice, ScreenTitle, SectionTitle, Textarea, toast, Caption } from "@/components/kit";
import { useApp, useApiMutations } from "@/lib/store";
import { CATALOGO, COEFICIENTES_VERSAO } from "@/lib/catalog";
import { K } from "@/lib/constants";
import { dataHoraBR } from "@/lib/utils";

function CoeficientesAdmin() {
  const { add } = useApiMutations();
  const admin = useAdminAtual();
  const autor = rotuloAutor(admin);
  const db = useApp((s) => s.db);
  const [parecer, setParecer] = useLocalState<string>("admin_parecer_coeficientes", "");

  const comCoeficiente = CATALOGO.filter((i) => i.coeficienteMin !== undefined && i.coeficienteMax !== undefined);
  const versionados = comCoeficiente.map((i) => ({ ...i, id: i.codigo }));

  const salvarParecer = () => {
    if (parecer.trim().length < 15) {
      toast.erro("Registre o parecer com pelo menos 15 caracteres antes de salvar.");
      return;
    }
    gravarTrilha(
      add,
      autor,
      `Coeficientes de tempo ${db.coeficientesVersao} — parecer`,
      parecer ? "parecer registrado" : "sem parecer",
      "parecer registrado",
      `Parecer salvo sobre a tabela fixa publicada: ${parecer.trim().slice(0, 140)}${parecer.length > 140 ? "…" : ""}`
    );
    toast.sucesso("Parecer registrado com data e autor na trilha.");
  };

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <ScreenTitle>Coeficientes de tempo</ScreenTitle>
        <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
          Tabela fixa, genérica e técnica de coeficientes por unidade de serviço, publicada e versionada.
        </Caption>
      </div>

      <Card highlight="primary">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-heading text-lg font-semibold">Versão publicada</p>
            <p className="text-sm text-muted-foreground">
              {db.coeficientesVersao} · constante {COEFICIENTES_VERSAO} · sem variação regional e sem derivação de dados de outras profissionais
            </p>
          </div>
          <Badge variant="ativo">Fixa e pública</Badge>
        </div>
      </Card>

      <FixedNotice tone="warning">
        Aviso prévio de 30 dias: qualquer alteração da tabela exige aviso prévio de {K.avisoPesoDias} dias, com a nova
        versão publicada no instante exato da vigência anunciada. Nenhum coeficiente é derivado de dados agregados de
        outras profissionais e nenhum valor varia por região.
      </FixedNotice>

      <section aria-label="Tabela de coeficientes">
        <SectionTitle className="mb-2">Coeficientes por serviço ({versionados.length} itens com coeficiente)</SectionTitle>
        <AdminTable
          ariaLabel="Tabela fixa de coeficientes de tempo"
          ordenacaoInicial={{ key: "nome", dir: "asc" }}
          rolar
          colunas={[
            { key: "nome", label: "Serviço" },
            { key: "bloco", label: "Bloco" },
            { key: "classificacao", label: "Classificação", render: (r) => rotuloClassificacao(r.classificacao) },
            { key: "coeficienteMin", label: "Coeficiente mínimo (h/un.)", valor: (r) => r.coeficienteMin ?? 0, render: (r) => (r.coeficienteMin !== undefined ? `${r.coeficienteMin.toFixed(2).replace(".", ",")}` : "—") },
            { key: "coeficienteMax", label: "Coeficiente máximo (h/un.)", valor: (r) => r.coeficienteMax ?? 0, render: (r) => (r.coeficienteMax !== undefined ? `${r.coeficienteMax.toFixed(2).replace(".", ",")}` : "—") },
            { key: "regulado", label: "Regulado", valor: (r) => (r.regulado ? 1 : 0), render: (r) => (r.regulado ? "Sim" : "Não") },
          ]}
          linhas={versionados}
        />
        <p className="mt-2 text-xs text-muted-foreground">
          Os coeficientes alimentam apenas a estimativa de horas da calculadora; nunca sugerem preço e nunca definem a
          faixa da profissional, que continua sendo definida exclusivamente por ela.
        </p>
      </section>

      <Card>
        <div className="space-y-4">
          <Field
            label="Parecer sobre a tabela publicada"
            help="Registro textual do parecer técnico/jurídico que acompanha a versão vigente."
          >
            <Textarea value={parecer} onChange={(e) => setParecer(e.target.value)} maxLength={600} className="min-h-[120px]" aria-label="Parecer sobre a tabela publicada" />
          </Field>
          <Button onClick={salvarParecer}>Salvar parecer</Button>
        </div>
      </Card>

      <section aria-label="Histórico de coeficientes">
        <SectionTitle className="mb-2">Histórico na trilha</SectionTitle>
        <AdminTable
          ariaLabel="Histórico de alterações de coeficientes"
          ordenacaoInicial={{ key: "dataHora", dir: "desc" }}
          colunas={[
            { key: "dataHora", label: "Data e hora", valor: (r) => r.dataHora, render: (r) => dataHoraBR(r.dataHora) },
            { key: "alvo", label: "Alvo" },
            { key: "estadoNovo", label: "Resultado" },
            { key: "motivo", label: "Motivo" },
          ]}
          linhas={db.trilha.filter((t) => t.alvo.startsWith("Coeficientes"))}
          textoVazio="Nenhum registro nesta sessão."
        />
      </section>

      <RodapeInterdicoes />
    </div>
  );
}

export default function AdminCoeficientes() {
  return (
    <Providers>
      <AdminShell>
        <AdminGuard>
          <CoeficientesAdmin />
        </AdminGuard>
      </AdminShell>
    </Providers>
  );
}