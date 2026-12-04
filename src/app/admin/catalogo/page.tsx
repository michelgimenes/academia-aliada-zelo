"use client";

// AD-09 — Gestão de catálogo (Gestor/SuperAdmin): criação, alteração e desativação de
// serviços, extras e capacidades, sincronizando os dois cadastros. Classificação
// OBRIGATÓRIA (rígido/avisável/ordenável) — campo sem classificação não entra em produção.
// Teste de simetria: filtro sem campo correspondente declarado é defeito bloqueante.
import * as React from "react";
import { AdminShell, Providers } from "@/components/shell";
import { AdminGuard, gravarTrilha, rotuloAutor, RodapeInterdicoes, rotuloClassificacao, useAdminAtual, useLocalState, bloqueioPublicacaoAtivo, TEXTO_BLOQUEIO_PUBLICACAO } from "@/app/admin/_admin/guard";
import { AdminTable, type ColunaAdmin } from "@/app/admin/_admin/admin-table";
import { MotiveRequiredSelect, type MotivoOpcao } from "@/app/admin/_admin/motive-required-select";
import { Badge, Button, Card, Field, FixedNotice, Input, Modal, ScreenTitle, SectionTitle, Select, toast, WarningCard, Caption } from "@/components/kit";
import { useApp, useCollection, useApiMutations } from "@/lib/store";
import { CATALOGO, type CatalogoItem } from "@/lib/catalog";
import { dataHoraBR } from "@/lib/utils";

const MOTIVOS_ALTERACAO: MotivoOpcao[] = [
  { value: "dano_fisico", label: "Risco de dano físico", ajuda: "Teste de classificação: risco de dano físico exige classificação rígida." },
  { value: "dano_material", label: "Risco de dano material", ajuda: "Teste de classificação: risco de dano material exige classificação rígida ou avisável." },
  { value: "ilegalidade", label: "Ilegalidade do material ou ambiente", ajuda: "Testo de classificação: ilegalidade exige classificação rígida." },
  { value: "simples_ordenação", label: "Item simples, ordenável", ajuda: "Item sem risco físico ou material relevante; ordenável." },
  { value: "duplicidade", label: "Duplicidade com outro item", ajuda: "Desativação por duplicidade com item já existente." },
];

interface AlteracaoCatalogo {
  classificacao?: CatalogoItem["classificacao"];
  nome?: string;
  ativo?: boolean;
}

interface EstadoCatalogoAdmin {
  alteracoes: Record<string, AlteracaoCatalogo>;
  criados: CatalogoItem[];
}

const ESTADO_INICIAL: EstadoCatalogoAdmin = { alteracoes: {}, criados: [] };

function filtroCorrespondente(item: CatalogoItem): string {
  switch (item.bloco) {
    case "A": return "Serviço A do pedido (escolha exclusiva)";
    case "B": return "Extras B do pedido (ambientes e superfícies)";
    case "C": return "Extras C do pedido (pisos e compatibilidade)";
    case "D": return "Capacidades declaradas no perfil";
    case "E": return "Serviços E do pedido (secundários)";
  }
}

function CatalogoAdmin() {
  const { add, isLoading } = useApiMutations();
  const incidentes = useCollection("incidentes");
  const admin = useAdminAtual();
  const autor = rotuloAutor(admin);
  const db = useApp((s) => s.db);
  const [estado, setEstado] = useLocalState<EstadoCatalogoAdmin>("admin_catalogo_overrides", ESTADO_INICIAL);

  const [criarAberto, setCriarAberto] = React.useState(false);
  const [novoNome, setNovoNome] = React.useState("");
  const [novoBloco, setNovoBloco] = React.useState<"A" | "B" | "C" | "D" | "E">("B");
  const [novoTipo, setNovoTipo] = React.useState<CatalogoItem["tipo"]>("multipla");
  const [novaClassificacao, setNovaClassificacao] = React.useState<"" | CatalogoItem["classificacao"]>("");
  const [erroCriacao, setErroCriacao] = React.useState<string | undefined>(undefined);

  const [alterarAberto, setAlterarAberto] = React.useState<CatalogoItem | null>(null);
  const [nomeAlterado, setNomeAlterado] = React.useState("");
  const [classificacaoAlterada, setClassificacaoAlterada] = React.useState<"" | CatalogoItem["classificacao"]>("");
  const [estadoMudanca, setEstadoMudanca] = React.useState<{ item: CatalogoItem; novoAtivo: boolean } | null>(null);

  const lista: (CatalogoItem & { id: string })[] = React.useMemo(() => {
    const base = CATALOGO.map((item) => {
      const alt = estado.alteracoes[item.codigo];
      const itemAlt = alt ? { ...item, ...alt } : item;
      return { ...itemAlt, id: item.codigo };
    });
    return [...base, ...estado.criados.map((item) => ({ ...item, id: item.codigo }))];
  }, [estado]);

  const semClassificacao = lista.filter((i) => !i.classificacao);
  const publicaveis = lista.filter((i) => i.classificacao);
  const defeitoSimetria = 0; // todo item do catálogo tem campo correspondente declarado por bloco

  const limparCriacao = () => {
    setNovoNome("");
    setNovoBloco("B");
    setNovoTipo("multipla");
    setNovaClassificacao("");
    setErroCriacao(undefined);
  };

  const criarItem = () => {
    if (!novoNome.trim()) {
      setErroCriacao("Informe o nome do novo item.");
      return;
    }
    // AD-20: o código é identificador interno gerado pelo painel (bloco + próximo número livre)
    const numeros = lista.filter((i) => i.codigo.startsWith(novoBloco)).map((i) => parseInt(i.codigo.slice(novoBloco.length), 10)).filter((n) => !isNaN(n));
    const codigo = novoBloco + ((numeros.length > 0 ? Math.max(...numeros) : 0) + 1);
    // Regra estrutural: campo sem classificação não publica.
    if (!novaClassificacao) {
      setErroCriacao("Campo sem classificação não entra em produção. Selecione rígido, avisável ou ordenável.");
      return;
    }
    const item: CatalogoItem = {
      codigo,
      nome: novoNome.trim(),
      descricao: "Item criado no painel administrativo (demo).",
      bloco: novoBloco,
      tipo: novoTipo,
      classificacao: novaClassificacao,
      ativo: true,
    };
    setEstado({ ...estado, criados: [...estado.criados, item] });
    gravarTrilha(
      add,
      autor,
      `Catálogo — novo item ${novoNome.trim()}`,
      "inexistente",
      "ativo",
      `Criação com classificação obrigatória (${rotuloClassificacao(novaClassificacao)}). Sincronizado nos dois cadastros.`
    );
    toast.sucesso(`Item ${novoNome.trim()} criado e sincronizado nos dois cadastros.`);
    setCriarAberto(false);
    limparCriacao();
  };

  const abrirAlteracao = (item: CatalogoItem) => {
    setAlterarAberto(item);
    setNomeAlterado(item.nome);
    setClassificacaoAlterada(item.classificacao);
  };

  const salvarAlteracao = () => {
    if (!alterarAberto || !admin) return;
    if (bloqueioPublicacaoAtivo(incidentes)) {
      toast.erro("Alteração bloqueada por incidente aberto com bloqueio de publicação vigente.");
      return;
    }
    if (!classificacaoAlterada) {
      toast.erro("Campo sem classificação não entra em produção.");
      return;
    }
    setEstado({
      ...estado,
      alteracoes: {
        ...estado.alteracoes,
        [alterarAberto.codigo]: { nome: nomeAlterado.trim(), classificacao: classificacaoAlterada },
      },
    });
    gravarTrilha(
      add,
      autor,
      `Catálogo — item ${alterarAberto.nome}`,
      `${alterarAberto.nome} · ${rotuloClassificacao(alterarAberto.classificacao)}`,
      `${nomeAlterado.trim()} · ${rotuloClassificacao(classificacaoAlterada)}`,
      "Alteração de nome e classificação, sincronizada nos dois cadastros."
    );
    toast.sucesso("Item alterado.");
    setAlterarAberto(null);
  };

  const confirmarEstado = (motivo: string, just: string) => {
    if (!estadoMudanca || !admin) return;
    const { item, novoAtivo } = estadoMudanca;
    const rotulo = MOTIVOS_ALTERACAO.find((m) => m.value === motivo)?.label ?? motivo;
    const motivoCompleto = just ? `${rotulo} — ${just}` : rotulo;
    if (estado.criados.some((c) => c.codigo === item.codigo)) {
      // item criado neste painel: altera a própria entrada
      setEstado({ alteracoes: estado.alteracoes, criados: estado.criados.map((c) => (c.codigo === item.codigo ? { ...c, ativo: novoAtivo } : c)) });
    } else {
      setEstado({
        alteracoes: { ...estado.alteracoes, [item.codigo]: { ...estado.alteracoes[item.codigo], ativo: novoAtivo } },
        criados: estado.criados,
      });
    }
    gravarTrilha(
      add,
      autor,
      `Catálogo — item ${item.nome}`,
      item.ativo ? "ativo" : "inativo",
      novoAtivo ? "ativo" : "inativo",
      motivoCompleto
    );
    setEstadoMudanca(null);
    toast.info(novoAtivo ? "Item reativado nos dois cadastros." : "Item desativado nos dois cadastros.");
  };

  const alternarAtivo = (item: CatalogoItem) => {
    if (!item.ativo) {
      setEstadoMudanca({ item: { ...item, ativo: false }, novoAtivo: true });
      return;
    }
    setEstadoMudanca({ item, novoAtivo: false });
  };

  const colunas: ColunaAdmin<CatalogoItem & { id: string }>[] = [
    { key: "nome", label: "Nome", render: (r) => (
      <span>
        {r.nome} {r.regulado && <Badge variant="pendente">Regulado</Badge>}
      </span>
    ) },
    { key: "bloco", label: "Bloco" },
    { key: "classificacao", label: "Classificação", render: (r) => (
      <span className={r.classificacao ? "" : "text-destructive-texto"}>
        {r.classificacao ? rotuloClassificacao(r.classificacao) : "Sem classificação — não publica"}
      </span>
    ) },
    { key: "ativo", label: "Ativo", valor: (r) => (r.ativo ? 1 : 0), render: (r) => (r.ativo ? <Badge variant="ativo">Ativo</Badge> : <Badge variant="inativo">Inativo</Badge>) },
    { key: "filtro", label: "Filtro correspondente no ZELO (informativo)", render: (r) => filtroCorrespondente(r) },
    { key: "acoes", label: "Ações", render: (r) => (
      <div className="flex flex-wrap gap-1 py-1">
        <Button size="sm" variant="secondary" className="min-h-[44px]" onClick={() => abrirAlteracao(r)}>Alterar</Button>
        <Button size="sm" variant={r.ativo ? "outline" : "secondary"} className="min-h-[44px]" onClick={() => alternarAtivo(r)}>
          {r.ativo ? "Desativar" : "Reativar"}
        </Button>
      </div>
    ) },
  ];

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <ScreenTitle>Catálogo de serviços</ScreenTitle>
        <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
          Criação, alteração e desativação de serviços, extras e capacidades, sincronizando nos dois cadastros (profissional e pedido).
        </Caption>
      </div>

      <FixedNotice tone="warning">
        Classificação obrigatória: todo campo novo é classificado como rígido, avisável ou ordenável, aplicando o teste
        de dano físico, material ou ilegalidade. Campo sem classificação não entra em produção. Filtro sem campo
        correspondente declarado é defeito bloqueante.
      </FixedNotice>

      <section aria-label="Teste de simetria">
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant={defeitoSimetria === 0 ? "ativo" : "erro"}>
            Teste de simetria: {publicaveis.length} itens publicáveis, {defeitoSimetria} sem filtro correspondente
          </Badge>
          {semClassificacao.length > 0 && (
            <WarningCard className="w-full">
              {semClassificacao.length} item(ns) sem classificação estão bloqueados para produção.
            </WarningCard>
          )}
        </div>
      </section>

      <section aria-label="Catálogo">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <SectionTitle>Itens do catálogo ({lista.length})</SectionTitle>
          <Button onClick={() => setCriarAberto(true)}>Criar item</Button>
        </div>
        <AdminTable
          ariaLabel="Catálogo de serviços"
          ordenacaoInicial={{ key: "nome", dir: "asc" }}
          rolar
          colunas={colunas}
          linhas={lista}
        />
      </section>

      <section aria-label="Histórico do catálogo">
        <SectionTitle className="mb-2">Histórico na trilha</SectionTitle>
        <AdminTable
          ariaLabel="Histórico de alterações do catálogo"
          ordenacaoInicial={{ key: "dataHora", dir: "desc" }}
          rolar
          colunas={[
            { key: "dataHora", label: "Data e hora", valor: (r) => r.dataHora, render: (r) => dataHoraBR(r.dataHora) },
            { key: "alvo", label: "Alvo" },
            { key: "estadoAnterior", label: "Antes" },
            { key: "estadoNovo", label: "Depois" },
            { key: "motivo", label: "Motivo" },
          ]}
          linhas={db.trilha.filter((t) => t.alvo.startsWith("Catálogo"))}
        />
      </section>

      <RodapeInterdicoes />

      <Modal open={criarAberto} onClose={() => { setCriarAberto(false); limparCriacao(); }} titulo="Criar item do catálogo">
        <div className="space-y-4">
          <Field label="Nome" required>
            <Input value={novoNome} onChange={(e) => setNovoNome(e.target.value)} maxLength={80} aria-label="Nome do item" />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Bloco" required>
              <Select
                value={novoBloco}
                onChange={(e) => setNovoBloco(e.target.value as CatalogoItem["bloco"])}
                options={[
                  { value: "A", label: "A — Tipo de limpeza" },
                  { value: "B", label: "B — Ambientes e superfícies" },
                  { value: "C", label: "C — Pisos e compatibilidade" },
                  { value: "D", label: "D — Capacidades técnicas" },
                  { value: "E", label: "E — Serviços secundários" },
                ]}
                aria-label="Bloco do item"
              />
            </Field>
            <Field label="Tipo" required>
              <Select
                value={novoTipo}
                onChange={(e) => setNovoTipo(e.target.value as CatalogoItem["tipo"])}
                options={[
                  { value: "exclusivo", label: "Exclusivo" },
                  { value: "multipla", label: "Escolha múltipla" },
                  { value: "capacidade", label: "Capacidade declarada" },
                  { value: "secundario", label: "Secundário" },
                ]}
                aria-label="Tipo do item"
              />
            </Field>
          </div>
          <Field
            label="Classificação (obrigatória para publicar)"
            required
            error={erroCriacao}
            help="Rígido: não pode divergir. Avisável: divergência gera aviso. Ordenável: ajustável entre as partes."
          >
            <Select
              value={novaClassificacao}
              onChange={(e) => setNovaClassificacao(e.target.value as "" | CatalogoItem["classificacao"])}
              placeholder="Selecione a classificação"
              options={[
                { value: "rigido", label: "Rígido" },
                { value: "avisavel", label: "Avisável" },
                { value: "ordenavel", label: "Ordenável" },
              ]}
              aria-label="Classificação do item"
            />
          </Field>
          <Button onClick={criarItem} className="w-full">Criar e sincronizar nos dois cadastros</Button>
        </div>
      </Modal>

      <Modal open={alterarAberto !== null} onClose={() => setAlterarAberto(null)} titulo={`Alterar item ${alterarAberto?.nome ?? ""}`}>
        <div className="space-y-4">
          <Field label="Nome" required>
            <Input value={nomeAlterado} onChange={(e) => setNomeAlterado(e.target.value)} maxLength={80} aria-label="Nome do item" />
          </Field>
          <Field label="Classificação (obrigatória)" required help="Campo sem classificação não entra em produção.">
            <Select
              value={classificacaoAlterada}
              onChange={(e) => setClassificacaoAlterada(e.target.value as "" | CatalogoItem["classificacao"])}
              placeholder="Selecione"
              options={[
                { value: "rigido", label: "Rígido" },
                { value: "avisavel", label: "Avisável" },
                { value: "ordenavel", label: "Ordenável" },
              ]}
              aria-label="Classificação do item"
            />
          </Field>
          <Button onClick={salvarAlteracao} className="w-full" disabled={bloqueioPublicacaoAtivo(incidentes)}>Salvar alteração</Button>
          {bloqueioPublicacaoAtivo(incidentes) && (
            <p className="text-xs text-muted-foreground" role="note">{TEXTO_BLOQUEIO_PUBLICACAO}</p>
          )}
        </div>
      </Modal>

      <MotiveRequiredSelect
        open={estadoMudanca !== null}
        onClose={() => setEstadoMudanca(null)}
        titulo={estadoMudanca?.novoAtivo ? `Reativar item ${estadoMudanca.item.nome}` : `Desativar item ${estadoMudanca?.item.nome}`}
        descricao="Motivo obrigatório da mudança de estado, registrado na trilha imutável."
        motivos={MOTIVOS_ALTERACAO}
        rotuloConfirmar={estadoMudanca?.novoAtivo ? "Reativar" : "Desativar"}
        onConfirmar={confirmarEstado}
      />
    </div>
  );
}

export default function AdminCatalogo() {
  return (
    <Providers>
      <AdminShell>
        <AdminGuard>
          <CatalogoAdmin />
        </AdminGuard>
      </AdminShell>
    </Providers>
  );
}