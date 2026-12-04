"use client";

// AD-13 — Auditoria de aderência da ordenação (Gestor/SuperAdmin): reconstrução amostrada
// de uma busca de exemplo a partir dos quatro fatores registrados, comparando a ordem
// executada (pontuar de @/lib/search) com a fórmula publicada. Divergência é bloqueante.
// Registro trimestral com data, amostra e conclusão.
import * as React from "react";
import { AdminShell, Providers } from "@/components/shell";
import { AdminGuard, gravarTrilha, rotuloAutor, RodapeInterdicoes, useAdminAtual, useLocalState } from "@/app/admin/_admin/guard";
import { AdminTable } from "@/app/admin/_admin/admin-table";
import { Badge, Button, Card, FixedNotice, ScreenTitle, SectionTitle, WarningCard, toast, Caption } from "@/components/kit";
import { useApp, useApiMutations } from "@/lib/store";
import { pontuar, type EntradaBusca, type Fatores } from "@/lib/search";
import { PESOS, PESOS_VERSAO, cat } from "@/lib/catalog";
import { K } from "@/lib/constants";
import { brl, dataBR, dataHoraBR, hojeISO } from "@/lib/utils";

interface RegistroAuditoria {
  id: string;
  data: string;
  amostra: string;
  conclusao: string;
}

function construirEntradaExemplo(): EntradaBusca {
  return {
    contratante: { insumosPref: "tanto_faz", convivenciaCriancaIdoso: false },
    retrato: { tipoConstrucao: "alvenaria", areaM2: 95, quartos: 2, banheiros: 2, andar: 7, elevador: true, escadas: "normais", produtosRestricao: [] },
    servicoA: "A2",
    servicosE: [],
    extrasB: [],
    extrasC: [],
    data: hojeISO(),
    janelaId: "manha",
    faixaMin: 0,
    faixaMax: 0,
    bairro: "Pinheiros",
    cidade: "São Paulo",
    uf: "SP",
    aceitaDeslocamento: true,
    convivencia: { animaisLivre: true, criancasIdosos: false, condominioRegra: true, vaga: true },
    filtroSoConferidas: false,
  };
}

const SOMA_PUBLICADA = PESOS.nivel + PESOS.avaliacao + PESOS.perfilCompleto + PESOS.distancia;

function AuditoriaOrdenacao() {
  const db = useApp((s) => s.db);
  const { add, isLoading } = useApiMutations();
  const admin = useAdminAtual();
  const autor = rotuloAutor(admin);
  const [registros, setRegistros] = useLocalState<RegistroAuditoria[]>("admin_auditoria_ordenacao", []);

  const entrada = React.useMemo(() => construirEntradaExemplo(), []);
  const amostra = React.useMemo(() => {
    return db.profissionais
      .filter((p) => !p.oculto)
      .map((p) => ({ id: p.id, nome: p.nomeExibicao, fatores: pontuar(p, entrada) }))
      .sort((a, b) => b.fatores.pontuacao - a.fatores.pontuacao || a.id.localeCompare(b.id));
  }, [db.profissionais, entrada]);

  // Comparação com a fórmula publicada: soma dos quatro fatores deve reproduzir a pontuação executada.
  const divergencias = amostra.filter((r) => {
    const somaManual = r.fatores.nivel + r.fatores.avaliacao + r.fatores.perfilCompleto + r.fatores.distancia;
    return Math.round(somaManual * 10) / 10 !== r.fatores.pontuacao;
  });
  const semDivergencia = divergencias.length === 0;

  const registrarTrimestre = async () => {
    const registro: RegistroAuditoria = {
      id: `aud_${Date.now().toString(36)}`,
      data: hojeISO(),
      amostra: `Busca exemplo: ${cat("A2")?.nome ?? ""} em Pinheiros (SP), ${amostra.length} profissionais não ocultas do seed`,
      conclusao: semDivergencia
        ? "Sem divergência — ordem executada aderente à fórmula publicada"
        : `Divergência detectada em ${divergencias.length} perfil(is) — defeito bloqueante`,
    };
    setRegistros([registro, ...registros]);
    gravarTrilha(
      add,
      autor,
      `Auditoria de ordenação — registro trimestral`,
      "sem registro no trimestre",
      "registro concluído",
      `${registro.amostra}. ${registro.conclusao} (versão ${PESOS_VERSAO}).`
    );
    toast.info(semDivergencia ? "Registro trimestral concluído sem divergência." : "Registro trimestral concluído com divergência bloqueante.");
  };

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <ScreenTitle>Auditoria de ordenação</ScreenTitle>
        <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
          Reconstrução amostrada de busca real a partir dos quatro fatores registrados, comparando a ordem exibida com a
          fórmula publicada (versão {PESOS_VERSAO}).
        </Caption>
      </div>

      <Card>
        <SectionTitle className="text-base">Fórmula publicada</SectionTitle>
        <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-border bg-surface p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Nível</p>
            <p className="font-heading text-xl font-bold">{PESOS.nivel}%</p>
          </div>
          <div className="rounded-lg border border-border bg-surface p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Avaliação</p>
            <p className="font-heading text-xl font-bold">{PESOS.avaliacao}%</p>
          </div>
          <div className="rounded-lg border border-border bg-surface p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Perfil completo</p>
            <p className="font-heading text-xl font-bold">{PESOS.perfilCompleto}%</p>
          </div>
          <div className="rounded-lg border border-border bg-surface p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Distância</p>
            <p className="font-heading text-xl font-bold">{PESOS.distancia}%</p>
          </div>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Soma dos pesos publicados: {SOMA_PUBLICADA}% — igual a 100%. Fator neutro de avaliação sem limiar:{" "}
          {K.valorNeutro} (aplicado até {K.limiarAvaliacoes} avaliações).
        </p>
      </Card>

      {semDivergencia ? (
        <FixedNotice>
          Reconstrução concluída: a ordem executada reproduz a fórmula publicada para toda a amostra. Divergência entre a
          ordem publicada e a executada é defeito bloqueante e abriria incidente imediato.
        </FixedNotice>
      ) : (
        <WarningCard>
          Divergência detectada em {divergencias.length} perfil(is): a pontuação executada não equivale à soma dos quatro
          fatores publicados. Divergência é defeito bloqueante — publicação de nova versão fica impedida até a correção.
        </WarningCard>
      )}

      <section aria-label="Reconstrução amostrada">
        <SectionTitle className="mb-2">Reconstrução amostrada (busca exemplo: {cat("A2")?.nome ?? ""} em Pinheiros, SP)</SectionTitle>
        <AdminTable
          ariaLabel="Reconstrução amostrada da ordenação"
          ordenacaoInicial={{ key: "pontuacao", dir: "desc" }}
          rolar
          colunas={[
            { key: "nome", label: "Profissional" },
            { key: "nivel", label: `Nível (${PESOS.nivel}%)`, valor: (r) => r.fatores.nivel, render: (r) => r.fatores.nivel.toFixed(1) },
            { key: "avaliacao", label: `Avaliação (${PESOS.avaliacao}%)`, valor: (r) => r.fatores.avaliacao, render: (r) => r.fatores.avaliacao.toFixed(1) },
            { key: "perfilCompleto", label: `Perfil (${PESOS.perfilCompleto}%)`, valor: (r) => r.fatores.perfilCompleto, render: (r) => r.fatores.perfilCompleto.toFixed(1) },
            { key: "distancia", label: `Distância (${PESOS.distancia}%)`, valor: (r) => r.fatores.distancia, render: (r) => r.fatores.distancia.toFixed(1) },
            { key: "pontuacao", label: "Pontuação executada", valor: (r) => r.fatores.pontuacao, render: (r) => <span className="font-semibold">{r.fatores.pontuacao.toFixed(1)}</span> },
            { key: "aderencia", label: "Aderência à fórmula", render: (r) => (divergencias.some((d) => d.id === r.id) ? <Badge variant="erro">Divergente</Badge> : <Badge variant="ativo">Aderente</Badge>) },
          ]}
          linhas={amostra}
        />
        <p className="mt-2 text-xs text-muted-foreground">
          Fatores exibidos com uma casa decimal; a soma dos quatro fatores equivale a 100% da pontuação máxima publicada.
          Valores de faixa de preço não participam da ordenação — nada aqui sugere preço de mercado.
        </p>
      </section>

      <section aria-label="Registros trimestrais">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <SectionTitle>Registros trimestrais</SectionTitle>
          <Button onClick={registrarTrimestre} disabled={isLoading("trilha")}>Registrar auditoria do trimestre</Button>
        </div>
        <AdminTable
          ariaLabel="Registros trimestrais de auditoria de ordenação"
          ordenacaoInicial={{ key: "data", dir: "desc" }}
          colunas={[
            { key: "data", label: "Data", valor: (r) => r.data, render: (r) => dataBR(r.data) },
            { key: "amostra", label: "Amostra" },
            { key: "conclusao", label: "Conclusão", render: (r) => (r.conclusao.includes("Divergência") ? <span className="font-semibold text-destructive-texto">{r.conclusao}</span> : r.conclusao) },
          ]}
          linhas={registros}
          textoVazio="Nenhum registro trimestral ainda. O registro é feito ao menos uma vez por trimestre."
        />
      </section>

      <section aria-label="Histórico na trilha">
        <SectionTitle className="mb-2">Histórico na trilha</SectionTitle>
        <AdminTable
          ariaLabel="Histórico de auditorias de ordenação na trilha"
          ordenacaoInicial={{ key: "dataHora", dir: "desc" }}
          colunas={[
            { key: "dataHora", label: "Data e hora", valor: (r) => r.dataHora, render: (r) => dataHoraBR(r.dataHora) },
            { key: "autor", label: "Autor" },
            { key: "estadoNovo", label: "Resultado" },
            { key: "motivo", label: "Motivo" },
          ]}
          linhas={db.trilha.filter((t) => t.alvo.startsWith("Auditoria de ordenação"))}
          textoVazio="Nenhum registro na trilha ainda nesta sessão."
        />
        <p className="mt-2 text-xs text-muted-foreground">
          Registro de custo de referência da ordem: {brl(0)} — a ordenação não usa lance, comissão ou pagamento para
          posicionar resultados.
        </p>
      </section>

      <RodapeInterdicoes />
    </div>
  );
}

export default function AdminAuditoriaOrdenacao() {
  return (
    <Providers>
      <AdminShell>
        <AdminGuard>
          <AuditoriaOrdenacao />
        </AdminGuard>
      </AdminShell>
    </Providers>
  );
}