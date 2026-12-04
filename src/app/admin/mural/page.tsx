"use client";

// AD-17 — Mural institucional (Gestor/SuperAdmin): título ≤80, texto ≤1500,
// público-alvo obrigatório, filtro regional opcional, filtro por assinatura
// OBRIGATÓRIO em aviso de pesos/coeficientes, validade com data.
// Zero notificação no aparelho, salvo segurança regional grave e aviso de 30 dias.
import * as React from "react";
import { AdminShell, Providers } from "@/components/shell";
import { AdminGuard, gravarTrilha, rotuloAutor, RodapeInterdicoes, useAdminAtual, bloqueioPublicacaoAtivo, TEXTO_BLOQUEIO_PUBLICACAO } from "@/app/admin/_admin/guard";
import { AdminTable } from "@/app/admin/_admin/admin-table";
import { Badge, Button, Card, Field, FixedNotice, Input, ScreenTitle, SectionTitle, Select, Textarea, DatePicker, toast, Caption } from "@/components/kit";
import { useApp, useCollection, useMuralMutations } from "@/lib/store";
import { K } from "@/lib/constants";
import { dataBR, dataHoraBR, hojeISO } from "@/lib/utils";
import type { MuralAviso } from "@/lib/types";

function mencionaPesosOuCoeficientes(titulo: string, texto: string): boolean {
  const t = `${titulo}\n${texto}`.toLowerCase();
  return t.includes("peso") || t.includes("coeficiente");
}

function MuralAdmin() {
  const avisos = useCollection("mural");
  const { add, isLoading } = useMuralMutations();
  const admin = useAdminAtual();
  const autor = rotuloAutor(admin);
  const db = useApp((s) => s.db);

  const [titulo, setTitulo] = React.useState("");
  const [texto, setTexto] = React.useState("");
  const [publicoAlvo, setPublicoAlvo] = React.useState<"" | MuralAviso["publicoAlvo"]>("");
  const [filtroRegional, setFiltroRegional] = React.useState("");
  const [filtroAssinatura, setFiltroAssinatura] = React.useState(false);
  const [validade, setValidade] = React.useState("");
  const [erros, setErros] = React.useState<{ titulo?: string; texto?: string; publicoAlvo?: string; validade?: string; filtroAssinatura?: string }>({});

  const exigeFiltroAssinatura = mencionaPesosOuCoeficientes(titulo, texto);
  const loading = isLoading();

  const publicar = async () => {
    if (bloqueioPublicacaoAtivo(db.incidentes)) {
      toast.erro("Publicação bloqueada por incidente aberto com bloqueio de publicação vigente.");
      return;
    }
    const nov: typeof erros = {};
    if (!titulo.trim()) nov.titulo = "Escreva o título do aviso.";
    else if (titulo.trim().length > K.muralTituloMax) nov.titulo = `O título aceita até ${K.muralTituloMax} caracteres.`;
    if (!texto.trim()) nov.texto = "Escreva o texto do aviso.";
    else if (texto.trim().length > K.muralTextoMax) nov.texto = `O texto aceita até ${K.muralTextoMax} caracteres.`;
    if (!publicoAlvo) nov.publicoAlvo = "Selecione o público-alvo do aviso.";
    if (!validade) nov.validade = "Informe a data de validade do aviso.";
    if (exigeFiltroAssinatura && !filtroAssinatura) {
      nov.filtroAssinatura = "Aviso sobre pesos ou coeficientes exige o filtro por assinatura marcado.";
    }
    setErros(nov);
    if (Object.keys(nov).length > 0) return;

    await add({
      titulo: titulo.trim(),
      texto: texto.trim(),
      publicoAlvo,
      filtroRegional: filtroRegional.trim() || undefined,
      filtroAssinatura,
      validade: new Date(`${validade}T12:00:00`).toISOString(),
      publicadoEm: new Date().toISOString(),
      lidoPor: [],
    });
    gravarTrilha(
      add,
      autor,
      `Mural — aviso "${titulo.trim().slice(0, 40)}${titulo.length > 40 ? "…" : ""}"`,
      "inexistente",
      "publicado",
      `Publicação com público-alvo ${publicoAlvo}${filtroRegional.trim() ? `, filtro regional ${filtroRegional.trim()}` : ""}${
        filtroAssinatura ? " e filtro por assinatura (obrigatório para pesos/coeficientes)" : ""
      }, validade ${dataBR(new Date(`${validade}T12:00:00`).toISOString())}.`
    );
    toast.sucesso("Aviso publicado no mural.");
    setTitulo("");
    setTexto("");
    setPublicoAlvo("");
    setFiltroRegional("");
    setFiltroAssinatura(false);
    setValidade("");
    setErros({});
  };

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <ScreenTitle>Mural institucional</ScreenTitle>
        <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">Publicação e gestão do conteúdo institucional visível nos dois aplicativos.</Caption>
      </div>

      <FixedNotice tone="warning">
        Avisos do mural não geram notificação no aparelho, salvo caso de segurança regional grave e o aviso prévio de
        30 dias de pesos e coeficientes. Nenhum aviso usa medo, contagem regressiva ou pressão comercial.
      </FixedNotice>

      <Card>
        <div className="space-y-4">
          <Field
            label={`Título (${titulo.length}/${K.muralTituloMax})`}
            required
            error={erros.titulo}
          >
            <Input value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={K.muralTituloMax} aria-label="Título do aviso" />
          </Field>
          <Field
            label={`Texto (${texto.length}/${K.muralTextoMax})`}
            required
            error={erros.texto}
          >
            <Textarea value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={K.muralTextoMax} className="min-h-[140px]" aria-label="Texto do aviso" />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Público-alvo" required error={erros.publicoAlvo}>
              <Select
                value={publicoAlvo}
                onChange={(e) => setPublicoAlvo(e.target.value as "" | MuralAviso["publicoAlvo"])}
                placeholder="Selecione"
                options={[
                  { value: "todas", label: "Todas as usuárias" },
                  { value: "profissionais", label: "Profissionais" },
                  { value: "contratantes", label: "Contratantes" },
                ]}
                aria-label="Público-alvo do aviso"
              />
            </Field>
            <Field label="Filtro regional (opcional)" help="Ex.: região metropolitana de São Paulo.">
              <Input value={filtroRegional} onChange={(e) => setFiltroRegional(e.target.value)} aria-label="Filtro regional" />
            </Field>
          </div>
          <Field label="Validade" required error={erros.validade}>
                <Input type="date" value={validade} onChange={(e) => setValidade(e.target.value)} min={hojeISO()} />
              </Field>
          {exigeFiltroAssinatura && (
            <div className="rounded-lg border border-warning/40 bg-amber-soft p-3">
              <label className="flex min-h-[44px] items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={filtroAssinatura}
                  onChange={(e) => setFiltroAssinatura(e.target.checked)}
                  className="mt-1 h-5 w-5"
                />
                <span>
                  <span className="font-semibold">Filtro por assinatura (obrigatório neste aviso).</span> O texto menciona
                  pesos ou coeficientes; o aviso fica restrito a assinantes pagos, conforme regra de aviso de 30 dias.
                </span>
              </label>
              {erros.filtroAssinatura && <p className="mt-1 text-sm text-destructive-texto" role="alert">{erros.filtroAssinatura}</p>}
            </div>
          )}
          <Button onClick={publicar} disabled={loading || bloqueioPublicacaoAtivo(db.incidentes)}>{loading ? "Publicando..." : "Publicar aviso"}</Button>
          {bloqueioPublicacaoAtivo(db.incidentes) && (
            <p className="rounded-lg border border-warning/40 bg-amber-soft p-3 text-sm" role="note">
              {TEXTO_BLOQUEIO_PUBLICACAO}
            </p>
          )}
        </div>
      </Card>

      <section aria-label="Avisos publicados">
        <SectionTitle className="mb-2">Avisos publicados</SectionTitle>
        <AdminTable
          ariaLabel="Avisos do mural"
          ordenacaoInicial={{ key: "publicadoEm", dir: "desc" }}
          rolar
          colunas={[
            { key: "titulo", label: "Título" },
            { key: "publicoAlvo", label: "Público-alvo", render: (r) => (r.publicoAlvo === "todas" ? "Todas" : r.publicoAlvo === "profissionais" ? "Profissionais" : "Contratantes") },
            { key: "regional", label: "Filtro regional", valor: () => "", render: (r) => r.filtroRegional ?? "—" },
            { key: "assinatura", label: "Filtro por assinatura", valor: (r) => (r.filtroAssinatura ? 1 : 0), render: (r) => (r.filtroAssinatura ? "Sim" : "Não") },
            { key: "validade", label: "Validade", valor: (r) => r.validade, render: (r) => dataBR(r.validade) },
            { key: "publicadoEm", label: "Publicado em", valor: (r) => r.publicadoEm, render: (r) => dataHoraBR(r.publicadoEm) },
          ]}
          linhas={avisos}
        />
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge variant="pendente">Sem notificação no aparelho</Badge>
          <Badge variant="ativo">Exceções: segurança regional grave · aviso de 30 dias</Badge>
        </div>
      </section>

      <RodapeInterdicoes />
    </div>
  );
}

export default function AdminMural() {
  return (
    <Providers>
      <AdminShell>
        <AdminGuard>
          <MuralAdmin />
        </AdminGuard>
      </AdminShell>
    </Providers>
  );
}
