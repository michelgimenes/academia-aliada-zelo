"use client";

// Z-05 — Resultados da busca. Motor: buscarComRelaxamento (search.ts).
// Nenhuma ordenação por preço; nenhum valor de outra profissional para o mesmo pedido.
import * as React from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/shell";
import { Card, EmptyState, Button, toast, ScreenTitle, FixedNotice, Caption } from "@/components/kit";
import { buscarComRelaxamento, buscar } from "@/lib/search";
import { useApp, useContratanteAtual } from "@/lib/store";
import { msgBuscaSemEscolhida, msgBuscaComEscolhida, TXT } from "@/lib/constants";
import { FAIXAS_PORTE } from "@/lib/catalog";
import type { Profissional } from "@/lib/types";
import {
  lerPedido, entradaDoPedido, salvarRelaxamento, salvarResultadosUltimos,
  lerSelecao, adicionarSelecao, removerSelecao, horarioDoPedido, KEY_FILTRO_CONFERIDAS,
} from "@/app/zelo/_components/pedido";
import { ResultadoCard } from "@/app/zelo/_components/resultado-card";

export default function ResultadosBusca() {
  const router = useRouter();
  const db = useApp((s) => s.db);
  const contratante = useContratanteAtual();
  const addFav = useApp((s) => s.add);
  const removeFav = useApp((s) => s.remove);
  const [filtro, setFiltro] = React.useState(false);
  const [executado, setExecutado] = React.useState(false);
  const [parcial, setParcial] = React.useState(false);
  const [selecao, setSelecao] = React.useState(lerSelecao());
  const [versao, setVersao] = React.useState(0);

  const pedido = React.useMemo(() => lerPedido(), []);
  const imovel = db.imoveis.find((i) => i.id === pedido?.imovelId);

  // filtro opcional (Z-06) — reage ao retorno da folha de critérios
  React.useEffect(() => {
    const sync = () => {
      try {
        setFiltro(window.sessionStorage.getItem(KEY_FILTRO_CONFERIDAS) === "1");
      } catch {
        /* sem storage */
      }
    };
    sync();
    window.addEventListener("pageshow", sync);
    window.addEventListener("focus", sync);
    return () => {
      window.removeEventListener("pageshow", sync);
      window.removeEventListener("focus", sync);
    };
  }, []);

  const entrada = React.useMemo(() => {
    if (!pedido) return null;
    return entradaDoPedido(pedido, contratante, imovel, filtro);
  }, [pedido, contratante, imovel, filtro]);

  // execução do motor (uma vez por entrada)
  React.useEffect(() => {
    if (!entrada || !db.profissionais.length) return;
    const t0 = performance.now();
    const passos = buscarComRelaxamento(entrada, db.profissionais);
    const duracaoMs = performance.now() - t0;
    if (passos.length > 0) {
      salvarRelaxamento(passos);
      router.replace("/zelo/buscar/resultados/relaxamento");
      return;
    }
    const resultados = buscar(entrada, db.profissionais);
    salvarResultadosUltimos(resultados.map((r) => r.profissional.id));
    setParcial(duracaoMs > 3000);
    setExecutado(true);
  }, [entrada, db.profissionais, router]);

  if (!pedido) {
    return (
      <AppShell app="zelo">
        <ScreenTitle className="sr-only">Resultados</ScreenTitle>
        <EmptyState
          titulo="Nenhuma busca em andamento"
          texto="Comece um pedido para ver profissionais compatíveis com o seu imóvel, data e janela."
          acao={{ href: "/zelo/buscar", label: "Começar uma busca" }}
        />
      </AppShell>
    );
  }

  if (!entrada || !executado) {
    return (
      <AppShell app="zelo">
        <ScreenTitle className="sr-only">Resultados</ScreenTitle>
        <div className="space-y-3">
          <Card className="h-24" />
          <Card className="h-48" />
        </div>
      </AppShell>
    );
  }

  const resultados = buscar(entrada, db.profissionais);
  const horario = horarioDoPedido(pedido);
  const cheia = selecao.horario === horario && selecao.ids.length >= 3;

  // Faixa publicada pela profissional para ESTE pedido (mesma regra do cartão de resultado)
  const faixaDoPedido = (pro: Profissional) => {
    const servicoFaixa = pedido.servicoA ?? pedido.servicosE[0]?.codigo;
    const areaImovel = pedido.imovelAreaM2 ?? 0;
    const porte = FAIXAS_PORTE.find((f) => areaImovel >= f.min && areaImovel <= f.max);
    return pro.faixas.find(
      (f) => f.servico === servicoFaixa && (pedido.servicoA ? f.porte === porte?.codigo : f.porte === "unico")
    );
  };
  const faixasDosResultados = resultados
    .map((r) => faixaDoPedido(r.profissional))
    .filter((f): f is NonNullable<typeof f> => !!f);
  const selecionadasComFaixa = selecao.ids
    .map((id) => db.profissionais.find((p) => p.id === id))
    .filter(Boolean) as Profissional[];

  const favoritar = (proId: string) => {
    if (!contratante) return;
    const existente = db.favoritos.find((f) => f.contratanteId === contratante.id && f.profissionalId === proId);
    if (existente) {
      removeFav("favoritos", existente.id);
    } else {
      if (db.favoritos.filter((f) => f.contratanteId === contratante.id).length >= 50) {
        toast.erro("Limite de 50 favoritos. Remova um na lista de favoritos antes de salvar outra.");
        return;
      }
      addFav("favoritos", { contratanteId: contratante.id, profissionalId: proId, criadoEm: new Date().toISOString() });
    }
    setVersao((v) => v + 1);
  };

  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4" data-versao={versao}>
        <div className="mb-6">
          <ScreenTitle>Profissionais compatíveis</ScreenTitle>
          <Caption className="mt-1.5 mb-6 text-sm text-muted-foreground">
            {resultados.length === 1 ? "1 profissional elegível" : `${resultados.length} profissionais elegíveis`} para o seu pedido. A ordem segue os critérios publicados — nunca preço.
          </Caption>
        </div>

        {parcial && (
          <div className="rounded-lg border border-warning/40 bg-amber-soft p-3 text-sm" role="alert">
            <p className="font-semibold">Busca parcial</p>
            <p className="mt-1">A busca ultrapassou o teto de 3 segundos e retornou o melhor conjunto parcial obtido. Você pode refinar os critérios.</p>
            <div className="mt-2">
              <Button variant="secondary" onClick={() => router.push("/zelo/buscar")}>Refinar</Button>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-elevated px-4 py-3">
          <p className="text-sm">
            Seleção para este horário: <span className="font-semibold">{selecao.ids.length} de 3</span>
          </p>
          <Button variant="secondary" onClick={() => router.push("/zelo/buscar/selecao")} disabled={selecao.ids.length === 0}>
            Ir para a seleção
          </Button>
        </div>

        {/* PRD §22.12 — mensagens obrigatórias de precificação (verbatim) */}
        {selecao.ids.length === 0 && faixasDosResultados.length > 0 && (
          <FixedNotice>
            {msgBuscaSemEscolhida(
              Math.min(...faixasDosResultados.map((f) => f.min)),
              Math.max(...faixasDosResultados.map((f) => f.max))
            )}
          </FixedNotice>
        )}
        {selecao.ids.length > 0 &&
          selecionadasComFaixa.map((pro) => {
            const f = faixaDoPedido(pro);
            if (!f) return null;
            return (
              <FixedNotice key={pro.id}>
                <span className="font-semibold">{pro.nomeExibicao}: </span>
                {msgBuscaComEscolhida(f.min, f.max)}
              </FixedNotice>
            );
          })}

        {resultados.length === 0 ? (
          <EmptyState
            titulo="Nenhum resultado com estes critérios"
            texto="Ajuste o filtro ou volte ao pedido. A busca nunca termina em tela vazia: o relaxamento progressivo oferece alternativas."
            acao={{ href: "/zelo/buscar/resultados/criterios", label: "Ver critérios aplicados" }}
          />
        ) : (
          <div className="space-y-4">
            {resultados.map((r) => {
              const favoritado = !!contratante && db.favoritos.some((f) => f.contratanteId === contratante.id && f.profissionalId === r.profissional.id);
              const jaSelecionada = selecao.ids.includes(r.profissional.id);
              return (
                <ResultadoCard
                  key={r.profissional.id}
                  resultado={r}
                  pedido={pedido}
                  selecionado={jaSelecionada}
                  podeSelecionar={!cheia || jaSelecionada}
                  favoritado={favoritado}
                  onFavoritar={() => favoritar(r.profissional.id)}
                  onSelecionar={() => {
                    if (jaSelecionada) {
                      removerSelecao(r.profissional.id);
                      setSelecao(lerSelecao());
                      return;
                    }
                    const resp = adicionarSelecao(r.profissional.id, horario);
                    if (!resp.ok && resp.motivo) {
                      // quarta para o mesmo horário — bloqueada com explicação (Z-11)
                      toast.erro(resp.motivo);
                      router.push("/zelo/buscar/selecao");
                      return;
                    }
                    setSelecao(lerSelecao());
                    toast.sucesso("Profissional adicionada à seleção para este horário.");
                  }}
                />
              );
            })}
          </div>
        )}

        <Card className="flex flex-wrap items-center justify-between gap-2 p-4">
          <p className="text-sm text-muted-foreground">Critérios e travas aplicadas nesta busca.</p>
          <Button variant="tertiary" onClick={() => router.push("/zelo/buscar/resultados/criterios")}>
            Critérios aplicados
          </Button>
        </Card>

        {/* PRD §22.12 — busca: aviso obrigatório de não-processamento de valores */}
        <FixedNotice>{TXT.semAmbientePagamento}</FixedNotice>
      </div>
    </AppShell>
  );
}
