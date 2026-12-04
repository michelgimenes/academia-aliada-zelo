"use client";

// AD-10 — Gestão de planos (Admin/SuperAdmin): estados ativo/inativo/descontinuado,
// cupons (lista simples), alerta de assinantes impactados e contribuição líquida perdida
// (valores do PRD §51.3: mensal R$ 43,41 e anual R$ 17,18 por mês).
// AD-25 — criação de planos adicionais (nome, ciclo, preço, conteúdo), com estados e
// remoção apenas sem assinantes; a tabela base do PRD §51.1 é protegida.
// Proibido alterar faixa de preço ou janela da profissional — texto fixo.
import * as React from "react";
import { AdminShell, Providers } from "@/components/shell";
import { AdminGuard, gravarTrilha, rotuloAutor, RodapeInterdicoes, useAdminAtual, useLocalState } from "@/app/admin/_admin/guard";
import { AdminTable } from "@/app/admin/_admin/admin-table";
import { Badge, Button, Card, ConfirmDanger, Field, FixedNotice, Input, Modal, ScreenTitle, SectionTitle, Segmented, Textarea, WarningCard, toast, Caption } from "@/components/kit";
import { useApp, usePlanosMutations, useApiMutations, useProfissionais } from "@/lib/store";
import { PLANOS } from "@/lib/constants";
import type { PlanoExtra } from "@/lib/types";
import { brl, dataHoraBR, nowISO, uid } from "@/lib/utils";

const CONTRIBUICAO: Record<string, number> = { pro_mensal: 43.41, pro_anual: 17.18, livre: 0 };

type EstadoPlano = "ativo" | "inativo" | "descontinuado";

interface Cupom {
  id: string;
  codigo: string;
  descricao: string;
  validade: string;
}

function PlanosAdmin() {
  const db = useApp((s) => s.db);
  const { add, update, remove, isLoading } = useApiMutations();
  const admin = useAdminAtual();
  const autor = rotuloAutor(admin);
  const profissionais = useProfissionais();

  const [estados, setEstados] = useLocalState<Record<string, EstadoPlano>>("admin_planos_estados", {
    livre: "ativo",
    pro_mensal: "ativo",
    pro_anual: "ativo",
  });
  const [cupons, setCupons] = useLocalState<Cupom[]>("admin_cupons_demo", [
    { id: "cup_1", codigo: "BOASVINDAS10", descricao: "10% no primeiro ciclo da assinatura de software", validade: "2026-12-31" },
    { id: "cup_2", codigo: "ANUAL2026", descricao: "Desconto no ciclo anual, preservando o preço publicado", validade: "2026-06-30" },
  ]);
  const [novoCodigo, setNovoCodigo] = React.useState("");
  const [novaDescricao, setNovaDescricao] = React.useState("");
  const [erroCupom, setErroCupom] = React.useState<string | undefined>(undefined);

  // AD-25 — criação de planos adicionais
  const [criarAberto, setCriarAberto] = React.useState(false);
  const [novoPlanoNome, setNovoPlanoNome] = React.useState("");
  const [novoPlanoCiclo, setNovoPlanoCiclo] = React.useState("");
  const [novoPlanoPreco, setNovoPlanoPreco] = React.useState("");
  const [novoPlanoRecursos, setNovoPlanoRecursos] = React.useState("");
  const [errosPlano, setErrosPlano] = React.useState<{ nome?: string; ciclo?: string; preco?: string; recursos?: string }>({});
  const [removerAlvo, setRemoverAlvo] = React.useState<PlanoExtra | null>(null);

  const assinantes = (planoId: string) => profissionais.filter((p) => p.plano.id === planoId);

  const mudarEstado = (planoId: string, nome: string, novo: EstadoPlano) => {
    const anterior = estados[planoId] ?? "ativo";
    if (anterior === novo) return;
    setEstados({ ...estados, [planoId]: novo });
    const impactados = assinantes(planoId).length;
    const perda = brl(impactados * (CONTRIBUICAO[planoId] ?? 0));
    gravarTrilha(
      add,
      autor,
      `Plano ${nome}`,
      anterior,
      novo,
      `Estado alterado no painel de planos. Assinantes impactados: ${impactados}. Contribuição líquida perdida estimada: ${perda}/mês.`
    );
    toast.info(`Plano ${nome}: ${novo}. Assinantes impactados: ${impactados}.`);
  };

  const adicionarCupom = () => {
    if (!novoCodigo.trim() || !novaDescricao.trim()) {
      setErroCupom("Informe código e descrição do cupom.");
      return;
    }
    const cupom: Cupom = {
      id: `cup_${Date.now().toString(36)}`,
      codigo: novoCodigo.trim().toUpperCase(),
      descricao: novaDescricao.trim(),
      validade: new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10),
    };
    setCupons([...cupons, cupom]);
    gravarTrilha(
      add,
      autor,
      `Cupom ${cupom.codigo}`,
      "inexistente",
      "ativo",
      `Cupom criado (lista simples de demonstração): ${cupom.descricao}. Validade ${cupom.validade}.`
    );
    setNovoCodigo("");
    setNovaDescricao("");
    setErroCupom(undefined);
    toast.sucesso("Cupom adicionado à lista.");
  };

  // AD-25 — criação de plano adicional (a tabela base do PRD §51.1 é protegida)
  const abrirCriacao = () => {
    setNovoPlanoNome("");
    setNovoPlanoCiclo("");
    setNovoPlanoPreco("");
    setNovoPlanoRecursos("");
    setErrosPlano({});
    setCriarAberto(true);
  };

  const criarPlano = async () => {
    const nov: typeof errosPlano = {};
    const nome = novoPlanoNome.trim();
    const ciclo = novoPlanoCiclo.trim();
    const preco = novoPlanoPreco.trim();
    const recursos = novoPlanoRecursos.split("\n").map((r) => r.trim()).filter(Boolean);
    if (!nome) nov.nome = "Informe o nome do plano.";
    else if ([...PLANOS, ...db.planos].some((p) => p.nome.toLowerCase() === nome.toLowerCase())) nov.nome = "Já existe plano com este nome.";
    if (!ciclo) nov.ciclo = "Informe o ciclo (ex.: Mensal, Anual).";
    if (!preco) nov.preco = "Informe o preço publicado (ex.: R$ 39,90 por mês).";
    if (recursos.length === 0) nov.recursos = "Liste o conteúdo do plano — uma linha por item.";
    setErrosPlano(nov);
    if (Object.keys(nov).length > 0) return;
    await add("planos", {
      id: uid("pln"),
      nome,
      ciclo,
      preco,
      recursos,
      estado: "ativo" as const,
      criadoEm: nowISO(),
    });
    gravarTrilha(
      add,
      autor,
      `Plano criado — ${nome}`,
      "inexistente",
      "ativo",
      `Plano adicional criado (${ciclo}, ${preco}) com ${recursos.length} item(ns) de conteúdo. Publicado no comparativo da assinatura.`
    );
    toast.sucesso(`Plano ${nome} criado, ativo e publicado no comparativo da assinatura.`);
    setCriarAberto(false);
  };

  const mudarEstadoExtra = (planoId: string, nome: string, novo: PlanoExtra["estado"]) => {
    const extra = db.planos.find((p) => p.id === planoId);
    if (!extra || extra.estado === novo) return;
    update("planos", planoId, { estado: novo });
    const impactados = assinantes(planoId).length;
    gravarTrilha(
      add,
      autor,
      `Plano criado — ${nome}`,
      extra.estado,
      novo,
      `Estado alterado no painel de planos. Assinantes impactados: ${impactados}.`
    );
    toast.info(`Plano ${nome}: ${novo}. Assinantes impactados: ${impactados}.`);
  };

  const removerPlanoExtra = async () => {
    if (!removerAlvo) return;
    if (assinantes(removerAlvo.id).length > 0) {
      toast.erro("Plano com assinantes não pode ser removido. Descontinue-o e aguarde as migrações.");
      setRemoverAlvo(null);
      return;
    }
    gravarTrilha(
      add,
      autor,
      `Plano criado — ${removerAlvo.nome}`,
      removerAlvo.estado,
      "removido",
      `Plano adicional removido por não ter assinantes.`
    );
    await remove("planos", removerAlvo.id);
    setRemoverAlvo(null);
    toast.sucesso("Plano removido da administração e do comparativo.");
  };

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <ScreenTitle>Planos e cupons</ScreenTitle>
        <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
          Criação de planos adicionais, estados e cupons, exclusivamente sobre a assinatura de software. A tabela base
          canônica é protegida (sem renomear nem remover); os estados abaixo são demonstrativos.
        </Caption>
        <div className="pt-2">
          <Button onClick={abrirCriacao}>Criar plano</Button>
        </div>
      </div>

      <FixedNotice tone="warning">
        Proibido alterar faixa de preço ou janela da profissional por este painel. A faixa de preço é definida
        exclusivamente pela profissional em seu perfil; a janela de disponibilidade é definida por ela na agenda. Nenhum
        campo de preço por serviço existe na administração.
      </FixedNotice>

      <section aria-label="Estados dos planos" className="grid gap-4">
        {PLANOS.map((p) => {
          const estado = estados[p.id] ?? "ativo";
          const impactados = estado === "ativo" ? 0 : assinantes(p.id).length;
          const perdaMensal = impactados * (CONTRIBUICAO[p.id] ?? 0);
          return (
            <Card key={p.id}>
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-heading text-base font-semibold">{p.nome}</p>
                    <p className="text-sm text-muted-foreground">{p.preco} · ciclo {p.ciclo}</p>
                  </div>
                  <Badge variant={estado === "ativo" ? "ativo" : estado === "inativo" ? "pendente" : "inativo"}>
                    {estado === "ativo" ? "Ativo" : estado === "inativo" ? "Inativo" : "Descontinuado"}
                  </Badge>
                </div>
                <Segmented<EstadoPlano>
                  value={estado}
                  onChange={(v) => mudarEstado(p.id, p.nome, v)}
                  options={[
                    { value: "ativo", label: "Ativo" },
                    { value: "inativo", label: "Inativo" },
                    { value: "descontinuado", label: "Descontinuado" },
                  ]}
                />
                <p className="text-sm text-muted-foreground">
                  Assinantes ativos neste plano (seed): {assinantes(p.id).length}
                </p>
                {estado !== "ativo" && (
                  <WarningCard>
                    Estado {estado}: {impactados} assinante(s) impactado(s). Contribuição líquida perdida estimada:{" "}
                    {brl(perdaMensal)}/mês — base da tabela canônica de contribuição (mensal R$ 43,41; anual R$ 17,18 por mês após cobrança,
                    impostos e custo do clube).
                  </WarningCard>
                )}
              </div>
            </Card>
          );
        })}
      </section>

      <section aria-label="Planos criados na administração" className="grid gap-4">
        <SectionTitle>Planos criados na administração ({db.planos.length})</SectionTitle>
        {db.planos.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Nenhum plano adicional criado. Planos criados e ativos aparecem no comparativo de planos da assinatura e podem ser contratados.
          </p>
        ) : (
          db.planos.map((p) => {
            const impactados = p.estado === "ativo" ? 0 : assinantes(p.id).length;
            return (
              <Card key={p.id}>
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-heading text-base font-semibold">{p.nome}</p>
                      <p className="text-sm text-muted-foreground">{p.preco} · ciclo {p.ciclo} · criado em {dataHoraBR(p.criadoEm)}</p>
                    </div>
                    <Badge variant={p.estado === "ativo" ? "ativo" : p.estado === "inativo" ? "pendente" : "inativo"}>
                      {p.estado === "ativo" ? "Ativo" : p.estado === "inativo" ? "Inativo" : "Descontinuado"}
                    </Badge>
                  </div>
                  <Segmented<PlanoExtra["estado"]>
                    value={p.estado}
                    onChange={(v) => mudarEstadoExtra(p.id, p.nome, v)}
                    options={[
                      { value: "ativo", label: "Ativo" },
                      { value: "inativo", label: "Inativo" },
                      { value: "descontinuado", label: "Descontinuado" },
                    ]}
                  />
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    {p.recursos.map((r) => <li key={r}>· {r}</li>)}
                  </ul>
                  <p className="text-sm text-muted-foreground">
                    Assinantes ativos neste plano: {assinantes(p.id).length}
                  </p>
                  {p.estado !== "ativo" && impactados > 0 && (
                    <WarningCard>
                      Estado {p.estado}: {impactados} assinante(s) impactado(s).
                    </WarningCard>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" onClick={() => setRemoverAlvo(p)}>Remover plano</Button>
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </section>

      <section aria-label="Cupons">
        <SectionTitle className="mb-3">Cupons (lista simples)</SectionTitle>
        <AdminTable
          ariaLabel="Cupons de assinatura"
          ordenacaoInicial={{ key: "codigo", dir: "asc" }}
          colunas={[
            { key: "codigo", label: "Código" },
            { key: "descricao", label: "Descrição" },
            { key: "validade", label: "Validade" },
          ]}
          linhas={cupons}
          textoVazio="Nenhum cupom cadastrado."
        />
        <Card className="mt-4">
          <div className="grid gap-3 sm:grid-cols-[1fr_2fr_auto] sm:items-end">
            <Field label="Código" required>
              <Input value={novoCodigo} onChange={(e) => setNovoCodigo(e.target.value.toUpperCase())} placeholder="Ex.: VERAO2026" aria-label="Código do cupom" />
            </Field>
            <Field label="Descrição" required error={erroCupom}>
              <Input value={novaDescricao} onChange={(e) => setNovaDescricao(e.target.value)} placeholder="Ex.: 15% no primeiro ciclo" aria-label="Descrição do cupom" />
            </Field>
            <Button onClick={adicionarCupom}>Adicionar</Button>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Cupom opera exclusivamente sobre a assinatura de software; nunca sobre o valor do serviço entre as partes.
          </p>
        </Card>
      </section>

      <section aria-label="Histórico de planos">
        <SectionTitle className="mb-2">Histórico na trilha</SectionTitle>
        <AdminTable
          ariaLabel="Histórico de alterações de planos e cupons"
          ordenacaoInicial={{ key: "dataHora", dir: "desc" }}
          rolar
          colunas={[
            { key: "dataHora", label: "Data e hora", valor: (r) => r.dataHora, render: (r) => dataHoraBR(r.dataHora) },
            { key: "alvo", label: "Alvo" },
            { key: "estadoAnterior", label: "Antes" },
            { key: "estadoNovo", label: "Depois" },
            { key: "motivo", label: "Motivo" },
          ]}
          linhas={db.trilha.filter((t) => t.alvo.startsWith("Plano") || t.alvo.startsWith("Cupom"))}
        />
        <p className="mt-2 text-xs text-muted-foreground">Última atualização do store: {dataHoraBR(nowISO())}</p>
      </section>

      <RodapeInterdicoes />

      {/* AD-25 — criação de plano adicional */}
      <Modal
        open={criarAberto}
        onClose={() => setCriarAberto(false)}
        titulo="Criar plano de assinatura"
        actions={
          <div className="flex flex-col gap-2">
            <Button onClick={criarPlano} disabled={isLoading("planos")}>Criar e publicar no comparativo</Button>
            <Button variant="secondary" onClick={() => setCriarAberto(false)}>Cancelar</Button>
          </div>
        }
      >
        <div className="space-y-3">
          <Field label="Nome do plano" required error={errosPlano.nome}>
            <Input value={novoPlanoNome} onChange={(e) => setNovoPlanoNome(e.target.value)} maxLength={60} placeholder="Ex.: PRO Semestral" aria-label="Nome do plano" />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Ciclo" required error={errosPlano.ciclo}>
              <Input value={novoPlanoCiclo} onChange={(e) => setNovoPlanoCiclo(e.target.value)} maxLength={30} placeholder="Ex.: Semestral" aria-label="Ciclo do plano" />
            </Field>
            <Field label="Preço publicado" required error={errosPlano.preco}>
              <Input value={novoPlanoPreco} onChange={(e) => setNovoPlanoPreco(e.target.value)} maxLength={60} placeholder="Ex.: R$ 259,00 por semestre" aria-label="Preço do plano" />
            </Field>
          </div>
          <Field label="Conteúdo do plano (uma linha por item)" required error={errosPlano.recursos}>
            <Textarea value={novoPlanoRecursos} onChange={(e) => setNovoPlanoRecursos(e.target.value)} className="min-h-[120px]" aria-label="Conteúdo do plano" />
          </Field>
          <FixedNotice>
            O plano entra no comparativo de planos da assinatura como plano pago. A tabela base canônica
            (LIVRE, PRO Mensal, PRO Anual) permanece protegida: sem renomear nem remover. Cupom nunca incide sobre o
            valor do serviço entre as partes.
          </FixedNotice>
        </div>
      </Modal>

      <ConfirmDanger
        open={removerAlvo !== null}
        onClose={() => setRemoverAlvo(null)}
        onConfirm={removerPlanoExtra}
        titulo={`Remover plano ${removerAlvo?.nome ?? ""}`}
        texto={`Remoção definitiva do plano criado pela administração. Assinantes neste plano: ${removerAlvo ? assinantes(removerAlvo.id).length : 0}. Planos com assinantes não podem ser removidos.`}
        botaoConfirmar="Remover plano"
      />
    </div>
  );
}

export default function AdminPlanos() {
  return (
    <Providers>
      <AdminShell>
        <AdminGuard>
          <PlanosAdmin />
        </AdminGuard>
      </AdminShell>
    </Providers>
  );
}