"use client";

// Z-28/Z-29 — Pedidos em aberto e candidaturas (fase 2). Até 3 pedidos ativos, 1 por
// imóvel; validade factual: 7 dias da publicação ou até 2 horas antes da data, o que
// ocorrer primeiro. Seleção de até 3 candidaturas. ZERO valor ofertado por outra
// candidata, ZERO ordenação por preço, ZERO lance abaixo da faixa mínima (§32/§35).
import * as React from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/shell";
import {
  ScreenTitle,
  Avatar, Badge, Button, Caption, Card, CardTitle, DualMoneyRange, EmptyState,
  Field, FixedNotice, Input, ListRow, QuotaNotice, Segmented, Select, Skeleton,
  StatusPill, toast,
} from "@/components/kit";
import { CATALOGO, cat } from "@/lib/catalog";
import { K, JANELAS } from "@/lib/constants";
import { useApp, useContratanteAtual, nomeUsuario } from "@/lib/store";
import { addDays, brl, dataBR, dataHoraBR, nowISO } from "@/lib/utils";
import { hojeISO } from "../_components/pedido";
import type { Janela, Profissional } from "@/lib/types";

interface PedidoAberto {
  id: string;
  contratanteId: string;
  imovelId: string;
  servico: string;
  data: string;
  janela: Janela;
  faixaMin: number;
  faixaMax: number;
  ativo: boolean;
  criadoEm: string;
}

interface Candidatura {
  id: string;
  pedidoId: string;
  profissionalId: string;
  criadoEm: string;
}

export default function PedidosAbertosPage() {
  const router = useRouter();
  const db = useApp((s) => s.db);
  const add = useApp((s) => s.add);
  const update = useApp((s) => s.update);
  const contratante = useContratanteAtual();

  const [imovelId, setImovelId] = React.useState("");
  const [servico, setServico] = React.useState("");
  const [tipoServico, setTipoServico] = React.useState<"A" | "E">("A");
  const [data, setData] = React.useState("");
  const [janela, setJanela] = React.useState<Janela>("manha");
  const [faixaMin, setFaixaMin] = React.useState<number | undefined>();
  const [faixaMax, setFaixaMax] = React.useState<number | undefined>();
  const [selecionadas, setSelecionadas] = React.useState<Record<string, string[]>>({});

  if (!contratante)
    return (
      <AppShell app="zelo">
        <Skeleton className="mx-auto mt-10 h-64 w-full max-w-md" />
      </AppShell>
    );

  type PedidoAbertosLista = PedidoAberto;
  const pedidos = (db.pedidosAbertos as unknown as PedidoAbertosLista[]).filter((p) => p.contratanteId === contratante.id);
  const ativos = pedidos.filter((p) => p.ativo);
  const imoveis = db.imoveis.filter((i) => i.contratanteId === contratante.id && i.ativo);
  const cheio = ativos.length >= K.solicitacoesAbertasNovo;

  const candidaturas = (db.candidaturas as unknown as Candidatura[]).filter((c) => pedidos.some((p) => p.id === c.pedidoId));

  const validadeDe = (p: PedidoAberto): string => {
    const prazo7 = new Date(p.criadoEm).getTime() + 7 * 86400000; // 7 dias calendário
    const inicio = new Date(p.data + "T12:00:00");
    inicio.setHours(p.janela === "tarde" ? 12 : p.janela === "noite" ? 18 : 8, 0, 0, 0);
    const limite2h = inicio.getTime() - 2 * 3600000;
    return new Date(Math.min(prazo7, limite2h)).toISOString();
  };

  const publicar = () => {
    if (!imovelId) {
      toast.erro("Escolha o imóvel do pedido.");
      return;
    }
    if (!servico) {
      toast.erro("Escolha o serviço do pedido.");
      return;
    }
    if (!data || data < hojeISO()) {
      toast.erro("Informe uma data a partir de hoje.");
      return;
    }
    if (ativos.length >= K.solicitacoesAbertasNovo) {
      toast.erro(`Limite de ${K.solicitacoesAbertasNovo} pedidos em aberto. Encerre um antes de publicar outro.`);
      return;
    }
    if (ativos.some((p) => p.imovelId === imovelId)) {
      toast.erro("Já existe um pedido em aberto para este imóvel. Um imóvel tem no máximo um pedido ativo.");
      return;
    }
    add("pedidosAbertos", {
      contratanteId: contratante.id,
      imovelId,
      servico,
      data,
      janela,
      faixaMin: faixaMin ?? 0,
      faixaMax: faixaMax ?? 0,
      ativo: true,
      criadoEm: nowISO(),
    });
    setImovelId("");
    setServico("");
    setData("");
    setFaixaMin(undefined);
    setFaixaMax(undefined);
    toast.sucesso("Pedido em aberto publicado. Candidaturas da região aparecem aqui, sem valores ofertados.");
  };

  const encerrar = (id: string) => {
    update("pedidosAbertos", id, { ativo: false });
    toast.info("Pedido encerrado. Nada é comunicado às candidatas.");
  };

  const registrarCandidaturaDemo = (pedidoId: string) => {
    const pedido = pedidos.find((p) => p.id === pedidoId);
    if (!pedido) return;
    const jaCandidatas = candidaturas.filter((c) => c.pedidoId === pedidoId).map((c) => c.profissionalId);
    const pool = (db.profissionais.filter((p) => !p.oculto && !jaCandidatas.includes(p.id)) as Profissional[]);
    if (pool.length === 0) {
      toast.info("Todas as profissionais visíveis já aparecem como candidatas neste pedido de demonstração.");
      return;
    }
    const escolhida = pool[Math.floor(Math.random() * pool.length)];
    add("candidaturas", { pedidoId, profissionalId: escolhida.id, criadoEm: nowISO() });
    toast.sucesso("Candidatura de demonstração registrada.");
  };

  const alternarSelecao = (pedidoId: string, profId: string) => {
    const atual = selecionadas[pedidoId] ?? [];
    if (atual.includes(profId)) {
      setSelecionadas({ ...selecionadas, [pedidoId]: atual.filter((i) => i !== profId) });
      return;
    }
    if (atual.length >= K.solicitacoesSimultaneas) {
      toast.erro(`Limite de ${K.solicitacoesSimultaneas} candidaturas selecionadas por pedido.`);
      return;
    }
    setSelecionadas({ ...selecionadas, [pedidoId]: [...atual, profId] });
  };

  const enviarSelecao = (pedidoId: string) => {
    const pedido = pedidos.find((p) => p.id === pedidoId);
    if (!pedido) return;
    const ids = selecionadas[pedidoId] ?? [];
    if (ids.length === 0) {
      toast.erro("Selecione ao menos uma candidatura.");
      return;
    }
    const imovel = db.imoveis.find((i) => i.id === pedido.imovelId);
    for (const profId of ids) {
      const pro = db.profissionais.find((p) => p.id === profId);
      if (!pro) continue;
      const idSol = add("solicitacoes", {
        contratanteId: contratante.id,
        imovelId: pedido.imovelId,
        profissionalId: profId,
        origem: "pedido_aberto" as const,
        estado: "enviada" as const,
        servicoA: pedido.servico.startsWith("A") ? pedido.servico : undefined,
        extrasB: [],
        extrasC: [],
        servicosE: pedido.servico.startsWith("E") ? [{ codigo: pedido.servico, quantidade: 1 }] : [],
        prioridades: {},
        aceitePrioridades: true,
        data: pedido.data,
        janela: pedido.janela,
        duracaoPretendida: 4,
        datasAlternativas: [],
        faixaPretendidaMin: pedido.faixaMin,
        faixaPretendidaMax: pedido.faixaMax,
        aceitaDeslocamento: true,
        retrato: imovel
          ? { tipoConstrucao: imovel.tipoConstrucao, areaM2: imovel.areaM2, quartos: imovel.quartos, banheiros: imovel.banheiros, andar: imovel.andar, elevador: imovel.elevador, escadas: imovel.escadas, produtosRestricao: [] }
          : { tipoConstrucao: "alvenaria", areaM2: 0, quartos: 0, banheiros: 0, andar: 0, elevador: true, escadas: "normais", produtosRestricao: [] },
        convivencia: { animaisLivre: false, criancasIdosos: contratante.convivenciaCriancaIdoso, condominioRegra: imovel?.condominioRegraAcesso ?? false, vaga: imovel?.vagaEstacionamento ?? true },
        rodadasContraproposta: 0,
        criadoEm: nowISO(),
      });
      add("conversas", { solicitacaoId: idSol, parteA: profId, parteB: contratante.id, somenteLeitura: false, mensagens: [], criadoEm: nowISO() });
    }
    update("pedidosAbertos", pedidoId, { ativo: false });
    toast.sucesso("Solicitações enviadas às candidaturas selecionadas. O prazo de resposta segue a regra padrão.");
    router.push("/zelo/solicitacoes");
  };

  return (
    <AppShell app="zelo">
      <div className="mx-auto max-w-2xl space-y-4">
        <ScreenTitle className="mb-6">Pedidos em aberto</ScreenTitle>
        <p className="text-sm text-muted-foreground">
          Publique um pedido sem nome e sem endereço exato. Candidatas da região se manifestam — você vê quem elas são, nunca quanto cobram.
        </p>

        <Card className="space-y-4">
          <CardTitle>Publicar pedido em aberto</CardTitle>
          {cheio && <QuotaNotice>Limite de {K.solicitacoesAbertasNovo} pedidos em aberto. Encerre um pedido ativo antes de publicar outro.</QuotaNotice>}
          <Field label="Imóvel" required>
            <Select value={imovelId} onChange={(e) => setImovelId(e.target.value)} placeholder="Escolha o imóvel" options={imoveis.map((i) => ({ value: i.id, label: i.apelido }))} />
          </Field>
          <Field label="Tipo de serviço">
            <Segmented value={tipoServico} onChange={(v) => { setTipoServico(v); setServico(""); }} options={[{ value: "A", label: "Limpeza" }, { value: "E", label: "Secundário" }]} />
          </Field>
          <Field label="Serviço" required>
            <Select
              value={servico}
              onChange={(e) => setServico(e.target.value)}
              placeholder="Escolha o serviço"
              options={CATALOGO.filter((i) => i.ativo && i.bloco === tipoServico).map((i) => ({ value: i.codigo, label: i.nome }))}
            />
          </Field>
          <Field label="Data do serviço" required>
                <Input type="date" value={data} onChange={(e) => setData(e.target.value)} min={hojeISO()} />
              </Field>
          <Field label="Janela pretendida">
            <Segmented value={janela} onChange={(v) => setJanela(v as Janela)} options={JANELAS.map((j) => ({ value: j.id, label: j.nome }))} />
          </Field>
          <Field label="Faixa pretendida" help="Referência de conversa. Candidatas não veem valores de outras nem podem ofertar abaixo da faixa mínima.">
            <DualMoneyRange min={faixaMin} max={faixaMax} onMin={setFaixaMin} onMax={setFaixaMax} labelMin="Mínimo (R$)" labelMax="Máximo (R$)" />
          </Field>
          <Button onClick={publicar} disabled={cheio}>Publicar pedido em aberto</Button>
          <Caption>Validade factual: 7 dias a partir da publicação, ou até 2 horas antes da data do serviço — o que ocorrer primeiro.</Caption>
        </Card>

        <FixedNotice>
          Nenhuma tela mostra valor ofertado por outra candidata, nenhum leilão e nenhuma ordenação por preço. Você seleciona quem vai receber a solicitação — até {K.solicitacoesSimultaneas} por pedido.
        </FixedNotice>

        {pedidos.length === 0 ? (
          <EmptyState titulo="Nenhum pedido em aberto" texto="Publique um pedido para receber candidaturas de profissionais da região." />
        ) : (
          <div className="space-y-4">
            {pedidos.map((p) => {
              const imovel = db.imoveis.find((i) => i.id === p.imovelId);
              const candidatasDoPedido = candidaturas.filter((c) => c.pedidoId === p.id);
              return (
                <Card key={p.id} className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-heading font-semibold">{cat(p.servico)?.nome ?? p.servico}</p>
                      <Caption>{imovel?.apelido ?? "—"} · {dataBR(p.data)} · {JANELAS.find((j) => j.id === p.janela)?.nome.toLowerCase()} · faixa {p.faixaMin > 0 ? `${brl(p.faixaMin)}–${brl(p.faixaMax)}` : "aberta"}</Caption>
                    </div>
                    <StatusPill estado={p.ativo ? "ativa" : "inativo"} />
                  </div>
                  {p.ativo && (
                    <>
                      <p className="text-sm text-muted-foreground">Válido até {dataHoraBR(validadeDe(p))}. Depois disso, o pedido expira sem penalidade para ninguém.</p>
                      <div className="border-t border-border pt-3">
                        <p className="text-sm font-semibold">Candidaturas ({candidatasDoPedido.length})</p>
                        <Button variant="outline" size="sm" onClick={() => registrarCandidaturaDemo(p.id)}>Registrar candidatura de demonstração</Button>
                        {candidatasDoPedido.length === 0 ? (
                          <Caption>Nenhuma candidatura ainda. Você não vê valores nem propostas — apenas quem se manifestou.</Caption>
                        ) : (
                          <div className="mt-2 space-y-1">
                            {candidatasDoPedido.map((c) => {
                              const pro = db.profissionais.find((x) => x.id === c.profissionalId);
                              if (!pro) return null;
                              const marcada = (selecionadas[p.id] ?? []).includes(pro.id);
                              return (
                                <ListRow key={c.id} onClick={() => alternarSelecao(p.id, pro.id)} className={marcada ? "border-primary bg-primary-soft/40" : ""}>
                                  <span className="flex items-center gap-3">
                                    <Avatar nome={pro.nomeExibicao} foto={pro.fotoRosto} size={40} />
                                    <span>
                                      <span className="block font-semibold">{nomeUsuario(pro.id)}</span>
                                      <span className="block text-sm text-muted-foreground">Nível {pro.nivel} · {pro.cidade} — {pro.uf}</span>
                                    </span>
                                  </span>
                                  <Badge variant={marcada ? "ativo" : "inativo"}>{marcada ? "Selecionada" : "Selecionar"}</Badge>
                                </ListRow>
                              );
                            })}
                          </div>
                        )}
                        <div className="mt-3 flex flex-wrap gap-2">
                          <Button onClick={() => enviarSelecao(p.id)} disabled={(selecionadas[p.id] ?? []).length === 0}>
                            Enviar solicitações ({(selecionadas[p.id] ?? []).length} de {K.solicitacoesSimultaneas})
                          </Button>
                          <Button variant="tertiary" onClick={() => encerrar(p.id)}>Encerrar pedido</Button>
                        </div>
                      </div>
                    </>
                  )}
                </Card>
              );
            })}
          </div>
        )}

        <Caption>A candidata não é notificada quando é selecionada — ela recebe a solicitação com o prazo de resposta padrão. Publicar pedido em aberto nunca é exigido e não substitui a busca.</Caption>
      </div>
    </AppShell>
  );
}
